import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { LetterBasketGame } from './LetterBasketGame';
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

const SAMPLE_BASKET_ROUNDS: DragSortRound[] = [
  {
    kind: 'drag_sort',
    id: 'lb-1',
    promptAudioKey: 'phonics.basket.c',
    promptTitle: 'Fill the "c" Basket',
    promptSubtitle: 'Drag or tap pictures starting with "/c/"!',
    zones: [{ id: 'c', label: 'Letter c', badgeText: 'c' }],
    items: [
      { id: 'i1', label: 'Cat', assetKey: 'cat', targetZoneId: 'c' },
      { id: 'i2', label: 'Carrot', assetKey: 'carrot', targetZoneId: 'c' },
      { id: 'i3', label: 'Ball', assetKey: 'ball', targetZoneId: null },
    ],
  },
  {
    kind: 'drag_sort',
    id: 'lb-2',
    promptAudioKey: 'phonics.basket.s',
    promptTitle: 'Fill the "s" Basket',
    promptSubtitle: 'Drag or tap pictures starting with "/s/"!',
    zones: [{ id: 's', label: 'Letter s', badgeText: 's' }],
    items: [
      { id: 'i1', label: 'Sun', assetKey: 'sun', targetZoneId: 's' },
      { id: 'i2', label: 'Apple', assetKey: 'apple', targetZoneId: null },
    ],
  },
];

describe('LetterBasketGame', () => {
  it('renders woven basket target and touch-none floating toy bubbles, playing prompt audio', () => {
    const audio = makeAudioMock();
    render(
      <LetterBasketGame
        title="Keranjang Huruf"
        rounds={SAMPLE_BASKET_ROUNDS}
        audio={audio}
        language="id"
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    expect(audio.play).toHaveBeenCalledWith('phonics.basket.c');
    expect(screen.getByTestId('drop-zone-c')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cat/i }).className).toContain('touch-none');
  });

  it('catches matching items into the woven basket via tap-to-select + tap-basket and completes all rounds', () => {
    vi.useFakeTimers();
    const audio = makeAudioMock();
    const onComplete = vi.fn();

    render(
      <LetterBasketGame
        title="Letter Basket"
        rounds={SAMPLE_BASKET_ROUNDS}
        audio={audio}
        onComplete={onComplete}
        onBack={vi.fn()}
      />
    );

    // Round 1: Catch Cat and Carrot into basket c
    fireEvent.click(screen.getByRole('button', { name: /cat/i }));
    fireEvent.click(screen.getByTestId('drop-zone-c'));
    expect(audio.playSfx).toHaveBeenCalledWith('correct');

    fireEvent.click(screen.getByRole('button', { name: /carrot/i }));
    fireEvent.click(screen.getByTestId('drop-zone-c'));

    // Distractor click during post-win delay must be ignored
    fireEvent.click(screen.getByRole('button', { name: /ball/i }));
    fireEvent.click(screen.getByTestId('drop-zone-c'));
    expect(audio.playSfx).not.toHaveBeenCalledWith('wobble');

    act(() => {
      vi.advanceTimersByTime(3650);
    });

    // Round 2: Catch Sun into basket s
    fireEvent.click(screen.getByRole('button', { name: /sun/i }));
    fireEvent.click(screen.getByTestId('drop-zone-s'));

    act(() => {
      vi.advanceTimersByTime(3650);
    });

    expect(onComplete).toHaveBeenCalledWith(2);
    vi.useRealTimers();
  });

  it('bounces back distractor items and illuminates target basket + matching bubble after 2 misses', () => {
    const audio = makeAudioMock();
    render(
      <LetterBasketGame
        title="Letter Basket"
        rounds={SAMPLE_BASKET_ROUNDS}
        audio={audio}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    // Try putting Ball (distractor) in basket c twice
    fireEvent.click(screen.getByRole('button', { name: /ball/i }));
    fireEvent.click(screen.getByTestId('drop-zone-c'));
    expect(audio.playSfx).toHaveBeenCalledWith('wobble');

    fireEvent.click(screen.getByRole('button', { name: /ball/i }));
    fireEvent.click(screen.getByTestId('drop-zone-c'));

    expect(screen.getByTestId('drop-zone-c')).toHaveAttribute('data-hint', 'true');
    expect(screen.getByRole('button', { name: /cat/i })).toHaveAttribute('data-hint', 'true');
  });
});
