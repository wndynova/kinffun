import type { ActivityMeta, Language } from '../types/kinffun';
import { UI_COPY, localizeActivity } from '../i18n/translations';
import { AssetArtwork } from './AssetArtwork';
import { StarIcon } from './HudIcons';

interface RewardCelebrationProps {
  activity: ActivityMeta;
  starsEarned: number;
  language: Language;
  continueLabel?: string;
  onContinue: () => void;
}

export function RewardCelebration({
  activity: rawActivity,
  starsEarned,
  language,
  continueLabel,
  onContinue,
}: RewardCelebrationProps) {
  const copy = UI_COPY[language];
  const activity = localizeActivity(rawActivity, language);
  return (
    <div className="min-h-[100dvh] w-full sky-bg flex items-center justify-center p-5">
      <div className="gold-card rounded-[36px] p-7 max-w-md w-full text-center flex flex-col items-center gap-5 anim-pop border-[3px] border-[#F5B538]">
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: Math.min(5, starsEarned) }, (_, i) => (
            <StarIcon key={i} filled className="w-9 h-9" />
          ))}
        </div>

        <div className="w-28 h-28 rounded-3xl bg-[#FFF8EB] border-[3px] border-[#F5B538] p-2 shadow-inner overflow-hidden">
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
