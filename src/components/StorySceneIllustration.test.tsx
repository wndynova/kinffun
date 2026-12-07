import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StorySceneIllustration } from './StorySceneIllustration';
import { FEELINGS_MIRROR_BANK } from '../curriculum/world';

describe('StorySceneIllustration', () => {
  it('renders a distinct storybook diorama scene for every Wonder Woods feelings/empathy promptAudioKey', () => {
    const allKeys = Array.from(
      new Set([
        ...FEELINGS_MIRROR_BANK.EY1.map((r) => r.promptAudioKey),
        ...FEELINGS_MIRROR_BANK.EY2.map((r) => r.promptAudioKey),
        ...FEELINGS_MIRROR_BANK.EY3.map((r) => r.promptAudioKey),
      ])
    );

    expect(allKeys.length).toBeGreaterThanOrEqual(10);

    for (const key of allKeys) {
      const { unmount } = render(
        <StorySceneIllustration sceneKey={key} title={`Scene for ${key}`} solved={false} />
      );
      const scene = screen.getByTestId('story-scene');
      expect(scene.getAttribute('data-scene-key')).toBe(key);
      expect(scene.querySelector('svg')).not.toBeNull();
      unmount();
    }
  });

  it('adds celebration reaction state when solved is true', () => {
    render(
      <StorySceneIllustration
        sceneKey="world.feel.sad_icecream"
        title="Maya dropped her ice cream"
        solved={true}
      />
    );
    expect(screen.getByTestId('story-scene').getAttribute('data-solved')).toBe('true');
  });
});
