import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { IslandPicker } from './IslandPicker';
import { ISLANDS } from '../curriculum';
import type { ChildProfile } from '../types/kinffun';

const MOCK_PROFILE: ChildProfile = {
  id: 'child-1',
  name: 'Little Explorer',
  avatarId: 'explorer_avatar',
  stage: 'EY1',
  completedActivities: ['sound_safari'],
  stickers: ['sticker_sound_safari'],
  progress: {
    literacy: {
      area: 'literacy',
      sessionsCompleted: 1,
      starsEarned: 5,
      lastPlayedAt: '2026-12-07T00:00:00.000Z',
    },
  },
  dailyLog: [],
};

describe('IslandPicker redesigned curriculum cards', () => {
  it('renders Screen 3 storybook backdrop, floating white pill HUD, and distinct themed activity cards', () => {
    const onSelect = vi.fn();
    const onBack = vi.fn();
    const onReplay = vi.fn();

    render(
      <IslandPicker
        island={ISLANDS[0]}
        profile={MOCK_PROFILE}
        language="id"
        onBack={onBack}
        onReplayIntro={onReplay}
        onSelectActivity={onSelect}
      />
    );

    const card1 = screen.getByTestId('activity-card-sound_safari');
    const card2 = screen.getByTestId('activity-card-letter_basket');
    expect(card1).toBeInTheDocument();
    expect(card2).toBeInTheDocument();
    expect(card1.getAttribute('data-card-theme')).not.toBe(card2.getAttribute('data-card-theme'));

    // Completed activity displays localized Done badge & earned stars
    expect(screen.getByText('Hebat!')).toBeInTheDocument();

    // Interactions work cleanly
    fireEvent.click(card2);
    expect(onSelect).toHaveBeenCalledWith('letter_basket');

    fireEvent.click(screen.getByRole('button', { name: /back to map/i }));
    expect(onBack).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /play island voice/i }));
    expect(onReplay).toHaveBeenCalledTimes(1);
  });

  it('locks Step 2 activity until Step 1 is completed and notifies on locked tap', () => {
    const onSelect = vi.fn();
    const onLockedTap = vi.fn();
    const freshProfile: ChildProfile = {
      ...MOCK_PROFILE,
      completedActivities: [],
    };

    render(
      <IslandPicker
        island={ISLANDS[0]}
        profile={freshProfile}
        language="id"
        onBack={vi.fn()}
        onReplayIntro={vi.fn()}
        onSelectActivity={onSelect}
        onLockedTap={onLockedTap}
      />
    );

    const card1 = screen.getByTestId('activity-card-sound_safari');
    const card2 = screen.getByTestId('activity-card-letter_basket');
    expect(card1).toHaveAttribute('data-locked', 'false');
    expect(card2).toHaveAttribute('data-locked', 'true');
    expect(card2).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Selesaikan Langkah 1 dulu')).toBeInTheDocument();

    fireEvent.click(card2);
    expect(onSelect).not.toHaveBeenCalled();
    expect(onLockedTap).toHaveBeenCalledTimes(1);

    fireEvent.click(card1);
    expect(onSelect).toHaveBeenCalledWith('sound_safari');
  });
});
