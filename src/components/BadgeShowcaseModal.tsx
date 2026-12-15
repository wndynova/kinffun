import { useEffect, useState } from 'react';
import type { ActivityId, ChildProfile, Language } from '../types/kinffun';
import { ACTIVITIES, ISLANDS } from '../curriculum';
import { UI_COPY, localizeActivity, localizeIsland } from '../i18n/translations';
import { AssetArtwork } from './AssetArtwork';
import { BookIcon, CheckIcon, LockIcon, StarIcon, TrophyIcon } from './HudIcons';

export type ShowcaseTab = 'stars' | 'stickers' | 'board';

interface BadgeShowcaseModalProps {
  initialTab: ShowcaseTab;
  profile: ChildProfile;
  language: Language;
  onClose: () => void;
  onTabChange?: () => void;
}

const BOARD_LETTERS: Array<{ letter: string; unlockedBy: ActivityId }> = [
  { letter: 'A', unlockedBy: 'sound_safari' },
  { letter: 'B', unlockedBy: 'sound_safari' },
  { letter: 'C', unlockedBy: 'sound_safari' },
  { letter: 'D', unlockedBy: 'sound_safari' },
  { letter: 'F', unlockedBy: 'letter_basket' },
  { letter: 'L', unlockedBy: 'letter_basket' },
  { letter: 'M', unlockedBy: 'letter_basket' },
  { letter: 'S', unlockedBy: 'letter_basket' },
  { letter: 'N', unlockedBy: 'flashlight_finder' },
  { letter: 'P', unlockedBy: 'flashlight_finder' },
  { letter: 'R', unlockedBy: 'flashlight_finder' },
  { letter: 'T', unlockedBy: 'flashlight_finder' },
];

const BOARD_NUMBERS: Array<{ num: number; unlockedBy: ActivityId }> = [
  { num: 1, unlockedBy: 'count_feed' },
  { num: 2, unlockedBy: 'count_feed' },
  { num: 3, unlockedBy: 'count_feed' },
  { num: 4, unlockedBy: 'count_feed' },
  { num: 5, unlockedBy: 'pattern_bridge' },
  { num: 6, unlockedBy: 'pattern_bridge' },
  { num: 7, unlockedBy: 'pattern_bridge' },
  { num: 8, unlockedBy: 'pattern_bridge' },
  { num: 9, unlockedBy: 'bubble_pop' },
  { num: 10, unlockedBy: 'bubble_pop' },
  { num: 11, unlockedBy: 'bubble_pop' },
  { num: 12, unlockedBy: 'bubble_pop' },
];

function collectAllCompleted(profile: ChildProfile): Set<ActivityId> {
  const done = new Set<ActivityId>(profile.completedActivities);
  if (profile.completedByStage) {
    for (const list of Object.values(profile.completedByStage)) {
      if (Array.isArray(list)) {
        for (const id of list) done.add(id);
      }
    }
  }
  return done;
}

