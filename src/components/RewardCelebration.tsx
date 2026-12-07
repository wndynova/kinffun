import type { ActivityMeta, Language, Stage } from '../types/kinffun';
import { UI_COPY, localizeActivity } from '../i18n/translations';
import { AssetArtwork } from './AssetArtwork';
import { StarIcon, TrophyIcon } from './HudIcons';

export type RewardMilestone = 'activity' | 'island' | 'stage';

interface RewardCelebrationProps {
  activity: ActivityMeta;
  starsEarned: number;
  language: Language;
  milestone?: RewardMilestone;
  islandName?: string;
  stage?: Stage;
  childName?: string;
  continueLabel?: string;
  onContinue: () => void;
}

const CONFETTI_PIECES = [
  { left: '6%', color: '#FF6792', w: 10, h: 16, delay: '0s', dur: '2.6s', round: false },
  { left: '12%', color: '#FFD84D', w: 12, h: 12, delay: '0.35s', dur: '2.9s', round: true },
  { left: '19%', color: '#52AEFF', w: 10, h: 18, delay: '0.15s', dur: '2.5s', round: false },
  { left: '26%', color: '#6FD64E', w: 11, h: 11, delay: '0.7s', dur: '3.0s', round: true },
  { left: '33%', color: '#A670FF', w: 9, h: 16, delay: '0.25s', dur: '2.7s', round: false },
  { left: '41%', color: '#FF9B42', w: 12, h: 12, delay: '0.55s', dur: '2.8s', round: true },
  { left: '48%', color: '#FF6792', w: 10, h: 17, delay: '0.1s', dur: '2.4s', round: false },
  { left: '55%', color: '#6FD64E', w: 11, h: 15, delay: '0.45s', dur: '2.9s', round: false },
  { left: '62%', color: '#FFD84D', w: 12, h: 12, delay: '0.2s', dur: '2.6s', round: true },
  { left: '69%', color: '#52AEFF', w: 10, h: 16, delay: '0.6s', dur: '3.1s', round: false },
  { left: '76%', color: '#A670FF', w: 11, h: 11, delay: '0.3s', dur: '2.7s', round: true },
  { left: '83%', color: '#FF9B42', w: 10, h: 18, delay: '0.5s', dur: '2.5s', round: false },
  { left: '90%', color: '#FF6792', w: 12, h: 12, delay: '0.05s', dur: '2.8s', round: true },
  { left: '95%', color: '#6FD64E', w: 9, h: 15, delay: '0.4s', dur: '2.6s', round: false },
] as const;

export function RewardCelebration({
  activity: rawActivity,
  starsEarned,
  language,
  milestone = 'activity',
  islandName,
  stage = 'EY1',
  childName = 'Little Explorer',
  continueLabel,
  onContinue,
}: RewardCelebrationProps) {
  const copy = UI_COPY[language];
  const activity = localizeActivity(rawActivity, language);
  const isGrand = milestone === 'stage';
  const isIsland = milestone === 'island';

  return (
    <div
      data-testid="reward-celebration"
      data-milestone={milestone}
      className="relative min-h-[100dvh] w-full sky-bg overflow-hidden flex items-center justify-center p-5"
    >
      {/* Pure CSS Falling Confetti Overlay (respects prefers-reduced-motion) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-10">
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={idx}
            className="anim-confetti absolute top-0 block shadow-sm"
            style={{
              left: piece.left,
              width: `${piece.w}px`,
              height: `${piece.h}px`,
              backgroundColor: piece.color,
              borderRadius: piece.round ? '9999px' : '4px',
              ['--delay' as string]: piece.delay,
              ['--dur' as string]: piece.dur,
            }}
          />
        ))}
      </div>

      <div className="relative z-20 gold-card rounded-[36px] p-7 max-w-md w-full text-center flex flex-col items-center gap-5 anim-pop border-[3px] border-[#F5B538]">
        {/* Milestone Banner when completing an entire island or full Cambridge stage */}
        {(isGrand || isIsland) && (
          <div
            data-testid="reward-milestone-banner"
            className={`w-full rounded-[24px] px-4 py-3 flex items-center justify-center gap-2.5 text-white shadow-md ${
              isGrand
                ? 'bg-gradient-to-r from-[#FF8A00] via-[#F59E0B] to-[#EC4899]'
                : 'bg-gradient-to-r from-[#22C55E] to-[#16A34A]'
            }`}
          >
            <TrophyIcon className="w-6 h-6 shrink-0 text-amber-900" />
            <div className="text-left leading-tight">
              <div className="text-sm sm:text-base font-extrabold">
                {isGrand ? copy.stageCompleteBadge(stage) : copy.islandCompleteBadge}
              </div>
              <div className="text-[11px] sm:text-xs font-bold text-white/95">
                {isGrand
                  ? copy.stageCompleteNote(childName, stage)
                  : copy.islandCompleteNote(islandName ?? activity.title)}
              </div>
            </div>
          </div>
        )}

        {/* Animated Staggered Golden Stars */}
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: Math.min(5, starsEarned) }, (_, i) => (
            <div
              key={i}
              className="anim-pop"
              style={{ animationDelay: `${i * 85}ms`, animationFillMode: 'both' }}
            >
              <StarIcon filled className="w-9 h-9" />
            </div>
          ))}
        </div>

        <div className="w-28 h-28 rounded-3xl bg-[#FFF8EB] border-[3px] border-[#F5B538] p-2 shadow-inner overflow-hidden anim-bubble">
          <AssetArtwork
            assetKey={activity.iconAsset}
            alt={activity.stickerLabel}
            className="w-full h-full object-contain rounded-2xl"
          />
        </div>

        <div className="space-y-1">
          <div className="inline-block px-3.5 py-1 rounded-full bg-amber-100 text-[#8D430C] text-xs font-extrabold uppercase">
            {copy.stickerUnlocked}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#141414]">
            {activity.stickerLabel}
          </h1>
          <p className="text-sm font-semibold text-slate-600">
            {copy.rewardSummary(activity.title, starsEarned)}
          </p>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="gold-btn w-full min-h-[60px] rounded-full text-lg font-extrabold"
        >
          {continueLabel ?? copy.backToMap}
        </button>
      </div>
    </div>
  );
}
