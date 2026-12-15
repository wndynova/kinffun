import type { AudioSourceMode, Language } from '../types/kinffun';
import { AUDIO_MANIFEST } from './manifest';

export interface AudioElementLike {
  currentTime: number;
  playbackRate?: number;
  play(): Promise<void>;
  pause(): void;
  onended?: ((ev: Event) => unknown) | null;
  onerror?: ((ev: Event | string) => unknown) | null;
}

export interface PlayAudioOptions {
  slow?: boolean;
}

export interface SpeechSynthLike {
  cancel(): void;
  speak(utterance: SpeechSynthesisUtterance): void;
  getVoices?(): Array<{ lang: string; name: string }>;
}

export type SfxKind = 'pop' | 'correct' | 'wobble' | 'celebrate';

export interface AudioManagerOptions {
  audioFactory?: (src: string) => AudioElementLike;
  speechSynth?: SpeechSynthLike | null;
  sfxDriver?: (kind: SfxKind) => void;
}

export class AudioManager {
  private audioSource: AudioSourceMode = 'auto';
  private sfxEnabled = true;
  private language: Language = 'en';
  private activeAudio: AudioElementLike | null = null;
  private activeWaitCancel: (() => void) | null = null;
  private playSeq = 0;
  private audioCtx: AudioContext | null = null;
  private readonly audioFactory: (src: string) => AudioElementLike;
  private readonly speechSynth: SpeechSynthLike | null;
  private readonly sfxDriver?: (kind: SfxKind) => void;

  constructor(options: AudioManagerOptions = {}) {
    this.audioFactory =
      options.audioFactory ??
      ((src: string) => {
        const el = new Audio(src);
        return el;
      });
    this.speechSynth =
      options.speechSynth !== undefined
        ? options.speechSynth
        : typeof window !== 'undefined' && 'speechSynthesis' in window
          ? window.speechSynthesis
          : null;
    this.sfxDriver = options.sfxDriver;
  }

  unlock(): void {
    try {
      if (typeof window === 'undefined') return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx && !this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
    } catch {
      // Ignore audio context restrictions
    }
  }

  setSettings(mode: AudioSourceMode, sfxEnabled: boolean, language: Language = this.language): void {
    this.audioSource = mode;
    this.sfxEnabled = sfxEnabled;
    this.language = language;
  }

