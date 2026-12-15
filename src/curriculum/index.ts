import type { ActivityId, ActivityRound, IslandId, Stage } from '../types/kinffun';
import { ACTIVITIES, ISLANDS } from './islands';
import { FLASHLIGHT_FINDER_BANK, LETTER_BASKET_BANK, SOUND_SAFARI_BANK } from './phonics';
import { BUBBLE_POP_BANK, COUNT_FEED_BANK, PATTERN_BRIDGE_BANK } from './math';
import { FEELINGS_MIRROR_BANK, HABITAT_SORT_BANK } from './world';

export { ISLANDS, ACTIVITIES };

export function isIslandCompleted(
  islandId: IslandId,
  completedActivities: ActivityId[]
): boolean {
  const island = ISLANDS.find((i) => i.id === islandId);
  if (!island) return false;
  return island.activities.every((a) => completedActivities.includes(a));
}

export function isIslandUnlocked(
  islandId: IslandId,
  completedActivities: ActivityId[],
  freePlayUnlocked = false
): boolean {
  const idx = ISLANDS.findIndex((i) => i.id === islandId);
  if (idx < 0) return false;
  if (freePlayUnlocked || idx === 0) return true;
  return ISLANDS.slice(0, idx).every((prev) =>
    prev.activities.every((a) => completedActivities.includes(a))
  );
}

export function isActivityUnlocked(
  activityId: ActivityId,
  completedActivities: ActivityId[],
  freePlayUnlocked = false
): boolean {
  const meta = ACTIVITIES[activityId];
  if (!meta) return false;
  if (freePlayUnlocked) return true;
  if (!isIslandUnlocked(meta.islandId, completedActivities, false)) return false;
  const island = ISLANDS.find((i) => i.id === meta.islandId);
  if (!island) return false;
  const idx = island.activities.indexOf(activityId);
  if (idx <= 0) return idx === 0;
  return island.activities.slice(0, idx).every((prev) => completedActivities.includes(prev));
}

export function getActivityBank(activityId: ActivityId, stage: Stage): ActivityRound[] {
  switch (activityId) {
    case 'sound_safari':
      return SOUND_SAFARI_BANK[stage];
    case 'letter_basket':
      return LETTER_BASKET_BANK[stage];
    case 'flashlight_finder':
      return FLASHLIGHT_FINDER_BANK[stage];
    case 'count_feed':
      return COUNT_FEED_BANK[stage];
    case 'pattern_bridge':
      return PATTERN_BRIDGE_BANK[stage];
    case 'bubble_pop':
      return BUBBLE_POP_BANK[stage];
    case 'feelings_mirror':
      return FEELINGS_MIRROR_BANK[stage];
    case 'habitat_sort':
      return HABITAT_SORT_BANK[stage];
  }
}

export function buildSessionRounds(
  activityId: ActivityId,
  stage: Stage,
  count = 5,
  rng: () => number = Math.random
): ActivityRound[] {
  const bank = [...getActivityBank(activityId, stage)];
  // Fisher-Yates shuffle
  for (let i = bank.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [bank[i], bank[j]] = [bank[j], bank[i]];
  }
  return bank.slice(0, Math.min(count, bank.length));
}
