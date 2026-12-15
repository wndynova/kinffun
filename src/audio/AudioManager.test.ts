import { describe, it, expect, vi } from 'vitest';
import { AudioManager, type AudioElementLike, type SpeechSynthLike } from './AudioManager';
import { AUDIO_MANIFEST } from './manifest';

function createMockAudio(shouldFail = false) {
  const created: Array<AudioElementLike & { src: string; paused: boolean }> = [];
  const factory = (src: string) => {
    const el: AudioElementLike & { src: string; paused: boolean } = {
      src,
      paused: false,
      currentTime: 0,
      play: vi.fn(() => (shouldFail ? Promise.reject(new Error('404')) : Promise.resolve())),
      pause: vi.fn(() => {
        el.paused = true;
      }),
    };
    created.push(el);
    return el;
  };
  return { factory, created };
}

function createMockSynth(): SpeechSynthLike & { spoken: string[] } {
  const spoken: string[] = [];
  return {
    spoken,
    cancel: vi.fn(),
    speak: vi.fn((utterance: SpeechSynthesisUtterance) => {
      spoken.push(utterance.text);
    }),
    getVoices: vi.fn(() => [{ lang: 'en-GB', name: 'English UK' }]),
  };
}

describe('AudioManager & VoiceStudio Manifest', () => {
  it('plays static MP3 path /audio/en/<key>.mp3 in auto mode when audio succeeds', async () => {
    const { factory, created } = createMockAudio(false);
    const synth = createMockSynth();
    const mgr = new AudioManager({ audioFactory: factory, speechSynth: synth });

    await mgr.play('hub.welcome');

    expect(created).toHaveLength(1);
    expect(created[0].src).toBe('/audio/en/hub.welcome.mp3');
    expect(created[0].play).toHaveBeenCalledTimes(1);
    expect(synth.speak).not.toHaveBeenCalled();
  });

  it('falls back to speechSynthesis using ttsFallbackText when MP3 load/play fails', async () => {
    const { factory } = createMockAudio(true);
    const synth = createMockSynth();
    const mgr = new AudioManager({ audioFactory: factory, speechSynth: synth });

    await mgr.play('phonics.a.prompt');

    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(synth.spoken[0]).toBe(AUDIO_MANIFEST['phonics.a.prompt'].ttsFallbackText);
  });

  it('uses word-anchored ttsFallbackText for phonics phoneme keys (never bare single letter)', () => {
    const phonicsKeys = Object.keys(AUDIO_MANIFEST).filter(
      (k) => k.startsWith('phonics.') && k.endsWith('.prompt')
    );
    expect(phonicsKeys.length).toBeGreaterThanOrEqual(6);
    for (const key of phonicsKeys) {
      const entry = AUDIO_MANIFEST[key];
      expect(entry.ttsFallbackText.length).toBeGreaterThan(15);
      expect(entry.ttsFallbackText.toLowerCase()).toContain('sound');
    }
  });

  it('cancels active audio and speechSynthesis when play() is called rapidly', async () => {
    const { factory, created } = createMockAudio(false);
    const synth = createMockSynth();
    const mgr = new AudioManager({ audioFactory: factory, speechSynth: synth });

    await mgr.play('hub.welcome');
    await mgr.play('praise.great_job');

    expect(created).toHaveLength(2);
    expect(created[0].pause).toHaveBeenCalled();
    expect(synth.cancel).toHaveBeenCalled();
  });

  it('skips TTS fallback in voicestudio_only mode and skips MP3 in tts_only mode', async () => {
    const failing = createMockAudio(true);
    const synth1 = createMockSynth();
    const mgr1 = new AudioManager({ audioFactory: failing.factory, speechSynth: synth1 });
    mgr1.setSettings('voicestudio_only', true);
    await mgr1.play('hub.welcome');
    expect(synth1.speak).not.toHaveBeenCalled();

    const ok = createMockAudio(false);
    const synth2 = createMockSynth();
    const mgr2 = new AudioManager({ audioFactory: ok.factory, speechSynth: synth2 });
    mgr2.setSettings('tts_only', true);
    await mgr2.play('hub.welcome');
    expect(ok.created).toHaveLength(0);
    expect(synth2.speak).toHaveBeenCalledTimes(1);
  });

  it('does not play stale TTS fallback or clear newer audio when an earlier play() rejects asynchronously', async () => {
    let rejectFirst!: (err: Error) => void;
    const created: Array<AudioElementLike & { src: string }> = [];
    const factory = (src: string) => {
      const idx = created.length;
      const el: AudioElementLike & { src: string } = {
        src,
        currentTime: 0,
        play: vi.fn(() =>
          idx === 0
            ? new Promise<void>((_, reject) => {
                rejectFirst = reject;
              })
            : Promise.resolve()
        ),
        pause: vi.fn(),
      };
      created.push(el);
      return el;
    };

    const synth = createMockSynth();
    const mgr = new AudioManager({ audioFactory: factory, speechSynth: synth });

    const firstPromise = mgr.play('hub.welcome');
    const secondPromise = mgr.play('praise.great_job');
    await secondPromise;

    rejectFirst(new Error('AbortError'));
    await firstPromise;

    expect(synth.speak).not.toHaveBeenCalled();

    // Active handle must still point to the second audio so stop() pauses it
    mgr.stop();
    expect(created[1].pause).toHaveBeenCalledTimes(1);
  });

  it('switches to /audio/id/<key>.mp3 and id-ID Indonesian fallback when language is set to id', async () => {
    const ok = createMockAudio(false);
    const synth1 = createMockSynth();
    const mgr1 = new AudioManager({ audioFactory: ok.factory, speechSynth: synth1 });
    mgr1.setSettings('auto', true, 'id');

    await mgr1.play('hub.welcome');
    expect(ok.created[0].src).toBe('/audio/id/hub.welcome.mp3');

    const fail = createMockAudio(true);
    const synth2 = createMockSynth();
    const mgr2 = new AudioManager({ audioFactory: fail.factory, speechSynth: synth2 });
    mgr2.setSettings('auto', true, 'id');

    await mgr2.play('numbers.3');
    expect(synth2.spoken[0]).toBe(AUDIO_MANIFEST['numbers.3'].id.ttsFallbackText);
    const spokenUtterance = (synth2.speak as ReturnType<typeof vi.fn>).mock.calls[0][0] as SpeechSynthesisUtterance;
    expect(spokenUtterance.lang).toBe('id-ID');
  });

  it('every AUDIO_MANIFEST entry provides both English and Bahasa Indonesia scripts', () => {
    for (const [key, entry] of Object.entries(AUDIO_MANIFEST)) {
      expect(entry.voiceStudioText.trim().length, `${key} en text`).toBeGreaterThan(0);
      expect(entry.id.voiceStudioText.trim().length, `${key} id text`).toBeGreaterThan(0);
      expect(entry.id.ttsFallbackText.trim().length, `${key} id fallback`).toBeGreaterThan(0);
    }
  });

  it('respects sfxEnabled flag when playSfx is called', () => {
    const sfxHandler = vi.fn();
    const mgr = new AudioManager({ sfxDriver: sfxHandler });

    mgr.setSettings('auto', false);
    mgr.playSfx('correct');
    expect(sfxHandler).not.toHaveBeenCalled();

    mgr.setSettings('auto', true);
    mgr.playSfx('correct');
    expect(sfxHandler).toHaveBeenCalledWith('correct');
  });

  it('playUntilEnded waits for audio onended and resolves cleanly on stop() or maxWaitMs', async () => {
    vi.useFakeTimers();
    const { factory, created } = createMockAudio(false);
    const mgr = new AudioManager({ audioFactory: factory, speechSynth: null });

    let resolved = false;
    const promise = mgr.playUntilEnded('praise.great_job', 4500).then(() => {
      resolved = true;
    });

    await Promise.resolve();
    expect(created).toHaveLength(1);
    expect(resolved).toBe(false);

    // Still playing at 2000ms until onended fires
    vi.advanceTimersByTime(2000);
    await Promise.resolve();
    expect(resolved).toBe(false);

    // Firing onended resolves immediately
    created[0].onended?.(new Event('ended'));
    await promise;
    expect(resolved).toBe(true);

    // Safety cap resolves if onended never fires
    let stalledResolved = false;
    const stalledPromise = mgr.playUntilEnded('praise.great_job', 4500).then(() => {
      stalledResolved = true;
    });
    await Promise.resolve();
    vi.advanceTimersByTime(4500);
    await stalledPromise;
    expect(stalledResolved).toBe(true);

    vi.useRealTimers();
  });

  it('applies slower playbackRate (0.78) for MP3 and slower speech rate (0.68) for TTS when slow option is set', async () => {
    const { factory, created } = createMockAudio(false);
    const synth = createMockSynth();
    const mgr = new AudioManager({ audioFactory: factory, speechSynth: synth });

    await mgr.play('phonics.a.prompt', { slow: true });
    expect(created[0].playbackRate).toBe(0.78);

    mgr.setSettings('tts_only', true, 'id');
    await mgr.play('phonics.a.prompt', { slow: true });
    const spokenUtterance = (synth.speak as ReturnType<typeof vi.fn>).mock.calls[0][0] as SpeechSynthesisUtterance;
    expect(spokenUtterance.rate).toBe(0.68);
  });
});
