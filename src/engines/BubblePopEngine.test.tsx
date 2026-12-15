import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { BubblePopEngine } from './BubblePopEngine';
import type { BubblePopRound } from '../types/kinffun';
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

const SAMPLE_ROUND: BubblePopRound[] = [
  {
    kind: 'bubble_pop',
    id: 'bp-1',
    promptAudioKey: 'math.bubble.find',
    promptTitle: 'Pop 3 bubbles with number 3!',
    promptSubtitle: 'Tap every soap bubble showing 3!',
    targetPromptBadge: '3',
    targetValue: '3',
    bubbles: [
      { id: 'b1', label: '3', isTarget: true, xPct: 20, yPct: 30, tintHex: '#60A5FA' },
      { id: 'b2', label: '5', isTarget: false, xPct: 50, yPct: 30, tintHex: '#FF80AB' },
      { id: 'b3', label: '3', isTarget: true, xPct: 80, yPct: 30, tintHex: '#A78BFA' },
      { id: 'b4', label: '1', isTarget: false, xPct: 25, yPct: 65, tintHex: '#38BDF8' },
      { id: 'b5', label: '3', isTarget: true, xPct: 75, yPct: 65, tintHex: '#F472B6' },
    ],
  },
];

describe('BubblePopEngine', () => {
  it('renders uniform-sized soap bubbles, highlights targets after 2 misses, and completes on popping all 3', () => {
    vi.useFakeTimers();
    const audio = makeAudioMock();
    const onComplete = vi.fn();

    render(
      <BubblePopEngine
        title="Balon Sabun Angka"
        rounds={SAMPLE_ROUND}
        audio={audio}
        language="id"
        onComplete={onComplete}
        onBack={vi.fn()}
      />
    );

    // Target and distractor bubbles share identical size classes (no accidental size hint)
    const targetBtn = screen.getByTestId('bubble-item-b1');
    const distractorBtn = screen.getByTestId('bubble-item-b2');
    expect(targetBtn.className).toContain('w-[72px] h-[72px]');
    expect(distractorBtn.className).toContain('w-[72px] h-[72px]');

    // Two misses highlight targets
    fireEvent.click(distractorBtn);
    fireEvent.click(distractorBtn);
    expect(targetBtn).toHaveAttribute('data-hint', 'true');

    // Pop all 3 matching bubbles
    fireEvent.click(screen.getByTestId('bubble-item-b1'));
    fireEvent.click(screen.getByTestId('bubble-item-b3'));
    fireEvent.click(screen.getByTestId('bubble-item-b5'));

    expect(screen.getByTestId('bubble-popped-b1')).toBeInTheDocument();
    expect(audio.playSfx).toHaveBeenCalledWith('pop');

    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(onComplete).toHaveBeenCalledWith(1);
    vi.useRealTimers();
  });
});
