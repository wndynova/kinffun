import type {
  ActivityId,
  AvatarId,
  CambridgeArea,
  ChildProfile,
  KinffunSettings,
  KinffunStore,
  Stage,
} from '../types/kinffun';

export const STORAGE_KEY = 'kinffun.v1';

export const AVATAR_IDS: AvatarId[] = [
  'explorer_avatar',
  'avatar_girl',
  'avatar_bunny',
  'avatar_cat',
  'avatar_owl',
  'avatar_chick',
];

export function isValidAvatarId(v: unknown): v is AvatarId {
  return typeof v === 'string' && (AVATAR_IDS as string[]).includes(v);
}

export function sanitizeChildName(raw: string): string {
  // Strip control chars, collapse whitespace, cap at 24 chars
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  return cleaned.length > 0 ? cleaned : 'Little Explorer';
}

export interface StorageAdapter {
  load(): KinffunStore;
  save(store: KinffunStore): void;
  reset(): KinffunStore;
}

export function createDefaultStore(): KinffunStore {
  const defaultProfile: ChildProfile = {
    id: 'profile_default',
    name: 'Little Explorer',
    avatarId: 'explorer_avatar',
    stage: 'EY1',
    stickers: [],
    completedActivities: [],
    progress: {},
    dailyLog: [],
  };

  return {
    version: 1,
    activeProfileId: defaultProfile.id,
    profiles: [defaultProfile],
    settings: {
      audioSource: 'auto',
      sfxEnabled: true,
      language: 'en',
    },
  };
}

function isValidAudioSource(v: unknown): v is KinffunSettings['audioSource'] {
  return v === 'auto' || v === 'voicestudio_only' || v === 'tts_only';
}

function isValidLanguage(v: unknown): v is KinffunSettings['language'] {
  return v === 'en' || v === 'id';
}

function toSafeCount(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
}

function isValidStore(raw: unknown): raw is KinffunStore {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const candidate = raw as Partial<KinffunStore>;
  if (candidate.version !== 1) return false;
  if (!Array.isArray(candidate.profiles) || candidate.profiles.length === 0) return false;
  if (typeof candidate.activeProfileId !== 'string') return false;
  return candidate.profiles.every(
    (p) =>
      p &&
      typeof p === 'object' &&
      !Array.isArray(p) &&
      typeof p.id === 'string' &&
      typeof p.name === 'string' &&
      (p.stage === 'EY1' || p.stage === 'EY2' || p.stage === 'EY3') &&
      Array.isArray(p.stickers)
  );
}

export class LocalStorageAdapter implements StorageAdapter {
  load(): KinffunStore {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultStore();
      const parsed: unknown = JSON.parse(raw);
      if (!isValidStore(parsed)) return createDefaultStore();

      const rawSettings =
        parsed.settings && typeof parsed.settings === 'object' && !Array.isArray(parsed.settings)
          ? (parsed.settings as Partial<KinffunSettings>)
          : {};

      const normalizedProfiles: ChildProfile[] = parsed.profiles.map((p) => {
        const sanitizedProgress: ChildProfile['progress'] = {};
        if (p.progress && typeof p.progress === 'object' && !Array.isArray(p.progress)) {
          for (const [k, val] of Object.entries(p.progress)) {
            if (val && typeof val === 'object' && !Array.isArray(val)) {
              const area = val.area;
              if (area === 'literacy' || area === 'mathematics' || area === 'world_psed') {
                sanitizedProgress[k] = {
                  area,
                  sessionsCompleted: toSafeCount(val.sessionsCompleted),
                  starsEarned: toSafeCount(val.starsEarned),
                  lastPlayedAt: typeof val.lastPlayedAt === 'string' ? val.lastPlayedAt : '',
                };
              }
            }
          }
        }

        const sanitizedDailyLog = Array.isArray(p.dailyLog)
          ? p.dailyLog
              .filter(
                (d) => d && typeof d === 'object' && typeof d.date === 'string'
              )
              .map((d) => ({
                date: d.date,
                sessions: toSafeCount(d.sessions),
                stars: toSafeCount(d.stars),
              }))
          : [];

        return {
          ...p,
          name: sanitizeChildName(p.name),
          avatarId: isValidAvatarId(p.avatarId) ? p.avatarId : 'explorer_avatar',
          stickers: p.stickers.filter((s): s is string => typeof s === 'string'),
          completedActivities: Array.isArray(p.completedActivities)
            ? p.completedActivities.filter((a): a is ActivityId => typeof a === 'string')
            : [],
          progress: sanitizedProgress,
          dailyLog: sanitizedDailyLog,
        };
      });

      const activeIdValid = normalizedProfiles.some((p) => p.id === parsed.activeProfileId);

      return {
        version: 1,
        activeProfileId: activeIdValid ? parsed.activeProfileId : normalizedProfiles[0].id,
        profiles: normalizedProfiles,
        settings: {
          audioSource: isValidAudioSource(rawSettings.audioSource)
            ? rawSettings.audioSource
            : 'auto',
          sfxEnabled: typeof rawSettings.sfxEnabled === 'boolean' ? rawSettings.sfxEnabled : true,
          language: isValidLanguage(rawSettings.language) ? rawSettings.language : 'en',
        },
      };
    } catch {
      return createDefaultStore();
    }
  }

  save(store: KinffunStore): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota or private-mode storage exceptions gracefully
    }
  }

  reset(): KinffunStore {
    const fresh = createDefaultStore();
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage exceptions gracefully
    }
    return fresh;
  }
}

