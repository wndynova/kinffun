import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { FlashlightEngine } from './FlashlightEngine';
import type { FlashlightFindRound } from '../types/kinffun';
import type { AudioManager } from '../audio/AudioManager';

function makeAudioMock() {
  return {
    play: vi.fn(() => Promise.resolve()),
    stop: vi.fn(),
    playSfx: vi.fn(),
    unlock: vi.fn(),
    setSettings: vi.fn(),
  } as unknown as AudioManager;
}

const SAMPLE_ROUND: FlashlightFindRound[] = [
  {
    kind: 'flashlight_find',
    id: 'ff-1',
    promptAudioKey: 'phonics.flashlight.find',
    promptTitle: 'Shine the torch to find 3 "A"s!',
    promptSubtitle: 'Move the light and tap every "A"!',
    targetDisplay: 'A',
    clueWord: 'Apple',
    clueAssetKey: 'apple',
    targets: [
      { id: 't1', label: 'A', isTarget: true, xPct: 20, yPct: 30 },
      { id: 't2', label: 'B', isTarget: false, xPct: 50, yPct: 30 },
      { id: 't3', label: 'A', isTarget: true, xPct: 80, yPct: 30 },
      { id: 't4', label: 'M', isTarget: false, xPct: 25, yPct: 70 },
      { id: 't5', label: 'A', isTarget: true, xPct: 75, yPct: 70 },
    ],
  },
];

describe('FlashlightEngine', () => {
  it('supports slow audio replay, glows target letters after 2 misses, and lights up room on finding all 3', () => {
    vi.useFakeTimers();
    const audio = makeAudioMock();
    const onComplete = vi.fn();

    render(
      <FlashlightEngine
        title="Senter Huruf"
        rounds={SAMPLE_ROUND}
        audio={audio}
        language="id"
        onComplete={onComplete}
        onBack={vi.fn()}
      />
    );

    expect(audio.play).toHaveBeenCalledWith('phonics.flashlight.find');

    // Slow audio button calls audio.play with { slow: true }
    fireEvent.click(screen.getByTestId('slow-audio-btn'));
    expect(audio.play).toHaveBeenCalledWith('phonics.flashlight.find', { slow: true });

    // Room starts dark
    const stage = screen.getByTestId('flashlight-stage');
    expect(stage).toHaveAttribute('data-room-lit', 'false');

    // Two distractor taps highlight target letters
    const distractor = screen.getByTestId('flashlight-target-t2');
    fireEvent.click(distractor);
    fireEvent.click(distractor);
    expect(screen.getByTestId('flashlight-target-t1')).toHaveAttribute('data-hint', 'true');

    // Finding all 3 target letters lights up the bedroom and completes round
    fireEvent.click(screen.getByTestId('flashlight-target-t1'));
    fireEvent.click(screen.getByTestId('flashlight-target-t3'));
    expect(stage).toHaveAttribute('data-room-lit', 'false');

    fireEvent.click(screen.getByTestId('flashlight-target-t5'));
    expect(stage).toHaveAttribute('data-room-lit', 'true');

    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(onComplete).toHaveBeenCalledWith(1);
    vi.useRealTimers();
  });
});
