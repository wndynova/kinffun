import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RewardCelebration } from './RewardCelebration';
import { ACTIVITIES } from '../curriculum';

describe('RewardCelebration', () => {
  it('renders activity reward without milestone banner by default and triggers onContinue', () => {
    const onContinue = vi.fn();
    render(
      <RewardCelebration
        activity={ACTIVITIES.sound_safari}
        starsEarned={5}
        language="id"
        onContinue={onContinue}
      />
    );

    expect(screen.getByTestId('reward-celebration')).toHaveAttribute('data-milestone', 'activity');
    expect(screen.queryByTestId('reward-milestone-banner')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /kembali ke peta pulau/i }));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('renders island completion and stage champion milestone banners', () => {
    const { rerender } = render(
      <RewardCelebration
        activity={ACTIVITIES.letter_basket}
        starsEarned={5}
        language="id"
        milestone="island"
        islandName="Pulau Huruf"
        onContinue={vi.fn()}
      />
    );

    expect(screen.getByTestId('reward-milestone-banner')).toHaveTextContent(/pulau tamat/i);
    expect(screen.getByTestId('reward-milestone-banner')).toHaveTextContent(/pulau huruf/i);

    rerender(
      <RewardCelebration
        activity={ACTIVITIES.habitat_sort}
        starsEarned={5}
        language="id"
        milestone="stage"
        stage="EY2"
        childName="Alya"
        onContinue={vi.fn()}
      />
    );

    expect(screen.getByTestId('reward-milestone-banner')).toHaveTextContent(/juara cambridge ey2/i);
    expect(screen.getByTestId('reward-milestone-banner')).toHaveTextContent(/alya/i);
  });
});
