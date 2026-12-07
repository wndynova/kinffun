import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { TapChoiceEngine } from './TapChoiceEngine';
import type { TapChoiceRound } from '../types/kinffun';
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

const SAMPLE_ROUNDS: TapChoiceRound[] = [
  {
    kind: 'tap_choice',
    id: 'r1',
    promptAudioKey: 'phonics.a.prompt',
    promptTitle: 'Find the "/a/" sound',
    promptSubtitle: 'Tap the picture that starts like Apple.',
    badgeText: 'a',
    options: [
      { id: 'apple', label: 'Apple', assetKey: 'apple', isCorrect: true },
      { id: 'ball', label: 'Ball', assetKey: 'ball', isCorrect: false },
      { id: 'cat', label: 'Cat', assetKey: 'cat', isCorrect: false },
    ],
  },
  {
    kind: 'tap_choice',
    id: 'r2',
    promptAudioKey: 'phonics.b.prompt',
    promptTitle: 'Find the "/b/" sound',
    promptSubtitle: 'Tap the picture that starts like Ball.',
    badgeText: 'b',
    options: [
      { id: 'apple', label: 'Apple', assetKey: 'apple', isCorrect: false },
      { id: 'ball', label: 'Ball', assetKey: 'ball', isCorrect: true },
      { id: 'cat', label: 'Cat', assetKey: 'cat', isCorrect: false },
    ],
  },
];

describe('TapChoiceEngine', () => {
  it('renders distinct safari sound-wave stage vs woodland story stage by theme', () => {
    const { rerender } = render(
      <TapChoiceEngine
        title="Sound Safari"
        theme="safari"
        rounds={SAMPLE_ROUNDS}
        audio={makeAudioMock()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );
    expect(screen.getByTestId('tap-stage')).toHaveAttribute('data-stage-theme', 'safari');

    rerender(
      <TapChoiceEngine
        title="Feelings Mirror"
        theme="story"
        rounds={SAMPLE_ROUNDS}
        audio={makeAudioMock()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );
    expect(screen.getByTestId('tap-stage')).toHaveAttribute('data-stage-theme', 'story');
    expect(screen.getByTestId('story-scene')).toBeInTheDocument();
  });

  it('plays the round prompt audio on mount and when Replay Voice is clicked', () => {
    const audio = makeAudioMock();
    render(
      <TapChoiceEngine
        title="Sound Safari"
        rounds={SAMPLE_ROUNDS}
        audio={audio}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    expect(audio.play).toHaveBeenCalledWith('phonics.a.prompt');
    fireEvent.click(screen.getByRole('button', { name: /replay voice/i }));
    expect(audio.play).toHaveBeenCalledTimes(2);
  });

  it('shows gentle wobble on wrong tap and sets data-hint="true" on the correct card after 2 misses', () => {
    const audio = makeAudioMock();
    render(
      <TapChoiceEngine
        title="Sound Safari"
        rounds={SAMPLE_ROUNDS}
        audio={audio}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    const appleBtn = screen.getByRole('button', { name: /apple/i });
    const ballBtn = screen.getByRole('button', { name: /ball/i });

    expect(appleBtn).not.toHaveAttribute('data-hint', 'true');
    fireEvent.click(ballBtn);
    expect(audio.playSfx).toHaveBeenCalledWith('wobble');
    expect(appleBtn).not.toHaveAttribute('data-hint', 'true');

    fireEvent.click(ballBtn);
    expect(appleBtn).toHaveAttribute('data-hint', 'true');
  });

  it('advances rounds on correct tap and calls onComplete after finishing all rounds', () => {
    vi.useFakeTimers();
    const audio = makeAudioMock();
    const onComplete = vi.fn();
    render(
      <TapChoiceEngine
        title="Sound Safari"
        rounds={SAMPLE_ROUNDS}
        audio={audio}
        onComplete={onComplete}
        onBack={vi.fn()}
      />
    );

    const appleBtn = screen.getByRole('button', { name: /apple/i });
    const ballBtn = screen.getByRole('button', { name: /ball/i });
    const catBtn = screen.getByRole('button', { name: /cat/i });

    // None of the unanswered choice tiles should be candy-green
    expect(appleBtn.className).not.toContain('candy-green');
    expect(ballBtn.className).not.toContain('candy-green');
    expect(catBtn.className).not.toContain('candy-green');

    fireEvent.click(appleBtn);
    expect(appleBtn.className).toContain('candy-green');
    expect(audio.playSfx).toHaveBeenCalledWith('correct');
    expect(audio.play).toHaveBeenCalledWith('praise.great_job');
    // Praise audio (~3.5s) must not be cut off early at 1s
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(audio.play).not.toHaveBeenCalledWith('phonics.b.prompt');

    act(() => {
      vi.advanceTimersByTime(2650);
    });

    fireEvent.click(screen.getByRole('button', { name: /ball/i }));
    act(() => {
      vi.advanceTimersByTime(3650);
    });

    expect(onComplete).toHaveBeenCalledWith(SAMPLE_ROUNDS.length);
    vi.useRealTimers();
  });
});
