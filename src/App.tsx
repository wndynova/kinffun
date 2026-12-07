import { useEffect, useMemo, useState } from 'react';
import type {
  ActivityId,
  ActivityRound,
  AvatarId,
  IslandId,
  KinffunSettings,
  KinffunStore,
  Stage,
} from './types/kinffun';
import {
  LocalStorageAdapter,
  getActiveProfile,
  recordSessionCompletion,
  setStage,
  updateProfileIdentity,
  updateSettings,
} from './storage/StorageAdapter';
import { AudioManager } from './audio/AudioManager';
import {
  ACTIVITIES,
  ISLANDS,
  buildSessionRounds,
  isActivityUnlocked,
  isIslandCompleted,
  isIslandUnlocked,
} from './curriculum';
import { UI_COPY, localizeActivity, localizeIsland, localizeRound } from './i18n/translations';
import { ACTIVITY_REGISTRY } from './engines/registry';
import { TapToPlayGate } from './components/TapToPlayGate';
import { IslandMap } from './components/IslandMap';
import { IslandPicker } from './components/IslandPicker';
import { RewardCelebration } from './components/RewardCelebration';
import { ParentDrawer } from './components/ParentDrawer';
import { BadgeShowcaseModal, type ShowcaseTab } from './components/BadgeShowcaseModal';

type ScreenState =
  | { view: 'gate' }
  | { view: 'map' }
  | { view: 'island'; islandId: IslandId }
  | { view: 'play'; activityId: ActivityId; rounds: ActivityRound[] }
  | { view: 'reward'; activityId: ActivityId; starsEarned: number };