export function getActiveProfile(store: KinffunStore): ChildProfile {
  return store.profiles.find((p) => p.id === store.activeProfileId) ?? store.profiles[0];
}

export function setStage(store: KinffunStore, stage: Stage): KinffunStore {
  return {
    ...store,
    profiles: store.profiles.map((p) =>
      p.id === store.activeProfileId ? { ...p, stage } : p
    ),
  };
}

export function updateProfileIdentity(
  store: KinffunStore,
  patch: { name?: string; avatarId?: AvatarId }
): KinffunStore {
  return {
    ...store,
    profiles: store.profiles.map((p) => {
      if (p.id !== store.activeProfileId) return p;
      return {
        ...p,
        name: patch.name !== undefined ? sanitizeChildName(patch.name) : p.name,
        avatarId:
          patch.avatarId !== undefined && isValidAvatarId(patch.avatarId)
            ? patch.avatarId
            : p.avatarId,
      };
    }),
  };
}

export function updateSettings(
  store: KinffunStore,
  patch: Partial<KinffunSettings>
): KinffunStore {
  return {
    ...store,
    settings: {
      ...store.settings,
      ...patch,
    },
  };
}

export function recordSessionCompletion(
  store: KinffunStore,
  area: CambridgeArea,
  activityId: ActivityId,
  stickerId: string,
  starsEarned: number,
  dateIso: string = new Date().toISOString().slice(0, 10)
): KinffunStore {
  return {
    ...store,
    profiles: store.profiles.map((profile) => {
      if (profile.id !== store.activeProfileId) return profile;

      const existingArea = profile.progress[area];
      const nextArea = {
        area,
        sessionsCompleted: (existingArea?.sessionsCompleted ?? 0) + 1,
        starsEarned: (existingArea?.starsEarned ?? 0) + starsEarned,
        lastPlayedAt: dateIso,
      };

      const nextStickers = profile.stickers.includes(stickerId)
        ? profile.stickers
        : [...profile.stickers, stickerId];

      const nextCompleted = profile.completedActivities.includes(activityId)
        ? profile.completedActivities
        : [...profile.completedActivities, activityId];

      const existingDay = profile.dailyLog.find((d) => d.date === dateIso);
      const nextDailyLog = existingDay
        ? profile.dailyLog.map((d) =>
            d.date === dateIso
              ? { ...d, sessions: d.sessions + 1, stars: d.stars + starsEarned }
              : d
          )
        : [...profile.dailyLog, { date: dateIso, sessions: 1, stars: starsEarned }].slice(-30);

      return {
        ...profile,
        stickers: nextStickers,
        completedActivities: nextCompleted,
        progress: {
          ...profile.progress,
          [area]: nextArea,
        },
        dailyLog: nextDailyLog,
      };
    }),
  };
}