  stop(): void {
    this.playSeq += 1;
    if (this.activeWaitCancel) {
      const cancel = this.activeWaitCancel;
      this.activeWaitCancel = null;
      cancel();
    }
    if (this.activeAudio) {
      try {
        this.activeAudio.onended = null;
        this.activeAudio.onerror = null;
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // Ignore pause errors
      }
      this.activeAudio = null;
    }
    if (this.speechSynth) {
      try {
        this.speechSynth.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
  }

  async play(audioKey: string, options: PlayAudioOptions = {}): Promise<void> {
    this.stop();
    const seq = this.playSeq;
    const entry = AUDIO_MANIFEST[audioKey];
    if (!entry) return;

    const lang = this.language;
    const fallbackText = lang === 'id' ? entry.id.ttsFallbackText : entry.ttsFallbackText;
    const isSlow = Boolean(options.slow);

    if (this.audioSource === 'tts_only') {
      this.speakFallback(fallbackText, lang, undefined, isSlow);
      return;
    }

    const base = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/');
    const src = `${base}audio/${lang}/${entry.key}.mp3`;
    let el: AudioElementLike | null = null;
    try {
      el = this.audioFactory(src);
      el.playbackRate = isSlow ? 0.78 : 1;
      this.activeAudio = el;
      await el.play();
      if (seq !== this.playSeq) {
        try {
          el.pause();
          el.currentTime = 0;
        } catch {
          // Ignore pause errors
        }
      }
    } catch {
      if (seq !== this.playSeq) return;
      if (this.activeAudio === el) {
        this.activeAudio = null;
      }
      if (this.audioSource === 'auto') {
        this.speakFallback(fallbackText, lang, undefined, isSlow);
      }
    }
  }

  /**
   * Play a voice clip and resolve once playback actually finishes (`onended` / `onerror`),
   * when `stop()` cancels it, or when `maxWaitMs` elapses — preventing premature audio cutoffs
   * while adapting automatically to each language clip's real duration.
   */
  async playUntilEnded(audioKey: string, maxWaitMs = 4500): Promise<void> {
    this.stop();
    const seq = this.playSeq;
    const entry = AUDIO_MANIFEST[audioKey];
    if (!entry) return;

    const lang = this.language;
    const fallbackText = lang === 'id' ? entry.id.ttsFallbackText : entry.ttsFallbackText;

    if (this.audioSource === 'tts_only') {
      await this.speakFallbackAndWait(fallbackText, lang, seq, maxWaitMs);
      return;
    }

    const base = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/');
    const src = `${base}audio/${lang}/${entry.key}.mp3`;
    let el: AudioElementLike | null = null;
    try {
      el = this.audioFactory(src);
      this.activeAudio = el;

      let settled = false;
      let finishWait: () => void = () => {};
      const endedPromise = new Promise<void>((resolve) => {
        const timer = window.setTimeout(() => done(), maxWaitMs);
        const done = () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          if (el) {
            el.onended = null;
            el.onerror = null;
          }
          if (this.activeWaitCancel === done) {
            this.activeWaitCancel = null;
          }
          resolve();
        };
        finishWait = done;
        this.activeWaitCancel = done;
        if (el) {
          el.onended = done;
          el.onerror = done;
        }
      });

      await el.play();
      if (seq !== this.playSeq) {
        try {
          el.pause();
          el.currentTime = 0;
        } catch {
          // Ignore pause errors
        }
        finishWait();
        return;
      }

      await endedPromise;
    } catch {
      if (this.activeWaitCancel) {
        const cancel = this.activeWaitCancel;
        this.activeWaitCancel = null;
        cancel();
      }
      if (seq !== this.playSeq) return;
      if (this.activeAudio === el) {
        this.activeAudio = null;
      }
      if (this.audioSource === 'auto') {
        await this.speakFallbackAndWait(fallbackText, lang, seq, maxWaitMs);
      }
    }
  }

  private speakFallback(
    text: string,
    lang: Language,
    onDone?: () => void,
    slow = false
  ): void {
    if (!this.speechSynth) {
      onDone?.();
      return;
    }
    try {
      const targetLang = lang === 'id' ? 'id-ID' : 'en-GB';
      const UtteranceCtor =
        typeof SpeechSynthesisUtterance !== 'undefined'
          ? SpeechSynthesisUtterance
          : (class {
              text: string;
              lang = targetLang;
              rate = 0.9;
              pitch = 1.08;
              onend: (() => void) | null = null;
              onerror: (() => void) | null = null;
              constructor(t: string) {
                this.text = t;
              }
            } as unknown as typeof SpeechSynthesisUtterance);

      const utterance = new UtteranceCtor(text);
      utterance.lang = targetLang;
      utterance.rate = slow ? 0.68 : 0.9;
      utterance.pitch = 1.08;
      if (onDone) {
        utterance.onend = onDone;
        utterance.onerror = onDone;
      }

      const voices = this.speechSynth.getVoices?.() ?? [];
      const prefix = lang === 'id' ? 'id' : 'en';
      const preferred =
        voices.find((v) => v.lang.toLowerCase().startsWith(targetLang.toLowerCase())) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
      if (preferred && 'voice' in utterance) {
        (utterance as unknown as { voice: unknown }).voice = preferred;
      }

      this.speechSynth.speak(utterance);
    } catch {
      onDone?.();
    }
  }

  private speakFallbackAndWait(
    text: string,
    lang: Language,
    seq: number,
    maxWaitMs: number
  ): Promise<void> {
    if (!this.speechSynth || seq !== this.playSeq) return Promise.resolve();
    return new Promise<void>((resolve) => {
      let settled = false;
      const timer = window.setTimeout(() => done(), maxWaitMs);
      const done = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (this.activeWaitCancel === done) {
          this.activeWaitCancel = null;
        }
        resolve();
      };
      this.activeWaitCancel = done;
      this.speakFallback(text, lang, done);
    });
  }

  playSfx(kind: SfxKind): void {
    if (!this.sfxEnabled) return;
    if (this.sfxDriver) {
      this.sfxDriver(kind);
      return;
    }
    this.playWebAudioChime(kind);
  }

  private playWebAudioChime(kind: SfxKind): void {
    try {
      this.unlock();
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      if (kind === 'correct') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.09);
        osc.frequency.setValueAtTime(783.99, now + 0.18);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.42);
      } else if (kind === 'celebrate') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        osc.frequency.setValueAtTime(783.99, now + 0.2);
        osc.frequency.setValueAtTime(1046.5, now + 0.32);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.start(now);
        osc.stop(now + 0.65);
      } else if (kind === 'pop') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.07);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.09);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.linearRampToValueAtTime(220, now + 0.15);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      }
    } catch {
      // No-op when Web Audio unavailable
    }
  }
}
