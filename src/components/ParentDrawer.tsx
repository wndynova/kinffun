import { useEffect, useState } from 'react';
import type { AudioSourceMode, ChildProfile, KinffunSettings, Language, Stage } from '../types/kinffun';
import { ISLANDS } from '../curriculum';
import { UI_COPY, localizeIsland } from '../i18n/translations';
import { BackIcon, ChartIcon } from './HudIcons';

interface ParentDrawerProps {
  profile: ChildProfile;
  settings: KinffunSettings;
  onClose: () => void;
  onChangeStage: (stage: Stage) => void;
  onUpdateSettings: (patch: Partial<KinffunSettings>) => void;
  onResetProgress: () => void;
}

const STAGE_IDS: Stage[] = ['EY1', 'EY2', 'EY3'];
const AUDIO_MODE_IDS: AudioSourceMode[] = ['auto', 'voicestudio_only', 'tts_only'];
const LANGUAGES: Array<{ id: Language; label: string; sub: string }> = [
  { id: 'en', label: 'English', sub: 'Default · Cambridge' },
  { id: 'id', label: 'Bahasa Indonesia', sub: 'Panduan Indonesia' },
];

export function ParentDrawer({
  profile,
  settings,
  onClose,
  onChangeStage,
  onUpdateSettings,
  onResetProgress,
}: ParentDrawerProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const copy = UI_COPY[settings.language];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const totalSessions = Object.values(profile.progress).reduce(
    (sum, p) => sum + p.sessionsCompleted,
    0
  );
  const totalStars = Object.values(profile.progress).reduce(
    (sum, p) => sum + p.starsEarned,
    0
  );

  const dayCounts = new Array<number>(7).fill(0);
  for (const log of profile.dailyLog) {
    const dayIdx = new Date(`${log.date}T00:00:00`).getDay();
    if (!Number.isNaN(dayIdx)) dayCounts[dayIdx] += log.sessions;
  }
  const maxDay = Math.max(3, ...dayCounts);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={copy.parentTitle}
      data-testid="parent-drawer-backdrop"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full sky-bg overflow-y-auto p-5 flex flex-col gap-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Symmetrical Golden Header */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Parent Drawer"
            className="gold-btn w-11 h-11 rounded-full flex items-center justify-center"
          >
            <BackIcon className="w-5 h-5" />
          </button>
          <div className="gold-pill px-5 py-1.5 rounded-full text-sm font-extrabold">
            {copy.parentTitle}
          </div>
          <div className="gold-btn w-11 h-11 rounded-full flex items-center justify-center pointer-events-none">
            <ChartIcon className="w-5 h-5" />
          </div>
        </div>

        {/* App & Voice Language Switcher */}
        <section className="gold-card rounded-[24px] p-4 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#8D430C]">
            {copy.languageSection}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {LANGUAGES.map((lang) => {
              const active = settings.language === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => onUpdateSettings({ language: lang.id })}
                  className={`py-2.5 px-3 rounded-2xl border-2 text-center transition ${
                    active
                      ? 'bg-[#A94908] text-white border-[#7C3707] shadow'
                      : 'bg-white text-slate-700 border-[#E8D0A0] hover:bg-amber-50'
                  }`}
                >
                  <div className="text-sm font-extrabold">{lang.label}</div>
                  <div className={`text-[11px] font-semibold ${active ? 'text-amber-100' : 'text-slate-500'}`}>
                    {lang.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Cambridge Stage Selector */}
        <section className="gold-card rounded-[24px] p-4 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#8D430C]">
            {copy.stageSection}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {STAGE_IDS.map((st) => {
              const active = profile.stage === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => onChangeStage(st)}
                  className={`py-2.5 px-2 rounded-2xl border-2 text-center transition ${
                    active
                      ? 'bg-[#A94908] text-white border-[#7C3707] shadow'
                      : 'bg-white text-slate-700 border-[#E8D0A0] hover:bg-amber-50'
                  }`}
                >
                  <div className="text-sm font-extrabold">{st}</div>
                  <div className={`text-[11px] font-semibold ${active ? 'text-amber-100' : 'text-slate-500'}`}>
                    {copy.stageAges[st]}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Free Play / Unlock All Islands Control */}
        <section className="gold-card rounded-[24px] p-4 space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#8D430C]">
            {copy.freePlaySection}
          </div>
          <label className="flex items-start justify-between gap-3 p-3 rounded-xl bg-white border border-[#E8D0A0] cursor-pointer">
            <div className="space-y-0.5">
              <div className="text-xs sm:text-sm font-extrabold text-slate-800">
                {copy.freePlayToggle}
              </div>
              <div className="text-[11px] font-semibold text-slate-500 leading-snug">
                {copy.freePlayDesc}
              </div>
            </div>
            <input
              type="checkbox"
              data-testid="free-play-toggle"
              checked={Boolean(settings.freePlayUnlocked)}
              onChange={(e) => onUpdateSettings({ freePlayUnlocked: e.target.checked })}
              className="mt-0.5 w-5 h-5 shrink-0 accent-[#9E3E05]"
            />
          </label>
        </section>

        {/* Weekly Analytics Bar Chart Card */}
        <section className="gold-card rounded-[24px] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#141414]">{copy.weeklyPlay}</h2>
            <span className="px-3 py-1 rounded-full bg-[#F3B940] text-[#4A1F04] text-xs font-extrabold">
              {copy.homeTest}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-2xl font-extrabold text-[#141414]">{totalSessions}</span>{' '}
              <span className="text-xs font-bold text-slate-500">{copy.sessionsLabel}</span>
            </div>
            <div>
              <span className="text-2xl font-extrabold text-[#141414]">{totalStars}</span>{' '}
              <span className="text-xs font-bold text-amber-700">{copy.goldenStarsLabel}</span>
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 h-28 pt-2 px-1">
            {copy.weekDays.map((day, i) => {
              const heightPx = Math.max(18, Math.round((dayCounts[i] / maxDay) * 92));
              const isAlt = i % 2 === 1;
              return (
                <div key={day} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-6 rounded-full transition-all duration-300"
                    style={{
                      height: `${heightPx}px`,
                      background: isAlt
                        ? 'linear-gradient(180deg, #B55312, #8F3A05)'
                        : 'linear-gradient(180deg, #F5C043, #E6A622)',
                    }}
                  />
                  <span className="text-[10px] font-bold text-slate-500">{day}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Cambridge 3-Area Progress */}
        <section className="gold-card rounded-[24px] p-4 space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#8D430C]">
            {copy.cambridgeAreas}
          </div>
          {ISLANDS.map((rawIsland) => {
            const island = localizeIsland(rawIsland, settings.language);
            const areaProg = profile.progress[island.area];
            const sessions = areaProg?.sessionsCompleted ?? 0;
            const pct = Math.min(100, sessions * 25);
            return (
              <div key={island.id} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>{island.name} · {island.areaLabel}</span>
                  <span>{sessions} {copy.sessionsSuffix}</span>
                </div>
                <div className="h-2.5 bg-amber-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${Math.max(8, pct)}%`, background: island.accentColor }}
                  />
                </div>
              </div>
            );
          })}
        </section>

        {/* Audio & VoiceStudio Settings */}
        <section className="gold-card rounded-[24px] p-4 space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#8D430C]">
            {copy.audioSection}
          </div>
          <div className="space-y-1.5">
            {AUDIO_MODE_IDS.map((id) => (
              <label
                key={id}
                className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-[#E8D0A0] cursor-pointer text-xs font-bold text-slate-700"
              >
                <input
                  type="radio"
                  name="audioSource"
                  checked={settings.audioSource === id}
                  onChange={() => onUpdateSettings({ audioSource: id })}
                  className="accent-[#9E3E05]"
                />
                <span>{copy.audioModes[id]}</span>
              </label>
            ))}
          </div>

          <label className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#E8D0A0] cursor-pointer text-xs font-bold text-slate-700">
            <span>{copy.sfxToggle}</span>
            <input
              type="checkbox"
              checked={settings.sfxEnabled}
              onChange={(e) => onUpdateSettings({ sfxEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#9E3E05]"
            />
          </label>
        </section>

        {/* Reset Local Progress */}
        <div className="pt-1 pb-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full py-2.5 rounded-full border-2 border-rose-300 bg-rose-50 text-rose-700 text-xs font-extrabold"
            >
              {copy.resetBtn}
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="flex-1 py-2.5 rounded-full bg-rose-600 text-white text-xs font-extrabold"
              >
                {copy.confirmReset}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 py-2.5 rounded-full bg-slate-200 text-slate-700 text-xs font-extrabold"
              >
                {copy.cancel}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
