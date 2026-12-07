import { describe, it, expect, vi } from 'vitest';
import { scheduleAdvanceAfterPraise } from './scheduleAdvanceAfterPraise';
import type { AudioManager } from '../audio/AudioManager';

describe('scheduleAdvanceAfterPraise', () => {
  it('waits until praise audio finishes (e.g. 2.3s EN or 3.5s ID) before advancing', async () => {
    vi.useFakeTimers();
    let resolveAudio!: () => void;
    const audio = {
      play: vi.fn(() => Promise.resolve()),
      playUntilEnded: vi.fn(
        () =>
          new Promise<void>((res) => {
            resolveAudio = res;
          })
      ),
      stop: vi.fn(),
      playSfx: vi.fn(),
    } as unknown as AudioManager;

    const onAdvance = vi.fn();
    scheduleAdvanceAfterPraise(audio, onAdvance, 1050, 4500);

    expect(audio.playUntilEnded).toHaveBeenCalledWith('praise.great_job', 4500);

    // At 2000ms (minDelay elapsed, audio still speaking) -> must NOT advance yet
    vi.advanceTimersByTime(2000);
    expect(onAdvance).not.toHaveBeenCalled();

    // Audio ends at 2300ms -> advances after 220ms breath pause
    vi.advanceTimersByTime(300);
    resolveAudio();
    await Promise.resolve();
    await Promise.resolve();
    expect(onAdvance).not.toHaveBeenCalled();

    vi.advanceTimersByTime(230);
    expect(onAdvance).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('cancels pending advance cleanly on unmount and respects maxDelayMs safety cap', () => {
    vi.useFakeTimers();
    const neverEndingAudio = {
      play: vi.fn(() => Promise.resolve()),
      playUntilEnded: vi.fn(() => new Promise<void>(() => {})),
    } as unknown as AudioManager;

    const onAdvance1 = vi.fn();
    const cancel = scheduleAdvanceAfterPraise(neverEndingAudio, onAdvance1, 1050, 4500);
    cancel();
    vi.advanceTimersByTime(5000);
    expect(onAdvance1).not.toHaveBeenCalled();

    // Without cancel, safety ceiling fires at maxDelayMs
    const onAdvance2 = vi.fn();
    scheduleAdvanceAfterPraise(neverEndingAudio, onAdvance2, 1050, 4500);
    vi.advanceTimersByTime(4500);
    expect(onAdvance2).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
