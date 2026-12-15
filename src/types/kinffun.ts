export type Stage = 'EY1' | 'EY2' | 'EY3';

export type CambridgeArea = 'literacy' | 'mathematics' | 'world_psed';

export type IslandId = 'phonics_bay' | 'number_meadow' | 'wonder_woods';

export type ActivityId =
  | 'sound_safari'
  | 'letter_basket'
  | 'flashlight_finder'
  | 'count_feed'
  | 'pattern_bridge'
  | 'bubble_pop'
  | 'feelings_mirror'
  | 'habitat_sort';

export type EngineType =
  | 'tap_choice'
  | 'drag_sort'
  | 'count_drag'
  | 'pattern'
  | 'flashlight_find'
  | 'bubble_pop';

export type AudioSourceMode = 'auto' | 'voicestudio_only' | 'tts_only';

export type Language = 'en' | 'id';

export type AvatarId =
  | 'explorer_avatar'
  | 'avatar_girl'
  | 'avatar_bunny'
  | 'avatar_cat'
  | 'avatar_owl'
  | 'avatar_chick';

export type AssetKey =
  | 'island_map'
  | 'explorer_avatar'
  | 'avatar_girl'
  | 'avatar_bunny'
  | 'avatar_cat'
  | 'avatar_owl'
  | 'avatar_chick'
  | 'pin_phonics'
  | 'pin_math'
  | 'pin_wonder'
  | 'card_phonics'
  | 'card_math'
  | 'apple'
  | 'ball'
  | 'cat'
  | 'carrot'
  | 'dog'
  | 'fish'
  | 'sun'
  | 'star'
  | 'moon'
  | 'emo_happy'
  | 'emo_sad'
  | 'emo_angry'
  | 'emo_calm';

export interface AreaProgress {
  area: CambridgeArea;
  sessionsCompleted: number;
  starsEarned: number;
  lastPlayedAt: string;
}

export interface DailyActivityLog {
  date: string; // YYYY-MM-DD
  sessions: number;
  stars: number;
}

export interface ChildProfile {
  id: string;
  name: string;
  avatarId: AvatarId;
  stage: Stage;
  stickers: string[];
  completedActivities: ActivityId[];
  completedByStage?: Partial<Record<Stage, ActivityId[]>>;
  progress: Record<string, AreaProgress>;
  dailyLog: DailyActivityLog[];
}

export interface KinffunSettings {
  audioSource: AudioSourceMode;
  sfxEnabled: boolean;
  language: Language;
  freePlayUnlocked?: boolean;
}

export interface KinffunStore {
  version: 1;
  activeProfileId: string;
  profiles: ChildProfile[];
  settings: KinffunSettings;
}

export interface IslandMeta {
  id: IslandId;
  order: 1 | 2 | 3;
  name: string;
  area: CambridgeArea;
  areaLabel: string;
  pinAsset: AssetKey;
  cardAsset: AssetKey;
  accentColor: string;
  shadowColor: string;
  cardBg: string;
  mapPosition: { leftPct: number; topPct: number };
  pathFraction: number;
  introAudioKey: string;
  activities: ActivityId[];
}

export interface ActivityMeta {
  id: ActivityId;
  islandId: IslandId;
  area: CambridgeArea;
  engineType: EngineType;
  title: string;
  subtitle: string;
  stickerId: string;
  stickerLabel: string;
  iconAsset: AssetKey;
}

export interface ChoiceOption {
  id: string;
  label: string;
  assetKey: AssetKey;
  isCorrect: boolean;
}

export interface TapChoiceRound {
  kind: 'tap_choice';
  id: string;
  promptAudioKey: string;
  promptTitle: string;
  promptSubtitle: string;
  badgeText?: string;
  badgeAssetKey?: AssetKey;
  options: ChoiceOption[];
}

export interface DragZone {
  id: string;
  label: string;
  badgeText?: string;
  assetKey?: AssetKey;
}

export interface DragItem {
  id: string;
  label: string;
  assetKey: AssetKey;
  targetZoneId: string | null; // null = distractor
}

export interface DragSortRound {
  kind: 'drag_sort';
  id: string;
  promptAudioKey: string;
  promptTitle: string;
  promptSubtitle: string;
  zones: DragZone[];
  items: DragItem[];
}

export interface CountFeedRound {
  kind: 'count_drag';
  id: string;
  promptAudioKey: string;
  promptTitle: string;
  promptSubtitle: string;
  mascotAssetKey: AssetKey;
  itemAssetKey: AssetKey;
  itemLabel: string;
  prePlaced: number; // 0 for EY1/EY2; >0 for EY3 visual addition
  targetTotal: number;
  trayCount: number;
}

export interface PatternTile {
  id: string;
  label: string;
  assetKey?: AssetKey;
  numberText?: string;
  colorHex: string;
}

export interface PatternRound {
  kind: 'pattern';
  id: string;
  promptAudioKey: string;
  promptTitle: string;
  promptSubtitle: string;
  sequence: Array<PatternTile | null>; // null marks the missing gap
  options: Array<PatternTile & { isCorrect: boolean }>;
}

export interface FlashlightTarget {
  id: string;
  label: string;
  isTarget: boolean;
  xPct: number; // 14..86
  yPct: number; // 18..82
}

export interface FlashlightFindRound {
  kind: 'flashlight_find';
  id: string;
  promptAudioKey: string;
  promptTitle: string;
  promptSubtitle: string;
  targetDisplay: string;
  clueWord: string;
  clueAssetKey: AssetKey;
  targets: FlashlightTarget[];
}

export interface BubbleItem {
  id: string;
  label: string;
  isTarget: boolean;
  xPct: number;
  yPct: number;
  tintHex: string;
}

export interface BubblePopRound {
  kind: 'bubble_pop';
  id: string;
  promptAudioKey: string;
  promptTitle: string;
  promptSubtitle: string;
  targetPromptBadge: string; // e.g. '3' or '2 + 3'
  targetValue: string; // e.g. '3' or '5'
  bubbles: BubbleItem[];
}

export type ActivityRound =
  | TapChoiceRound
  | DragSortRound
  | CountFeedRound
  | PatternRound
  | FlashlightFindRound
  | BubblePopRound;
