import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TapToPlayGate } from './TapToPlayGate';

describe('TapToPlayGate profile customization', () => {
  it('allows changing child name and selecting from 6 playful avatars before starting', () => {
    const onUpdateProfile = vi.fn();
    const onStart = vi.fn();

    render(
      <TapToPlayGate
        language="id"
        profileName="Little Explorer"
        avatarId="explorer_avatar"
        onChangeLanguage={vi.fn()}
        onUpdateProfile={onUpdateProfile}
        onStart={onStart}
      />
    );

    const nameInput = screen.getByLabelText(/nama kamu/i) as HTMLInputElement;
    expect(nameInput.value).toBe('Little Explorer');

    fireEvent.change(nameInput, { target: { value: 'Kino' } });
    expect(onUpdateProfile).toHaveBeenCalledWith({ name: 'Kino' });

    const avatarButtons = screen.getAllByTestId(/^avatar-choice-/);
    expect(avatarButtons).toHaveLength(7);

    fireEvent.click(screen.getByTestId('avatar-choice-avatar_girl'));
    expect(onUpdateProfile).toHaveBeenCalledWith({ avatarId: 'avatar_girl' });

    fireEvent.click(screen.getByTestId('avatar-choice-avatar_bunny'));
    expect(onUpdateProfile).toHaveBeenCalledWith({ avatarId: 'avatar_bunny' });

    fireEvent.click(screen.getByRole('button', { name: /yuk, mulai main/i }));
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
