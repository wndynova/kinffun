import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PatternEngine } from './PatternEngine';
import type { PatternRound } from '../types/kinffun';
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

const SAMPLE_PATTERN: PatternRound[] = [
  {
    kind: 'pattern',
    id: 'pat1',
    promptAudioKey: 'math.pattern.complete',
    promptTitle: 'Pattern Bridge',
    promptSubtitle: 'What comes next to fix the bridge?',
    sequence: [
      { id: 't1', label: 'Sun', assetKey: 'sun', colorHex: '#FEF3C7' },
      { id: 't2', label: 'Moon', assetKey: 'moon', colorHex: '#E0E7FF' },
      { id: 't3', label: 'Sun', assetKey: 'sun', colorHex: '#FEF3C7' },
      null,
    ],
    options: [
      { id: 'opt-sun', label: 'Sun', assetKey: 'sun', colorHex: '#FEF3C7', isCorrect: false },
      { id: 'opt-moon', label: 'Moon', assetKey: 'moon', colorHex: '#E0E7FF', isCorrect: true },
      { id: 'opt-star', label: 'Star', assetKey: 'star', colorHex: '#FCE7F3', isCorrect: false },
    ],
  },
];

describe('PatternEngine', () => {
  it('shows gentle wobble on wrong tile and highlights correct tile after 2 misses', () => {
    const audio = makeAudioMock();
    render(
      <PatternEngine
        title="Pattern Bridge"
        rounds={SAMPLE_PATTERN}
        audio={audio}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    const wrongBtn = screen.getByRole('button', { name: /^sun$/i });
    const rightBtn = screen.getByRole('button', { name: /^moon$/i });

    fireEvent.click(wrongBtn);
    expect(audio.playSfx).toHaveBeenCalledWith('wobble');
    fireEvent.click(wrongBtn);
    expect(rightBtn).toHaveAttribute('data-hint', 'true');
  });

  it('completes the bridge and animates the explorer crossing when the correct tile is tapped', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(
      <PatternEngine
        title="Pattern Bridge"
        rounds={SAMPLE_PATTERN}
        audio={makeAudioMock()}
        onComplete={onComplete}
        onBack={vi.fn()}
      />
    );

    const walker = screen.getByTestId('bridge-walker');
    expect(walker).toHaveAttribute('data-crossing', 'false');

    fireEvent.click(screen.getByRole('button', { name: /^moon$/i }));
    expect(walker).toHaveAttribute('data-crossing', 'true');

    vi.advanceTimersByTime(3650);
    expect(onComplete).toHaveBeenCalledWith(1);
    vi.useRealTimers();
  });
});
