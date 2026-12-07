import { describe, it, expect, beforeEach } from 'vitest';
import {
  STORAGE_KEY,
  LocalStorageAdapter,
  createDefaultStore,
  setStage,
  updateProfileIdentity,
  recordSessionCompletion,
  updateSettings,
} from './StorageAdapter';

describe('LocalStorageAdapter (kinffun.v1)', () => {
  let adapter: LocalStorageAdapter;

  beforeEach(() => {
    localStorage.clear();
    adapter = new LocalStorageAdapter();
  });

  it('returns default store when storage is empty', () => {
    const store = adapter.load();
    expect(store.version).toBe(1);
    expect(store.profiles).toHaveLength(1);
    expect(store.profiles[0].name).toBe('Little Explorer');
    expect(store.profiles[0].stage).toBe('EY1');
    expect(store.settings.audioSource).toBe('auto');
    expect(store.settings.sfxEnabled).toBe(true);
    expect(store.settings.language).toBe('en');
  });

  it('recovers cleanly to default store when kinffun.v1 contains corrupted JSON or wrong version', () => {
    localStorage.setItem(STORAGE_KEY, '{broken json!!!');
    const recovered1 = adapter.load();
    expect(recovered1.version).toBe(1);
    expect(recovered1.profiles[0].name).toBe('Little Explorer');

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 99, profiles: [] }));
    const recovered2 = adapter.load();
    expect(recovered2.version).toBe(1);
    expect(recovered2.profiles).toHaveLength(1);
  });

  it('sanitizes partially corrupted settings, mismatched activeProfileId, and invalid numeric progress', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        activeProfileId: 'non_existent_id',
        profiles: [
          {
            id: 'profile_default',
            name: 'Little Explorer',
            stage: 'EY1',
            stickers: [],
            progress: {
              literacy: { area: 'literacy', sessionsCompleted: 'bad', starsEarned: null, lastPlayedAt: '2026-12-06' },
            },
            dailyLog: [{ date: '2026-12-06', sessions: 'oops', stars: 5 }],
          },
        ],
        settings: [],
      })
    );

    const loaded = adapter.load();
    expect(loaded.activeProfileId).toBe('profile_default');
    expect(loaded.settings).toEqual({
      audioSource: 'auto',
      sfxEnabled: true,
      language: 'en',
      freePlayUnlocked: false,
    });
    expect(loaded.profiles[0].progress.literacy.sessionsCompleted).toBe(0);
    expect(loaded.profiles[0].progress.literacy.starsEarned).toBe(0);
    expect(loaded.profiles[0].dailyLog[0].sessions).toBe(0);

    const updated = setStage(loaded, 'EY3');
    expect(updated.profiles[0].stage).toBe('EY3');
  });

  it('persists stage changes and reloads them from localStorage', () => {
    const initial = createDefaultStore();
    const updated = setStage(initial, 'EY2');
    adapter.save(updated);

    const reloaded = adapter.load();
    expect(reloaded.profiles[0].stage).toBe('EY2');
  });

  it('recordSessionCompletion increments sessionsCompleted, adds stars, tracks completedActivities, and deduplicates stickers', () => {
    const base = createDefaultStore();
    const after1 = recordSessionCompletion(
      base,
      'literacy',
      'sound_safari',
      'sticker_phonics_safari',
      5,
      '2026-12-06'
    );
    const after2 = recordSessionCompletion(
      after1,
      'literacy',
      'sound_safari',
      'sticker_phonics_safari',
      5,
      '2026-12-06'
    );

    const profile = after2.profiles[0];
    expect(profile.progress.literacy.sessionsCompleted).toBe(2);
    expect(profile.progress.literacy.starsEarned).toBe(10);
    expect(profile.stickers).toEqual(['sticker_phonics_safari']);
    expect(profile.completedActivities).toEqual(['sound_safari']);
    expect(profile.dailyLog).toEqual([{ date: '2026-12-06', sessions: 2, stars: 10 }]);
  });

  it('updates audio settings and reset clears saved progress', () => {
    let store = createDefaultStore();
    store = updateSettings(store, { audioSource: 'tts_only', sfxEnabled: false, language: 'id' });
    store = recordSessionCompletion(store, 'mathematics', 'count_feed', 'sticker_bunny', 5);
    adapter.save(store);

    expect(adapter.load().settings.audioSource).toBe('tts_only');
    expect(adapter.load().settings.sfxEnabled).toBe(false);
    expect(adapter.load().settings.language).toBe('id');

    const fresh = adapter.reset();
    expect(fresh.profiles[0].stickers).toEqual([]);
    expect(fresh.settings.audioSource).toBe('auto');
    expect(adapter.load().profiles[0].stickers).toEqual([]);
  });

  it('updates and sanitizes child name and avatarId and persists them across reloads', () => {
    let store = createDefaultStore();
    expect(store.profiles[0].avatarId).toBe('explorer_avatar');

    store = updateProfileIdentity(store, {
      name: '   Kino Bintang   ',
      avatarId: 'avatar_girl',
    });
    adapter.save(store);

    const reloaded = adapter.load();
    expect(reloaded.profiles[0].name).toBe('Kino Bintang');
    expect(reloaded.profiles[0].avatarId).toBe('avatar_girl');

    // Empty name falls back cleanly and invalid avatarId is sanitized on load
    const emptyName = updateProfileIdentity(reloaded, { name: '   ' });
    expect(emptyName.profiles[0].name).toBe('Little Explorer');

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...reloaded,
        profiles: [{ ...reloaded.profiles[0], avatarId: 'evil_xss_avatar' }],
      })
    );
    expect(adapter.load().profiles[0].avatarId).toBe('explorer_avatar');
  });

  it('isolates completedActivities per Cambridge stage (EY1/EY2/EY3) and migrates legacy profiles', () => {
    let store = createDefaultStore();
    store = recordSessionCompletion(store, 'literacy', 'sound_safari', 'sticker_phonics_safari', 5);
    store = recordSessionCompletion(store, 'literacy', 'letter_basket', 'sticker_letter_basket', 5);
    expect(store.profiles[0].completedActivities).toEqual(['sound_safari', 'letter_basket']);

    // Switching EY1 -> EY2 starts EY2 fresh with 0 completed activities
    store = setStage(store, 'EY2');
    expect(store.profiles[0].stage).toBe('EY2');
    expect(store.profiles[0].completedActivities).toEqual([]);

    // Completing EY2 activity stays isolated from EY1
    store = recordSessionCompletion(store, 'literacy', 'sound_safari', 'sticker_phonics_safari', 5);
    expect(store.profiles[0].completedActivities).toEqual(['sound_safari']);

    // Switching back EY2 -> EY1 restores EY1's full completion list
    store = setStage(store, 'EY1');
    expect(store.profiles[0].completedActivities).toEqual(['sound_safari', 'letter_basket']);
    adapter.save(store);
    expect(adapter.load().profiles[0].completedByStage).toEqual({
      EY1: ['sound_safari', 'letter_basket'],
      EY2: ['sound_safari'],
      EY3: [],
    });

    // Legacy profile without completedByStage migrates completions to its active stage only
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        activeProfileId: 'profile_default',
        profiles: [
          {
            id: 'profile_default',
            name: 'Legacy Kid',
            stage: 'EY2',
            stickers: ['sticker_phonics_safari'],
            completedActivities: ['sound_safari', 'invalid_id'],
            progress: {},
            dailyLog: [],
          },
        ],
        settings: { audioSource: 'auto', sfxEnabled: true, language: 'id', freePlayUnlocked: true },
      })
    );
    const migrated = adapter.load();
    expect(migrated.profiles[0].completedActivities).toEqual(['sound_safari']);
    expect(migrated.profiles[0].completedByStage).toEqual({
      EY1: [],
      EY2: ['sound_safari'],
      EY3: [],
    });
    expect(migrated.settings.freePlayUnlocked).toBe(true);
  });
});
