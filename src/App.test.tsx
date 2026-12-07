import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { App } from './App';
import { STORAGE_KEY } from './storage/StorageAdapter';

describe('Kinffun App Shell Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows Tap to Play gate on initial load and unlocks audio into 3D Island Map on tap', () => {
    render(<App />);
    const playBtn = screen.getByRole('button', { name: /tap to play/i });
    expect(playBtn).toBeInTheDocument();

    fireEvent.click(playBtn);
    expect(screen.getByText(/phonics bay/i)).toBeInTheDocument();
    expect(screen.getByText(/number meadow/i)).toBeInTheDocument();
    expect(screen.getByText(/wonder woods/i)).toBeInTheDocument();
  });

  it('opens Parent Drawer only after holding ParentGateButton for 3000ms (short tap does not open)', () => {
    vi.useFakeTimers();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /tap to play/i }));

    const parentBtn = screen.getByRole('button', { name: /parent/i });
    // Short tap (500ms) -> must NOT open, shows brief hold hint
    fireEvent.pointerDown(parentBtn, { pointerId: 1 });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(screen.queryByText(/parent progress/i)).not.toBeInTheDocument();
    expect(screen.getByText(/hold 3s/i)).toBeInTheDocument();

    // Full 3000ms hold even with pointerLeave jitter & contextMenu -> opens Parent Drawer
    fireEvent.pointerDown(parentBtn, { pointerId: 2 });
    fireEvent.pointerLeave(parentBtn, { pointerId: 2 });
    const ctxEvent = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    parentBtn.dispatchEvent(ctxEvent);
    expect(ctxEvent.defaultPrevented).toBe(true);

    act(() => {
      vi.advanceTimersByTime(3100);
    });
    fireEvent.pointerUp(window, { pointerId: 2 });
    expect(screen.getByText(/parent progress/i)).toBeInTheDocument();

    // Switch stage EY1 -> EY2 and verify persistence
    fireEvent.click(screen.getByRole('button', { name: /EY2/i }));
    let saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    expect(saved.profiles[0].stage).toBe('EY2');

    // Switch language English -> Bahasa Indonesia and verify UI & persistence
    fireEvent.click(screen.getByRole('button', { name: /bahasa indonesia/i }));
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    expect(saved.settings.language).toBe('id');
    expect(screen.getByText(/progres orang tua/i)).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('navigates Island Map -> Island Activity Picker -> Activity Canvas', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /tap to play/i }));

    fireEvent.click(screen.getAllByRole('button', { name: /phonics bay/i })[0]);
    expect(screen.getByRole('heading', { name: /sound safari/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /letter basket/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /sound safari/i }));
    expect(screen.getByRole('button', { name: /replay voice/i })).toBeInTheDocument();
  });

  it('persists custom child name and avatar from Tap to Play into Island Map', () => {
    render(<App />);
    const nameInput = screen.getByLabelText(/your name/i);
    fireEvent.change(nameInput, { target: { value: 'Alya' } });
    fireEvent.click(screen.getByTestId('avatar-choice-avatar_bunny'));
    fireEvent.click(screen.getByRole('button', { name: /tap to play/i }));

    expect(screen.getByText(/hey, alya/i)).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    expect(saved.profiles[0].name).toBe('Alya');
    expect(saved.profiles[0].avatarId).toBe('avatar_bunny');

    // Tapping the profile pill on Island Map re-opens start gate to edit name/avatar again
    fireEvent.click(screen.getByRole('button', { name: /edit name and avatar/i }));
    expect(screen.getByLabelText(/your name/i)).toBeInTheDocument();
  });

  it('blocks locked islands and step 2 activities until step 1 is completed', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /tap to play/i }));

    // Island 1 unlocked, Islands 2 & 3 locked — all remain centered on path coordinates
    const pin1 = screen.getByTestId('island-pin-phonics_bay');
    const pin2 = screen.getByTestId('island-pin-number_meadow');
    const pin3 = screen.getByTestId('island-pin-wonder_woods');
    expect(pin1).toHaveAttribute('data-locked', 'false');
    expect(pin2).toHaveAttribute('data-locked', 'true');
    expect(pin3).toHaveAttribute('data-locked', 'true');
    expect(pin1.style.transform).toBe('translate(-50%, -50%)');
    expect(pin2.style.transform).toBe('translate(-50%, -50%)');
    expect(pin3.style.transform).toBe('translate(-50%, -50%)');

    // Clicking locked Island 2 stays on Island Map and shows friendly notice
    fireEvent.click(screen.getByTestId('island-pin-number_meadow'));
    expect(screen.getByTestId('locked-island-notice')).toHaveTextContent(/finish phonics bay first/i);
    expect(screen.queryByRole('heading', { name: /count & feed/i })).not.toBeInTheDocument();

    // Clicking unlocked Island 1 opens picker where Step 2 (Letter Basket) is locked
    fireEvent.click(screen.getByTestId('island-pin-phonics_bay'));
    const step2Card = screen.getByTestId('activity-card-letter_basket');
    expect(step2Card).toHaveAttribute('data-locked', 'true');
    fireEvent.click(step2Card);
    expect(screen.queryByRole('button', { name: /replay voice/i })).not.toBeInTheDocument();
  });

  it('opens Stars and Achievement showcases from Island Map floating badges', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /tap to play/i }));

    // Open Stars showcase
    fireEvent.click(screen.getByTestId('map-stars-btn'));
    expect(screen.getByRole('dialog', { name: /golden stars/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /close/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Open Sticker Achievements showcase
    fireEvent.click(screen.getByTestId('map-trophies-btn'));
    expect(screen.getByRole('dialog', { name: /sticker achievements/i })).toBeInTheDocument();
    expect(screen.getByTestId('sticker-item-sound_safari')).toHaveAttribute('data-unlocked', 'false');
  });

  it('allows parents to toggle Free Play in Parent Drawer to unlock all islands and close via Escape or backdrop', () => {
    vi.useFakeTimers();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /tap to play/i }));

    // Initially Island 2 is locked
    expect(screen.getByTestId('island-pin-number_meadow')).toHaveAttribute('data-locked', 'true');

    // Open Parent Drawer via 3s hold
    const parentBtn = screen.getByRole('button', { name: /parent/i });
    fireEvent.pointerDown(parentBtn, { pointerId: 1 });
    act(() => {
      vi.advanceTimersByTime(3100);
    });
    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(screen.getByText(/parent progress/i)).toBeInTheDocument();

    // Toggle Free Play ON and verify persistence
    fireEvent.click(screen.getByTestId('free-play-toggle'));
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    expect(saved.settings.freePlayUnlocked).toBe(true);

    // Close drawer via Escape key
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText(/parent progress/i)).not.toBeInTheDocument();

    // Island 2 & Island 3 are now unlocked and navigable
    expect(screen.getByTestId('island-pin-number_meadow')).toHaveAttribute('data-locked', 'false');
    expect(screen.getByTestId('island-pin-wonder_woods')).toHaveAttribute('data-locked', 'false');
    fireEvent.click(screen.getByTestId('island-pin-number_meadow'));
    expect(screen.getByTestId('activity-card-pattern_bridge')).toHaveAttribute('data-locked', 'false');
    vi.useRealTimers();
  });
});
