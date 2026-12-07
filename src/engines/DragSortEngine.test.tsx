import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { DragSortEngine } from './DragSortEngine';
import type { DragSortRound } from '../types/kinffun';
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

const SAMPLE_DRAG_ROUNDS: DragSortRound[] = [
  {
    kind: 'drag_sort',
    id: 'ds1',
    promptAudioKey: 'world.habitat.land_water',
    promptTitle: 'Home Sweet Habitat',
    promptSubtitle: 'Put each animal in Land or Water!',
    zones: [
      { id: 'land', label: 'Land', assetKey: 'dog' },
      { id: 'water', label: 'Water', assetKey: 'fish' },
    ],
    items: [
      { id: 'it-cat', label: 'Cat', assetKey: 'cat', targetZoneId: 'land' },
      { id: 'it-fish', label: 'Fish', assetKey: 'fish', targetZoneId: 'water' },
      { id: 'it-ball', label: 'Ball', assetKey: 'ball', targetZoneId: null },
    ],
  },
];

describe('DragSortEngine', () => {
  it('locks input during post-win delay and clears selectedId before the next round', () => {
    vi.useFakeTimers();
    const audio = makeAudioMock();
    const twoRounds: DragSortRound[] = [
      SAMPLE_DRAG_ROUNDS[0],
      {
        ...SAMPLE_DRAG_ROUNDS[0],
        id: 'ds2',
      },
    ];

    render(
      <DragSortEngine
        title="Home Sweet Habitat"
        rounds={twoRounds}
        audio={audio}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    // Solve round 1
    fireEvent.click(screen.getByRole('button', { name: /cat/i }));
    fireEvent.click(screen.getByTestId('drop-zone-land'));
    fireEvent.click(screen.getByRole('button', { name: /fish/i }));
    fireEvent.click(screen.getByTestId('drop-zone-water'));

    // Tap distractor Ball and drop zone during the 3600ms post-win delay
    fireEvent.click(screen.getByRole('button', { name: /ball/i }));
    fireEvent.click(screen.getByTestId('drop-zone-land'));

    expect(audio.playSfx).not.toHaveBeenCalledWith('wobble');

    // Advance into round 2 — Ball must NOT be pre-selected
    act(() => {
      vi.advanceTimersByTime(3650);
    });
    const ballRound2 = screen.getByRole('button', { name: /ball/i });
    expect(ballRound2.className).not.toContain('ring-4');
    vi.useRealTimers();
  });

  it('renders living themed habitat backdrops (land/water) on drop zones', () => {
    render(
      <DragSortEngine
        title="Home Sweet Habitat"
        rounds={SAMPLE_DRAG_ROUNDS}
        audio={makeAudioMock()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    expect(screen.getByTestId('drop-zone-land')).toHaveAttribute('data-habitat-theme', 'land');
    expect(screen.getByTestId('drop-zone-water')).toHaveAttribute('data-habitat-theme', 'water');
  });

  it('applies touch-none on draggable item cards', () => {
    render(
      <DragSortEngine
        title="Home Sweet Habitat"
        rounds={SAMPLE_DRAG_ROUNDS}
        audio={makeAudioMock()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    const catCard = screen.getByRole('button', { name: /cat/i });
    expect(catCard.className).toContain('touch-none');
  });

  it('places matching items via tap-to-select then tap-zone fallback and completes round', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const audio = makeAudioMock();
    render(
      <DragSortEngine
        title="Home Sweet Habitat"
        rounds={SAMPLE_DRAG_ROUNDS}
        audio={audio}
        onComplete={onComplete}
        onBack={vi.fn()}
      />
    );

    // Tap Cat -> Tap Land zone
    fireEvent.click(screen.getByRole('button', { name: /cat/i }));
    fireEvent.click(screen.getByTestId('drop-zone-land'));
    expect(audio.playSfx).toHaveBeenCalledWith('correct');

    // Tap Fish -> Tap Water zone
    fireEvent.click(screen.getByRole('button', { name: /fish/i }));
    fireEvent.click(screen.getByTestId('drop-zone-water'));

    vi.advanceTimersByTime(3650);
    expect(onComplete).toHaveBeenCalledWith(1);
    vi.useRealTimers();
  });

  it('bounces back wrong-zone or distractor items and highlights target zone after 2 misses', () => {
    const audio = makeAudioMock();
    render(
      <DragSortEngine
        title="Home Sweet Habitat"
        rounds={SAMPLE_DRAG_ROUNDS}
        audio={audio}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    // Put Cat into Water (wrong) twice
    fireEvent.click(screen.getByRole('button', { name: /cat/i }));
    fireEvent.click(screen.getByTestId('drop-zone-water'));
    expect(audio.playSfx).toHaveBeenCalledWith('wobble');

    fireEvent.click(screen.getByRole('button', { name: /cat/i }));
    fireEvent.click(screen.getByTestId('drop-zone-water'));

    expect(screen.getByTestId('drop-zone-land')).toHaveAttribute('data-hint', 'true');
  });
});