export function App() {
  const storage = useMemo(() => new LocalStorageAdapter(), []);
  const audio = useMemo(() => new AudioManager(), []);

  const [store, setStore] = useState<KinffunStore>(() => storage.load());
  const [screen, setScreen] = useState<ScreenState>({ view: 'gate' });
  const [parentOpen, setParentOpen] = useState(false);
  const [showcaseTab, setShowcaseTab] = useState<ShowcaseTab | null>(null);

  const profile = getActiveProfile(store);
  const language = store.settings.language;
  const freePlayUnlocked = Boolean(store.settings.freePlayUnlocked);

  useEffect(() => {
    audio.setSettings(store.settings.audioSource, store.settings.sfxEnabled, language);
  }, [audio, store.settings.audioSource, store.settings.sfxEnabled, language]);

  const persistStore = (next: KinffunStore) => {
    setStore(next);
    storage.save(next);
  };

  const handleUnlockStart = () => {
    audio.unlock();
    audio.playSfx('pop');
    setScreen({ view: 'map' });
    void audio.play('hub.welcome');
  };

  const handleSelectIsland = (islandId: IslandId) => {
    const island = ISLANDS.find((i) => i.id === islandId);
    if (!island) return;
    if (!isIslandUnlocked(islandId, profile.completedActivities, freePlayUnlocked)) {
      audio.playSfx('wobble');
      return;
    }
    audio.playSfx('pop');
    setScreen({ view: 'island', islandId });
    void audio.play(island.introAudioKey);
  };

  const handleSelectActivity = (activityId: ActivityId) => {
    if (!isActivityUnlocked(activityId, profile.completedActivities, freePlayUnlocked)) {
      audio.playSfx('wobble');
      return;
    }
    const rounds = buildSessionRounds(activityId, profile.stage, 5);
    audio.playSfx('pop');
    setScreen({ view: 'play', activityId, rounds });
  };

  const handleActivityComplete = (activityId: ActivityId, starsEarned: number) => {
    const meta = ACTIVITIES[activityId];
    const next = recordSessionCompletion(
      store,
      meta.area,
      activityId,
      meta.stickerId,
      starsEarned
    );
    persistStore(next);
    audio.playSfx('celebrate');
    void audio.play('praise.celebrate');
    setScreen({ view: 'reward', activityId, starsEarned });
  };

  const handleChangeStage = (stage: Stage) => {
    persistStore(setStage(store, stage));
    audio.playSfx('pop');
  };

  const handleUpdateSettings = (patch: Partial<KinffunSettings>) => {
    persistStore(updateSettings(store, patch));
    audio.playSfx('pop');
  };

  const handleUpdateProfile = (patch: { name?: string; avatarId?: AvatarId }) => {
    persistStore(updateProfileIdentity(store, patch));
    if (patch.avatarId) {
      audio.playSfx('pop');
    }
  };

  const handleResetProgress = () => {
    const fresh = storage.reset();
    setStore(fresh);
    audio.playSfx('pop');
  };

  let content = null;

  if (screen.view === 'gate') {
    content = (
      <TapToPlayGate
        language={language}
        profileName={profile.name}
        avatarId={profile.avatarId}
        onChangeLanguage={(lang) => handleUpdateSettings({ language: lang })}
        onUpdateProfile={handleUpdateProfile}
        onStart={handleUnlockStart}
      />
    );
  } else if (screen.view === 'map') {
    content = (
      <IslandMap
        profile={profile}
        language={language}
        freePlayUnlocked={freePlayUnlocked}
        onSelectIsland={handleSelectIsland}
        onLockedTap={() => audio.playSfx('wobble')}
        onOpenShowcase={(tab) => {
          audio.playSfx('pop');
          setShowcaseTab(tab);
        }}
        onPlayWelcome={() => void audio.play('hub.welcome')}
        onEditProfile={() => {
          audio.stop();
          audio.playSfx('pop');
          setScreen({ view: 'gate' });
        }}
        onOpenParent={() => {
          audio.playSfx('pop');
          setParentOpen(true);
        }}
      />
    );
  } else if (screen.view === 'island') {
    const island = ISLANDS.find((i) => i.id === screen.islandId) ?? ISLANDS[0];
    content = (
      <IslandPicker
        island={island}
        profile={profile}
        language={language}
        freePlayUnlocked={freePlayUnlocked}
        onBack={() => {
          audio.stop();
          setScreen({ view: 'map' });
        }}
        onReplayIntro={() => void audio.play(island.introAudioKey)}
        onSelectActivity={handleSelectActivity}
        onLockedTap={() => audio.playSfx('wobble')}
      />
    );
  } else if (screen.view === 'play') {
    const meta = localizeActivity(ACTIVITIES[screen.activityId], language);
    const isPhonics = ACTIVITIES[screen.activityId].islandId === 'phonics_bay';
    const localizedRounds = screen.rounds.map((r) => localizeRound(r, language, isPhonics));
    const renderEngine = ACTIVITY_REGISTRY[screen.activityId];
    content = renderEngine({
      title: meta.title,
      rounds: localizedRounds,
      audio,
      language,
      avatarId: profile.avatarId,
      onComplete: (stars) => handleActivityComplete(screen.activityId, stars),
      onBack: () => {
        audio.stop();
        setScreen({ view: 'island', islandId: meta.islandId });
      },
    });
  } else if (screen.view === 'reward') {
    const meta = ACTIVITIES[screen.activityId];
    const rawIsland = ISLANDS.find((i) => i.id === meta.islandId) ?? ISLANDS[0];
    const localizedIsland = localizeIsland(rawIsland, language);
    const islandDone = isIslandCompleted(meta.islandId, profile.completedActivities);
    const allIslandsDone = ISLANDS.every((isl) =>
      isIslandCompleted(isl.id, profile.completedActivities)
    );
    const milestone = allIslandsDone ? 'stage' : islandDone ? 'island' : 'activity';
    content = (
      <RewardCelebration
        activity={meta}
        starsEarned={screen.starsEarned}
        language={language}
        milestone={milestone}
        islandName={localizedIsland.name}
        stage={profile.stage}
        childName={profile.name}
        continueLabel={islandDone ? UI_COPY[language].backToMap : UI_COPY[language].nextStep}
        onContinue={() => {
          audio.stop();
          setScreen(islandDone ? { view: 'map' } : { view: 'island', islandId: meta.islandId });
        }}
      />
    );
  }

  return (
    <>
      {content}
      {showcaseTab && (
        <BadgeShowcaseModal
          initialTab={showcaseTab}
          profile={profile}
          language={language}
          onClose={() => setShowcaseTab(null)}
          onTabChange={() => audio.playSfx('pop')}
        />
      )}
      {parentOpen && (
        <ParentDrawer
          profile={profile}
          settings={store.settings}
          onClose={() => setParentOpen(false)}
          onChangeStage={handleChangeStage}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
        />
      )}
    </>
  );
}
