import type { ReactElement } from 'react';
import type {
  ActivityId,
  ActivityRound,
  AvatarId,
  CountFeedRound,
  DragSortRound,
  Language,
  PatternRound,
  TapChoiceRound,
} from '../types/kinffun';
import type { AudioManager } from '../audio/AudioManager';
import { TapChoiceEngine } from './TapChoiceEngine';
import { DragSortEngine } from './DragSortEngine';
import { LetterBasketGame } from './LetterBasketGame';
import { CountDragEngine } from './CountDragEngine';
import { PatternEngine } from './PatternEngine';

export interface ActivityEngineProps {
  title: string;
  rounds: ActivityRound[];
  audio: AudioManager;
  language?: Language;
  avatarId?: AvatarId;
  onComplete: (starsEarned: number) => void;
  onBack: () => void;
}

export type ActivityRenderer = (props: ActivityEngineProps) => ReactElement;

/**
 * Swappable ActivityRegistry: map any ActivityId to any game engine component.
 * Changing a curriculum activity's game mechanic only requires swapping its entry here
 * (keeping the thin `{ title, rounds, audio, onComplete, onBack }` contract intact).
 */
export const ACTIVITY_REGISTRY: Record<ActivityId, ActivityRenderer> = {
  sound_safari: (props) => (
    <TapChoiceEngine {...props} theme="safari" rounds={props.rounds as TapChoiceRound[]} />
  ),
  letter_basket: (props) => (
    <LetterBasketGame {...props} rounds={props.rounds as DragSortRound[]} />
  ),
  count_feed: (props) => (
    <CountDragEngine {...props} rounds={props.rounds as CountFeedRound[]} />
  ),
  pattern_bridge: (props) => (
    <PatternEngine {...props} rounds={props.rounds as PatternRound[]} />
  ),
  feelings_mirror: (props) => (
    <TapChoiceEngine {...props} theme="story" rounds={props.rounds as TapChoiceRound[]} />
  ),
  habitat_sort: (props) => (
    <DragSortEngine {...props} rounds={props.rounds as DragSortRound[]} />
  ),
};
