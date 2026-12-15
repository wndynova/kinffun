import { describe, it, expect } from 'vitest';
import {
  ISLANDS,
  ACTIVITIES,
  buildSessionRounds,
  getActivityBank,
  isActivityUnlocked,
  isIslandCompleted,
  isIslandUnlocked,
} from './index';
import { AUDIO_MANIFEST } from '../audio/manifest';
import type { ActivityId, Stage, CountFeedRound, TapChoiceRound } from '../types/kinffun';

const ALL_ACTIVITIES: ActivityId[] = [
  'sound_safari',
  'letter_basket',
  'flashlight_finder',
  'count_feed',
  'pattern_bridge',
  'bubble_pop',
  'feelings_mirror',
  'habitat_sort',
];

const ALL_STAGES: Stage[] = ['EY1', 'EY2', 'EY3'];

describe('Cambridge Early Years Curriculum Integrity', () => {
  it('defines all 3 Cambridge islands and 8 activities with valid area mappings', () => {
    expect(ISLANDS).toHaveLength(3);
    expect(ISLANDS.map((i) => i.id)).toEqual(['phonics_bay', 'number_meadow', 'wonder_woods']);
    expect(Object.keys(ACTIVITIES)).toHaveLength(8);

    for (const island of ISLANDS) {
      for (const actId of island.activities) {
        expect(ACTIVITIES[actId].islandId).toBe(island.id);
        expect(ACTIVITIES[actId].area).toBe(island.area);
      }
    }
  });

  it('provides at least 6 unique bank items per activity per stage (EY1, EY2, EY3)', () => {
    for (const actId of ALL_ACTIVITIES) {
      for (const stage of ALL_STAGES) {
        const bank = getActivityBank(actId, stage);
        expect(bank.length, `${actId} ${stage} should have >=6 items`).toBeGreaterThanOrEqual(6);
        const ids = new Set(bank.map((r) => r.id));
        expect(ids.size).toBe(bank.length);
      }
    }
  });

  it('buildSessionRounds returns 5 rounds for every (activityId, stage) pair', () => {
    for (const actId of ALL_ACTIVITIES) {
      for (const stage of ALL_STAGES) {
        const rounds = buildSessionRounds(actId, stage, 5, () => 0.42);
        expect(rounds).toHaveLength(5);
      }
    }
  });

  it('every audioKey referenced in islands and curriculum banks exists in AUDIO_MANIFEST', () => {
    for (const island of ISLANDS) {
      expect(AUDIO_MANIFEST[island.introAudioKey], `Missing island intro key ${island.introAudioKey}`).toBeDefined();
    }
    for (const actId of ALL_ACTIVITIES) {
      for (const stage of ALL_STAGES) {
        for (const round of getActivityBank(actId, stage)) {
          expect(
            AUDIO_MANIFEST[round.promptAudioKey],
            `Missing promptAudioKey ${round.promptAudioKey} in ${actId}/${stage}`
          ).toBeDefined();
        }
      }
    }
  });

  it('Count & Feed EY1 uses 1-5, EY2 uses 1-10, and EY3 includes prePlaced > 0 with total <= 12', () => {
    const ey1 = getActivityBank('count_feed', 'EY1') as CountFeedRound[];
    const ey2 = getActivityBank('count_feed', 'EY2') as CountFeedRound[];
    const ey3 = getActivityBank('count_feed', 'EY3') as CountFeedRound[];

    for (const r of ey1) {
      expect(r.prePlaced).toBe(0);
      expect(r.targetTotal).toBeGreaterThanOrEqual(1);
      expect(r.targetTotal).toBeLessThanOrEqual(5);
      expect(AUDIO_MANIFEST[r.promptAudioKey].voiceStudioText.toLowerCase()).toContain(
        r.itemLabel.toLowerCase()
      );
    }
    for (const r of ey2) {
      expect(r.prePlaced).toBe(0);
      expect(r.targetTotal).toBeGreaterThanOrEqual(1);
      expect(r.targetTotal).toBeLessThanOrEqual(10);
    }
    for (const r of ey3) {
      expect(r.prePlaced).toBeGreaterThan(0);
      expect(r.targetTotal).toBeGreaterThan(r.prePlaced);
      expect(r.targetTotal).toBeLessThanOrEqual(12);
    }
  });

  it('Feelings Mirror EY3 rounds are 1-step empathy rounds with supportive action choices', () => {
    const ey3 = getActivityBank('feelings_mirror', 'EY3') as TapChoiceRound[];
    for (const r of ey3) {
      expect(r.kind).toBe('tap_choice');
      expect(r.options.filter((o) => o.isCorrect)).toHaveLength(1);
      expect(r.promptSubtitle.toLowerCase()).toMatch(/help|feel better|kind|do/);
    }
  });

  it('enforces sequential step unlocking across islands and activities', () => {
    // Fresh profile: only island 1 and its step 1 activity are unlocked
    expect(isIslandUnlocked('phonics_bay', [])).toBe(true);
    expect(isIslandUnlocked('number_meadow', [])).toBe(false);
    expect(isIslandUnlocked('wonder_woods', [])).toBe(false);
    expect(isActivityUnlocked('sound_safari', [])).toBe(true);
    expect(isActivityUnlocked('letter_basket', [])).toBe(false);
    expect(isActivityUnlocked('count_feed', [])).toBe(false);

    // After finishing step 1 of island 1: step 2 of island 1 unlocks, island 2 stays locked
    const step1Done: ActivityId[] = ['sound_safari'];
    expect(isIslandCompleted('phonics_bay', step1Done)).toBe(false);
    expect(isActivityUnlocked('letter_basket', step1Done)).toBe(true);
    expect(isIslandUnlocked('number_meadow', step1Done)).toBe(false);

    // After finishing all 3 activities of island 1: island 2 + its step 1 unlock, step 2 & island 3 stay locked
    const island1Done: ActivityId[] = ['sound_safari', 'letter_basket', 'flashlight_finder'];
    expect(isIslandCompleted('phonics_bay', island1Done)).toBe(true);
    expect(isIslandUnlocked('number_meadow', island1Done)).toBe(true);
    expect(isActivityUnlocked('count_feed', island1Done)).toBe(true);
    expect(isActivityUnlocked('pattern_bridge', island1Done)).toBe(false);
    expect(isIslandUnlocked('wonder_woods', island1Done)).toBe(false);

    // After finishing island 2 completely: island 3 + its step 1 unlock
    const island2Done: ActivityId[] = [
      'sound_safari',
      'letter_basket',
      'flashlight_finder',
      'count_feed',
      'pattern_bridge',
      'bubble_pop',
    ];
    expect(isIslandUnlocked('wonder_woods', island2Done)).toBe(true);
    expect(isActivityUnlocked('feelings_mirror', island2Done)).toBe(true);
    expect(isActivityUnlocked('habitat_sort', island2Done)).toBe(false);
  });
});
