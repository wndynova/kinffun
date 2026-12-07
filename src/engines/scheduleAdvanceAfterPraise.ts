import type { AudioManager } from '../audio/AudioManager';

/**
 * Plays the praise voice clip and invokes `onAdvance` once BOTH:
 * 1. At least `minDelayMs` has elapsed (so celebration sparkles/animations finish cleanly), and
 * 2. The praise audio clip finishes (`onended` via `audio.playUntilEnded`),
 * with a safety ceiling of `maxDelayMs` so playback glitches can never stall a round.
 *
 * Returns a cleanup callback that cancels all timers and prevents advancing after unmount.
 */
export function scheduleAdvanceAfterPraise(
  audio: AudioManager,
  onAdvance: () => void,
  minDelayMs = 1050,
  maxDelayMs = 4500
): () => void {
  let cancelled = false;
  let minElapsed = false;
  let audioDone = false;
  let breathTimer: number | null = null;

  const clearAll = () => {
    window.clearTimeout(minTimer);
    window.clearTimeout(maxTimer);
    if (breathTimer !== null) {
      window.clearTimeout(breathTimer);
      breathTimer = null;
    }
  };

  const triggerAdvance = () => {
    if (cancelled) return;
    cancelled = true;
    clearAll();
    onAdvance();
  };

  const maybeFinish = (withBreath: boolean) => {
    if (cancelled || !minElapsed || !audioDone) return;
    if (withBreath) {
      breathTimer = window.setTimeout(triggerAdvance, 220);
    } else {
      triggerAdvance();
    }
  };

  const minTimer = window.setTimeout(() => {
    minElapsed = true;
    maybeFinish(false);
  }, minDelayMs);

  const maxTimer = window.setTimeout(triggerAdvance, maxDelayMs);

  if (typeof audio.playUntilEnded === 'function') {
    void audio.playUntilEnded('praise.great_job', maxDelayMs).finally(() => {
      if (cancelled) return;
      audioDone = true;
      maybeFinish(minElapsed);
    });
  } else {
    void audio.play('praise.great_job');
    audioDone = true;
  }

  return () => {
    cancelled = true;
    clearAll();
  };
}