export function BadgeShowcaseModal({
  initialTab,
  profile,
  language,
  onClose,
  onTabChange,
}: BadgeShowcaseModalProps) {
  const [tab, setTab] = useState<ShowcaseTab>(initialTab);
  const copy = UI_COPY[language];

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const allActivities = ISLANDS.flatMap((island) =>
    island.activities.map((id) => ACTIVITIES[id])
  );
  const totalStars = Object.values(profile.progress).reduce(
    (sum, item) => sum + item.starsEarned,
    0
  );
  const allCompleted = collectAllCompleted(profile);
  const litLettersCount = BOARD_LETTERS.filter((b) => allCompleted.has(b.unlockedBy)).length;
  const litNumbersCount = BOARD_NUMBERS.filter((b) => allCompleted.has(b.unlockedBy)).length;

  const headerTitle =
    tab === 'stars'
      ? copy.starsShowcaseTitle
      : tab === 'stickers'
        ? copy.stickersShowcaseTitle
        : copy.boardShowcaseTitle;

  const selectTab = (next: ShowcaseTab) => {
    if (next === tab) return;
    setTab(next);
    onTabChange?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={headerTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[86dvh] rounded-[34px] bg-[#FCF9EE] border-[3px] border-[#F5B538] shadow-2xl overflow-hidden flex flex-col anim-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warm Golden Header */}
        <div className="px-5 pt-5 pb-3.5 bg-gradient-to-b from-[#FFF3C4] to-[#FCF9EE] border-b border-amber-200/70">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full gold-pill flex items-center justify-center shrink-0">
                {tab === 'stars' ? (
                  <StarIcon filled className="w-5 h-5" />
                ) : tab === 'stickers' ? (
                  <TrophyIcon className="w-5 h-5" />
                ) : (
                  <BookIcon className="w-5 h-5 text-[#8D430C]" />
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#1E2430]">
                {headerTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeLabel}
              className="gold-btn min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#5A2606] font-extrabold text-base transition active:scale-95"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* 3-Tab Switcher: Stars · Stickers · ABC/123 Board */}
          <div className="mt-3.5 grid grid-cols-3 gap-1.5 p-1 rounded-full bg-amber-100/90 border border-amber-200">
            <button
              type="button"
              data-testid="showcase-tab-stars"
              aria-pressed={tab === 'stars'}
              onClick={() => selectTab('stars')}
              className={`min-h-[44px] px-2 rounded-full text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1 transition ${
                tab === 'stars'
                  ? 'gold-btn text-[#5A2606] shadow-sm'
                  : 'text-[#8D430C]/80 hover:text-[#5A2606]'
              }`}
            >
              <StarIcon filled className="w-4 h-4 shrink-0" />
              <span>{copy.starsTab}</span>
            </button>

            <button
              type="button"
              data-testid="showcase-tab-stickers"
              aria-pressed={tab === 'stickers'}
              onClick={() => selectTab('stickers')}
              className={`min-h-[44px] px-2 rounded-full text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1 transition ${
                tab === 'stickers'
                  ? 'gold-btn text-[#5A2606] shadow-sm'
                  : 'text-[#8D430C]/80 hover:text-[#5A2606]'
              }`}
            >
              <TrophyIcon className="w-4 h-4 shrink-0" />
              <span>{copy.stickersTab}</span>
            </button>

            <button
              type="button"
              data-testid="showcase-tab-board"
              aria-pressed={tab === 'board'}
              onClick={() => selectTab('board')}
              className={`min-h-[44px] px-2 rounded-full text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1 transition ${
                tab === 'board'
                  ? 'gold-btn text-[#5A2606] shadow-sm'
                  : 'text-[#8D430C]/80 hover:text-[#5A2606]'
              }`}
            >
              <BookIcon className="w-4 h-4 shrink-0" />
              <span>{copy.boardTab}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-3.5">
          {tab === 'stars' ? (
            <>
              <div className="rounded-[24px] bg-gradient-to-r from-[#FFE58F] to-[#FFD25A] p-4 flex items-center justify-between border-2 border-[#F5B538]">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wide text-[#8D430C]">
                    {profile.name} · Cambridge {profile.stage}
                  </div>
                  <div className="text-2xl font-extrabold text-[#5A2606] mt-0.5">
                    {totalStars} {copy.starsTab}
                  </div>
                  <div className="text-xs font-bold text-[#8D430C]">
                    {copy.activitiesDoneLabel(
                      profile.completedActivities.length,
                      allActivities.length
                    )}
                  </div>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-white/90 flex items-center justify-center shadow-sm">
                  <StarIcon filled className="w-9 h-9" />
                </div>
              </div>

              <div className="space-y-2.5">
                {ISLANDS.map((rawIsland) => {
                  const island = localizeIsland(rawIsland, language);
                  const stars = profile.progress[island.area]?.starsEarned ?? 0;
                  const doneInIsland = island.activities.filter((id) =>
                    profile.completedActivities.includes(id)
                  ).length;

                  return (
                    <div
                      key={island.id}
                      data-testid={`stars-row-${island.id}`}
                      className="rounded-[22px] bg-white p-3 border-2 border-amber-100 shadow-sm flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-[#FFF8EB] p-1 border border-amber-200 shrink-0 overflow-hidden">
                          <AssetArtwork
                            assetKey={island.pinAsset}
                            alt={island.name}
                            className="w-full h-full object-cover rounded-xl"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[#1E2430] truncate">
                            {island.name}
                          </div>
                          <div className="text-xs font-bold text-[#6E6256]">
                            {copy.activitiesDoneLabel(doneInIsland, island.activities.length)}
                          </div>
                        </div>
                      </div>

                      <div className="px-3 py-1.5 rounded-full bg-[#FFF4CC] border border-[#F5B538] flex items-center gap-1.5 shrink-0">
                        <StarIcon filled={stars > 0} className="w-4 h-4" />
                        <span className="text-sm font-extrabold text-[#8D430C]">{stars}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : tab === 'stickers' ? (
            <>
              <div className="text-center text-xs font-extrabold text-[#8D430C] bg-amber-100/80 py-2 px-3 rounded-full">
                {copy.stickersProgressLabel(profile.stickers.length, allActivities.length)}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {allActivities.map((rawAct) => {
                  const act = localizeActivity(rawAct, language);
                  const unlocked = profile.stickers.includes(act.stickerId);

                  return (
                    <div
                      key={act.id}
                      data-testid={`sticker-item-${act.id}`}
                      data-unlocked={unlocked ? 'true' : 'false'}
                      className={`relative rounded-[24px] p-3 text-center border-2 flex flex-col items-center gap-2 transition ${
                        unlocked
                          ? 'bg-white border-[#F5B538] shadow-sm'
                          : 'bg-slate-100/80 border-slate-200 opacity-80'
                      }`}
                    >
                      <span
                        className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center text-white ${
                          unlocked ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      >
                        {unlocked ? (
                          <CheckIcon className="w-3.5 h-3.5" />
                        ) : (
                          <LockIcon className="w-3 h-3" />
                        )}
                      </span>

                      <div
                        className={`w-16 h-16 rounded-2xl p-1.5 flex items-center justify-center overflow-hidden ${
                          unlocked ? 'bg-[#FFF8EB]' : 'bg-slate-200/70 grayscale'
                        }`}
                      >
                        <AssetArtwork
                          assetKey={act.iconAsset}
                          alt={act.stickerLabel}
                          className="w-full h-full object-contain rounded-xl"
                        />
                      </div>

                      <div className="leading-tight">
                        <div className="text-xs font-extrabold text-[#1E2430]">
                          {act.stickerLabel}
                        </div>
                        <div className="text-[11px] font-bold text-[#6E6256] mt-0.5">
                          {unlocked ? copy.doneBadge : copy.stickerLockedHint(act.title)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div data-testid="abc-123-board" className="space-y-4">
              <div className="text-center text-xs font-extrabold text-[#8D430C] bg-amber-100/80 py-2 px-3 rounded-full">
                {copy.boardProgressLabel(
                  litLettersCount,
                  BOARD_LETTERS.length,
                  litNumbersCount,
                  BOARD_NUMBERS.length
                )}
              </div>

              {/* ABC Visual Letter Board */}
              <div className="rounded-[24px] bg-white p-3.5 border-2 border-amber-200/80 shadow-sm space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wide text-[#B45309]">
                  {copy.lettersBoardTitle}
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {BOARD_LETTERS.map((item) => {
                    const lit = allCompleted.has(item.unlockedBy);
                    return (
                      <div
                        key={item.letter}
                        data-testid={`board-letter-${item.letter}`}
                        data-lit={lit ? 'true' : 'false'}
                        className={`h-11 rounded-xl flex items-center justify-center text-base font-extrabold border-2 transition ${
                          lit
                            ? 'bg-[#FFE58F] border-[#F5B538] text-[#5A2606] shadow-sm'
                            : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {item.letter}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 1–12 Visual Number Board */}
              <div className="rounded-[24px] bg-white p-3.5 border-2 border-emerald-200/80 shadow-sm space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wide text-[#15803D]">
                  {copy.numbersBoardTitle}
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {BOARD_NUMBERS.map((item) => {
                    const lit = allCompleted.has(item.unlockedBy);
                    return (
                      <div
                        key={item.num}
                        data-testid={`board-number-${item.num}`}
                        data-lit={lit ? 'true' : 'false'}
                        className={`h-11 rounded-xl flex items-center justify-center text-base font-extrabold border-2 transition ${
                          lit
                            ? 'bg-[#BBF7D0] border-[#4ADE80] text-[#14532D] shadow-sm'
                            : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {item.num}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
