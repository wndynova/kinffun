import { StrictMode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CountDragEngine } from './CountDragEngine';
import type { CountFeedRound } from '../types/kinffun';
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

const EY1_ROUND: CountFeedRound[] = [
  {
    kind: 'count_drag',
    id: 'cf1',
    promptAudioKey: 'math.count.3',
    promptTitle: 'Feed Bunny 3 carrots!',
    promptSubtitle: 'Drag or tap 3 carrots into the bowl, then press Check.',
    mascotAssetKey: 'pin_math',
    itemAssetKey: 'carrot',
    itemLabel: 'Carrot',
    prePlaced: 0,
    targetTotal: 3,
    trayCount: 5,
  },
];

const EY3_ROUND: CountFeedRound[] = [
  {
    kind: 'count_drag',
    id: 'cf_ey3',
    promptAudioKey: 'math.add.2_3',
    promptTitle: '2 apples + 3 more apples!',
    promptSubtitle: 'Add 3 more apples so there are 5 altogether.',
    mascotAssetKey: 'pin_math',
    itemAssetKey: 'apple',
    itemLabel: 'Apple',
    prePlaced: 2,
    targetTotal: 5,
    trayCount: 6,
  },
];

describe('CountDragEngine', () => {
  it('counts aloud on each item added and does NOT auto-complete when reaching or exceeding target', () => {
    const audio = makeAudioMock();
    const onComplete = vi.fn();
    render(
      <CountDragEngine
        title="Count & Feed"
        rounds={EY1_ROUND}
        audio={audio}
        onComplete={onComplete}
        onBack={vi.fn()}
      />
    );

    const checkBtn = screen.getByRole('button', { name: /check/i });
    expect(checkBtn).toBeDisabled();

    // Add 4 carrots (over-feeding past target 3)
    for (let i = 0; i < 4; i++) {
      const trayItems = screen.getAllByTestId('tray-item');
      fireEvent.click(trayItems[0]);
    }

    expect(audio.play).toHaveBeenCalledWith('numbers.1');
    expect(audio.play).toHaveBeenCalledWith('numbers.4');
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByTestId('bowl-count')).toHaveTextContent('4');

    // Remove 1 carrot from bowl by tapping it -> now 3 -> press Check
    const bowlItems = screen.getAllByTestId('bowl-item-added');
    fireEvent.click(bowlItems[0]);
    expect(screen.getByTestId('bowl-count')).toHaveTextContent('3');

    vi.useFakeTimers();
    fireEvent.click(checkBtn);
    expect(audio.playSfx).toHaveBeenCalledWith('correct');
    vi.advanceTimersByTime(3650);
    expect(onComplete).toHaveBeenCalledWith(1);
    vi.useRealTimers();
  });

  it('triggers pop SFX and count voice only once per item under React StrictMode', () => {
    const audio = makeAudioMock();
    render(
      <StrictMode>
        <CountDragEngine
          title="Count & Feed"
          rounds={EY1_ROUND}
          audio={audio}
          onComplete={vi.fn()}
          onBack={vi.fn()}
        />
      </StrictMode>
    );

    fireEvent.click(screen.getAllByTestId('tray-item')[0]);
    expect(audio.playSfx).toHaveBeenCalledTimes(1);
    expect(audio.play).toHaveBeenCalledWith('numbers.1');
    const numberCalls = (audio.play as ReturnType<typeof vi.fn>).mock.calls.filter(
      ([key]) => key === 'numbers.1'
    );
    expect(numberCalls).toHaveLength(1);
  });

  it('animates bunny mood through hungry -> munching -> full -> happy during feeding', () => {
    vi.useFakeTimers();
    render(
      <CountDragEngine
        title="Kasih Makan Kelinci"
        rounds={EY1_ROUND}
        audio={makeAudioMock()}
        language="id"
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    const bunny = screen.getByTestId('feeding-bunny');
    expect(bunny).toHaveAttribute('data-bunny-mood', 'hungry');

    // Feed 1 carrot -> bunny munches happily!
    fireEvent.click(screen.getAllByTestId('tray-item')[0]);
    expect(bunny).toHaveAttribute('data-bunny-mood', 'munching');

    // Over-feed to 4 carrots and press Check -> bunny gets playfully full!
    for (let i = 0; i < 3; i++) {
      fireEvent.click(screen.getAllByTestId('tray-item')[0]);
    }
    fireEvent.click(screen.getByRole('button', { name: /cek/i }));
    expect(bunny).toHaveAttribute('data-bunny-mood', 'full');

    // Remove 1 carrot (now 3) and press Check -> bunny celebrates happy!
    fireEvent.click(screen.getAllByTestId('bowl-item-added')[0]);
    fireEvent.click(screen.getByRole('button', { name: /cek/i }));
    expect(bunny).toHaveAttribute('data-bunny-mood', 'happy');
    vi.useRealTimers();
  });

  it('in EY3 visual addition, renders prePlaced items as locked (cannot be removed) and checks total', () => {
    const audio = makeAudioMock();
    const onComplete = vi.fn();
    render(
      <CountDragEngine
        title="Count & Feed"
        rounds={EY3_ROUND}
        audio={audio}
        onComplete={onComplete}
        onBack={vi.fn()}
      />
    );

    const lockedItems = screen.getAllByTestId('bowl-item-locked');
    expect(lockedItems).toHaveLength(2);
    fireEvent.click(lockedItems[0]);
    // Still 2 locked items
    expect(screen.getAllByTestId('bowl-item-locked')).toHaveLength(2);
    expect(screen.getByTestId('bowl-count')).toHaveTextContent('2');

    // Add 3 more -> total 5
    for (let i = 0; i < 3; i++) {
      fireEvent.click(screen.getAllByTestId('tray-item')[0]);
    }
    expect(screen.getByTestId('bowl-count')).toHaveTextContent('5');

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /check/i }));
    vi.advanceTimersByTime(3650);
    expect(onComplete).toHaveBeenCalledWith(1);
    vi.useRealTimers();
  });
});
