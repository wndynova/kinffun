import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BadgeShowcaseModal } from './BadgeShowcaseModal';
import { ACTIVITIES } from '../curriculum';
import type { ChildProfile } from '../types/kinffun';

const SAMPLE_PROFILE: ChildProfile = {
  id: 'child-1',
  name: 'Alya',
  avatarId: 'avatar_girl',
  stage: 'EY1',
  completedActivities: ['sound_safari'],
  stickers: [ACTIVITIES.sound_safari.stickerId],
  progress: {
    literacy: {
      area: 'literacy',
      sessionsCompleted: 1,
      starsEarned: 5,
      lastPlayedAt: '2026-12-08T00:00:00.000Z',
    },
  },
  dailyLog: [],
};

describe('BadgeShowcaseModal', () => {
  it('shows island stars breakdown on Stars tab and switches to Sticker Achievements tab', () => {
    const onClose = vi.fn();
    const onTabChange = vi.fn();

    render(
      <BadgeShowcaseModal
        initialTab="stars"
        profile={SAMPLE_PROFILE}
        language="id"
        onClose={onClose}
        onTabChange={onTabChange}
      />
    );

    expect(screen.getByRole('dialog', { name: /bintang emas/i })).toBeInTheDocument();
    expect(screen.getByTestId('stars-row-phonics_bay')).toHaveTextContent('5');
    expect(screen.getByTestId('stars-row-number_meadow')).toHaveTextContent('0');

    // Switch to Achievements / Stickers tab
    fireEvent.click(screen.getByTestId('showcase-tab-stickers'));
    expect(onTabChange).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('sticker-item-sound_safari')).toHaveAttribute('data-unlocked', 'true');
    expect(screen.getByTestId('sticker-item-letter_basket')).toHaveAttribute('data-unlocked', 'false');

    // Switch to ABC & 123 Board tab — Sound Safari lights up A-D while F and numbers remain unlit
    fireEvent.click(screen.getByTestId('showcase-tab-board'));
    expect(screen.getByTestId('abc-123-board')).toBeInTheDocument();
    expect(screen.getByTestId('board-letter-A')).toHaveAttribute('data-lit', 'true');
    expect(screen.getByTestId('board-letter-F')).toHaveAttribute('data-lit', 'false');
    expect(screen.getByTestId('board-number-1')).toHaveAttribute('data-lit', 'false');

    // Close button works
    fireEvent.click(screen.getByRole('button', { name: /tutup/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
