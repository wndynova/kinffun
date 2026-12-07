import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PlayChrome } from './PlayChrome';

describe('PlayChrome (Dribbble Screen 3 Lesson Styling)', () => {
  it('renders sunny progress pill (current/total), peeking mascot, and hint lightbulb button', () => {
    const onBack = vi.fn();
    const onReplay = vi.fn();
    const onHint = vi.fn();

    render(
      <PlayChrome
        title="Count & Feed"
        currentRound={2}
        totalRounds={5}
        onBack={onBack}
        onReplayAudio={onReplay}
        onHint={onHint}
        mascot="elephant"
      >
        <div>Question Body</div>
      </PlayChrome>
    );

    expect(screen.getByText('3/5')).toBeInTheDocument();
    expect(screen.getByTestId('peeking-mascot')).toBeInTheDocument();
    expect(screen.getByTestId('screen3-card')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /hint/i }));
    expect(onHint).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /replay voice/i }));
    expect(onReplay).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /back/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
