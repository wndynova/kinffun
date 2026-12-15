import { useEffect, useRef, useState } from 'react';
import type { ActivityId, ChildProfile, IslandId, IslandMeta, Language } from '../types/kinffun';
import { ACTIVITIES, isActivityUnlocked } from '../curriculum';
import { UI_COPY, localizeActivity, localizeIsland } from '../i18n/translations';
import { AssetArtwork } from './AssetArtwork';
import { BackIcon, CheckIcon, LockIcon, SpeakerIcon, StarIcon } from './HudIcons';

interface IslandPickerProps {
  island: IslandMeta;
  profile: ChildProfile;
  language: Language;
  freePlayUnlocked?: boolean;
  onBack: () => void;
  onReplayIntro: () => void;
  onSelectActivity: (activityId: ActivityId) => void;
  onLockedTap?: () => void;
}

interface IslandHeroTheme {
  gradient: string;
  shadow: string;
  badgeBg: string;
  badgeText: string;
  dotColor: string;
}

const ISLAND_HERO_THEMES: Record<IslandId, IslandHeroTheme> = {
  phonics_bay: {
    gradient: 'linear-gradient(135deg, #FF8E53 0%, #FF6B8B 100%)',
    shadow: '0 14px 28px rgba(235, 92, 80, 0.28)',
    badgeBg: '#FFF4E6',
    badgeText: '#C2410C',
    dotColor: '#FF7A45',
  },
  number_meadow: {
    gradient: 'linear-gradient(135deg, #34D399 0%, #16A34A 100%)',
    shadow: '0 14px 28px rgba(22, 163, 74, 0.26)',
    badgeBg: '#ECFDF5',
    badgeText: '#15803D',
    dotColor: '#22C55E',
  },
  wonder_woods: {
    gradient: 'linear-gradient(135deg, #9B7BFF 0%, #6D4AFF 100%)',
    shadow: '0 14px 28px rgba(109, 74, 255, 0.28)',
    badgeBg: '#F3E8FF',
    badgeText: '#6D28D9',
    dotColor: '#8B5CF6',
  },
};

interface ActivityCardTheme {
  id: string;
  bannerBg: string;
  ctaClass: string;
  ringColor: string;
  pillText: string;
  tiltClass: string;
}

const ACTIVITY_CARD_THEMES: Record<ActivityId, ActivityCardTheme> = {
  sound_safari: {
    id: 'safari-coral',
    bannerBg: 'linear-gradient(135deg, #FF7EA5 0%, #FF9E6D 100%)',
    ctaClass: 'candy-pink',
    ringColor: '#FF85A6',
    pillText: '#BE123C',
    tiltClass: '-rotate-3 group-hover:rotate-3',
  },
  letter_basket: {
    id: 'picnic-sky',
    bannerBg: 'linear-gradient(135deg, #56CCF2 0%, #7DE393 100%)',
    ctaClass: 'candy-amber',
    ringColor: '#F5B538',
    pillText: '#B45309',
    tiltClass: 'rotate-3 group-hover:-rotate-3',
  },
  flashlight_finder: {
    id: 'midnight-torch',
    bannerBg: 'linear-gradient(135deg, #312E81 0%, #6D28D9 100%)',
    ctaClass: 'candy-purple',
    ringColor: '#A78BFA',
    pillText: '#5B21B6',
    tiltClass: '-rotate-3 group-hover:rotate-3',
  },
  count_feed: {
    id: 'meadow-bunny',
    bannerBg: 'linear-gradient(135deg, #74E06B 0%, #34B764 100%)',
    ctaClass: 'candy-green',
    ringColor: '#4ADE80',
    pillText: '#15803D',
    tiltClass: '-rotate-3 group-hover:rotate-3',
  },
  pattern_bridge: {
    id: 'river-bridge',
    bannerBg: 'linear-gradient(135deg, #4FACFE 0%, #38BDF8 100%)',
    ctaClass: 'candy-blue',
    ringColor: '#38BDF8',
    pillText: '#0369A1',
    tiltClass: 'rotate-3 group-hover:-rotate-3',
  },
  bubble_pop: {
    id: 'soap-bubbles',
    bannerBg: 'linear-gradient(135deg, #38BDF8 0%, #F472B6 100%)',
    ctaClass: 'candy-pink',
    ringColor: '#F472B6',
    pillText: '#BE185D',
    tiltClass: '-rotate-3 group-hover:rotate-3',
  },
  feelings_mirror: {
    id: 'story-twilight',
    bannerBg: 'linear-gradient(135deg, #A78BFA 0%, #F472B6 100%)',
    ctaClass: 'candy-purple',
    ringColor: '#A78BFA',
    pillText: '#6D28D9',
    tiltClass: '-rotate-3 group-hover:rotate-3',
  },
  habitat_sort: {
    id: 'world-habitat',
    bannerBg: 'linear-gradient(135deg, #38BDF8 0%, #4ADE80 100%)',
    ctaClass: 'candy-green',
    ringColor: '#34D399',
    pillText: '#047857',
    tiltClass: 'rotate-3 group-hover:-rotate-3',
  },
};

function CardHeaderScene({ activityId }: { activityId: ActivityId }) {
  switch (activityId) {
    case 'sound_safari':
      return (
        <svg aria-hidden="true" viewBox="0 0 260 96" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
          <circle cx="46" cy="36" r="24" fill="#FFFFFF" opacity="0.16" className="anim-ripple" />
          <circle cx="218" cy="28" r="14" fill="#FFF7D1" opacity="0.28" className="anim-bubble" />
          <path d="M 192 50 Q 204 34 216 50" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
          <path d="M 184 58 Q 204 34 224 58" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
          <path d="M 0 74 Q 70 50 140 72 T 260 66 L 260 96 L 0 96 Z" fill="#FCF9EE" />
        </svg>
      );
    case 'letter_basket':
      return (
        <svg aria-hidden="true" viewBox="0 0 260 96" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
          <g className="anim-cloud" fill="#FFFFFF" opacity="0.82">
            <ellipse cx="48" cy="30" rx="22" ry="9" />
            <circle cx="40" cy="24" r="10" />
            <circle cx="54" cy="24" r="11" />
          </g>
          <g className="anim-cloud" style={{ animationDelay: '1.8s' }} fill="#FFFFFF" opacity="0.72">
            <ellipse cx="212" cy="36" rx="20" ry="8" />
            <circle cx="204" cy="30" r="9" />
            <circle cx="218" cy="30" r="10" />
          </g>
          <path d="M 0 74 Q 130 48 260 74 L 260 96 L 0 96 Z" fill="#FCF9EE" />
        </svg>
      );
    case 'flashlight_finder':
      return (
        <svg aria-hidden="true" viewBox="0 0 260 96" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
          <circle cx="195" cy="36" r="28" fill="#FEF08A" opacity="0.28" className="anim-ripple" />
          <circle cx="195" cy="36" r="14" fill="#FEF08A" opacity="0.55" />
          <circle cx="44" cy="24" r="3" fill="#FFFFFF" className="anim-twinkle" />
          <circle cx="76" cy="40" r="2.5" fill="#FEF08A" className="anim-twinkle" style={{ animationDelay: '0.5s' }} />
          <circle cx="128" cy="20" r="3" fill="#FFFFFF" className="anim-twinkle" style={{ animationDelay: '0.9s' }} />
          <path d="M 0 74 Q 130 50 260 74 L 260 96 L 0 96 Z" fill="#FCF9EE" />
        </svg>
      );
    case 'bubble_pop':
      return (
        <svg aria-hidden="true" viewBox="0 0 260 96" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
          <circle cx="48" cy="34" r="13" fill="#FFFFFF" opacity="0.35" stroke="#FFFFFF" strokeWidth="2" className="anim-bubble" />
          <circle cx="204" cy="30" r="15" fill="#FFFFFF" opacity="0.32" stroke="#FFFFFF" strokeWidth="2" className="anim-bubble" style={{ animationDelay: '0.6s' }} />
          <circle cx="172" cy="48" r="9" fill="#FFFFFF" opacity="0.4" className="anim-bubble" style={{ animationDelay: '1.1s' }} />
          <path d="M 0 74 Q 130 50 260 74 L 260 96 L 0 96 Z" fill="#FCF9EE" />
        </svg>
      );
    case 'count_feed':
      return (
        <svg aria-hidden="true" viewBox="0 0 260 96" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
          <circle cx="220" cy="24" r="14" fill="#FEF08A" opacity="0.7" />
          <circle cx="44" cy="32" r="7" fill="#FFFFFF" opacity="0.3" className="anim-bubble" />
          <circle cx="66" cy="22" r="4" fill="#FFFFFF" opacity="0.35" className="anim-twinkle" />
          <path d="M 0 68 Q 80 42 165 66 T 260 58 L 260 96 L 0 96 Z" fill="#A7F3D0" opacity="0.45" />
          <path d="M 0 76 Q 130 52 260 76 L 260 96 L 0 96 Z" fill="#FCF9EE" />
        </svg>
      );
    case 'pattern_bridge':
      return (
        <svg aria-hidden="true" viewBox="0 0 260 96" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
          <g className="anim-wave" fill="none" stroke="#E0F7FF" strokeWidth="3.5" strokeLinecap="round" opacity="0.55">
            <path d="M -10 38 Q 25 28 60 38 T 130 38 T 200 38 T 270 38" />
            <path d="M 0 56 Q 35 46 70 56 T 140 56 T 210 56 T 280 56" />
          </g>
          <circle cx="42" cy="22" r="4" fill="#FEF08A" className="anim-twinkle" />
          <circle cx="218" cy="24" r="4.5" fill="#FEF08A" className="anim-twinkle" style={{ animationDelay: '0.6s' }} />
          <path d="M 0 74 Q 130 50 260 74 L 260 96 L 0 96 Z" fill="#FCF9EE" />
        </svg>
      );
    case 'feelings_mirror':
      return (
        <svg aria-hidden="true" viewBox="0 0 260 96" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
          <circle cx="38" cy="26" r="3.5" fill="#FEF08A" className="anim-twinkle" />
          <circle cx="222" cy="24" r="4" fill="#FEF08A" className="anim-twinkle" style={{ animationDelay: '0.5s' }} />
          <circle cx="192" cy="40" r="2.8" fill="#FFFFFF" className="anim-twinkle" style={{ animationDelay: '1.0s' }} />
          <path
            d="M 54 44 C 54 39, 46 39, 46 44 C 46 49, 54 53, 54 56 C 54 53, 62 49, 62 44 C 62 39, 54 39, 54 44 Z"
            fill="#FFE4E6"
            opacity="0.7"
            className="anim-bubble"
          />
          <path d="M 0 74 Q 130 50 260 74 L 260 96 L 0 96 Z" fill="#FCF9EE" />
        </svg>
      );
    case 'habitat_sort':
    default:
      return (
        <svg aria-hidden="true" viewBox="0 0 260 96" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
          <circle cx="44" cy="26" r="13" fill="#FEF08A" opacity="0.8" />
          <g className="anim-wave" fill="none" stroke="#E0F7FF" strokeWidth="3" strokeLinecap="round" opacity="0.5">
            <path d="M 140 44 Q 170 36 200 44 T 260 44" />
          </g>
          <path d="M 0 68 Q 70 48 135 68 T 260 64 L 260 96 L 0 96 Z" fill="#BBF7D0" opacity="0.55" />
          <path d="M 0 74 Q 130 50 260 74 L 260 96 L 0 96 Z" fill="#FCF9EE" />
        </svg>
      );
  }
}

export function IslandPicker({
  island: rawIsland,
  profile,
  language,
  freePlayUnlocked = false,
  onBack,
  onReplayIntro,
  onSelectActivity,
  onLockedTap,
}: IslandPickerProps) {
  const copy = UI_COPY[language];
  const island = localizeIsland(rawIsland, language);
  const heroTheme = ISLAND_HERO_THEMES[island.id];
  const [wobbleId, setWobbleId] = useState<ActivityId | null>(null);
  const wobbleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (wobbleTimerRef.current !== null) {
        window.clearTimeout(wobbleTimerRef.current);
      }
    };
  }, []);

  const handleCardClick = (activityId: ActivityId, unlocked: boolean) => {
    if (unlocked) {
      onSelectActivity(activityId);
      return;
    }
    setWobbleId(activityId);
    onLockedTap?.();
    if (wobbleTimerRef.current !== null) {
      window.clearTimeout(wobbleTimerRef.current);
    }
    wobbleTimerRef.current = window.setTimeout(() => setWobbleId(null), 500);
  };

  const completedInIsland = island.activities.filter((id) =>
    profile.completedActivities.includes(id)
  ).length;
  const starsInIsland = profile.progress[island.area]?.starsEarned ?? 0;

  return (
    <div className="min-h-[100dvh] w-full screen3-bg relative overflow-hidden flex flex-col px-4 py-4 sm:py-6">
      {/* Drifting Storybook Clouds */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 130"
        preserveAspectRatio="none"
        className="pointer-events-none fixed top-0 inset-x-0 w-full h-28 z-0 opacity-65"
      >
        <g className="anim-cloud" fill="#FFFFFF">
          <ellipse cx="90" cy="48" rx="44" ry="16" />
          <circle cx="76" cy="36" r="18" />
          <circle cx="104" cy="34" r="20" />
        </g>
        <g className="anim-cloud" style={{ animationDelay: '2.4s' }} fill="#FFFFFF">
          <ellipse cx="510" cy="56" rx="48" ry="16" />
          <circle cx="496" cy="44" r="18" />
          <circle cx="524" cy="42" r="20" />
        </g>
      </svg>

      {/* Soft Golden Meadow & Sage Bushes Footer (Screen 3 Harmony) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 180"
        preserveAspectRatio="none"
        className="pointer-events-none fixed bottom-0 inset-x-0 w-full h-36 sm:h-44 z-0"
      >
        <path d="M 0 70 Q 160 30 330 66 T 600 48 L 600 180 L 0 180 Z" fill="#E8C958" opacity="0.6" />
        <path d="M 0 104 Q 200 70 400 104 T 600 88 L 600 180 L 0 180 Z" fill="#E2A938" />
        <ellipse cx="120" cy="122" rx="34" ry="18" fill="#A8C840" />
        <ellipse cx="148" cy="128" rx="22" ry="14" fill="#7FA82E" />
        <ellipse cx="486" cy="116" rx="38" ry="20" fill="#A8C840" />
        <ellipse cx="534" cy="126" rx="26" ry="16" fill="#7FA82E" />
      </svg>

      <div
        className={`relative z-10 w-full mx-auto flex-1 flex flex-col gap-5 ${
          island.activities.length >= 3 ? 'max-w-4xl' : 'max-w-2xl'
        }`}
      >
        {/* Clean Floating White Pill Top HUD */}
        <header className="flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Map"
            className="screen3-pill min-w-[56px] min-h-[56px] rounded-full flex items-center justify-center text-[#4A3AFF] transition active:scale-95"
          >
            <BackIcon className="w-6 h-6" />
          </button>

          <div className="screen3-pill h-12 px-4 rounded-full flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="w-3 h-3 rounded-full shrink-0"
              style={{ background: heroTheme.dotColor }}
            />
            <span className="text-sm sm:text-base font-extrabold text-[#1E2430] truncate">
              {island.name}
            </span>
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold shrink-0"
              style={{ background: heroTheme.badgeBg, color: heroTheme.badgeText }}
            >
              {profile.stage}
            </span>
          </div>

          <button
            type="button"
            onClick={onReplayIntro}
            aria-label="Play Island Voice"
            className="screen3-pill min-w-[56px] min-h-[56px] rounded-full flex items-center justify-center text-[#F1485B] transition active:scale-95"
          >
            <SpeakerIcon className="w-6 h-6" />
          </button>
        </header>

        {/* Playful Floating Storybook Island Hero Banner */}
        <section
          className="relative rounded-[32px] p-5 sm:p-6 overflow-hidden flex items-center justify-between gap-4"
          style={{ background: heroTheme.gradient, boxShadow: heroTheme.shadow }}
        >
          {/* Decorative Soft Bubbles & Wave Overlay */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 140"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <circle cx="370" cy="24" r="36" fill="#FFFFFF" opacity="0.14" />
            <circle cx="290" cy="118" r="28" fill="#FFFFFF" opacity="0.12" />
            <circle cx="52" cy="126" r="24" fill="#FFFFFF" opacity="0.1" />
          </svg>

          <div className="relative z-10 flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/92 text-xs font-extrabold shadow-sm" style={{ color: heroTheme.badgeText }}>
              <span>Cambridge {profile.stage}</span>
              <span aria-hidden="true">·</span>
              <span>{completedInIsland}/{island.activities.length}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2.5 leading-tight drop-shadow-sm">
              {island.name}
            </h1>
            <p className="text-xs sm:text-sm font-bold text-white/90 mt-1">
              {island.areaLabel}
            </p>

            {starsInIsland > 0 && (
              <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full bg-black/15 text-white text-xs font-extrabold">
                <StarIcon filled className="w-4 h-4" />
                <span>{starsInIsland}</span>
              </div>
            )}
          </div>

          {/* Floating Bobbing 3D Island Emblem Medallion */}
          <div className="relative z-10 shrink-0 anim-bubble">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-[28px] bg-white/95 p-2 shadow-[0_12px_24px_rgba(30,20,60,0.22)] rotate-3">
              <AssetArtwork
                assetKey={island.pinAsset}
                alt={island.name}
                className="w-full h-full object-cover rounded-[20px]"
              />
            </div>
          </div>
        </section>

        {/* Playful Toy-Box Activity Cards (Non-Rigid, Expressive, Per-Game Theme) */}
        <div
          className={`grid gap-5 my-auto pb-4 ${
            island.activities.length >= 3
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {island.activities.map((activityId, idx) => {
            const act = localizeActivity(ACTIVITIES[activityId], language);
            const cardTheme = ACTIVITY_CARD_THEMES[activityId];
            const isDone = profile.completedActivities.includes(activityId);
            const unlocked = isActivityUnlocked(
              activityId,
              profile.completedActivities,
              freePlayUnlocked
            );
            const isWobbling = wobbleId === activityId;
            const stepNumber = idx + 1;

            return (
              <button
                key={act.id}
                type="button"
                data-testid={`activity-card-${act.id}`}
                data-card-theme={cardTheme.id}
                data-locked={unlocked ? 'false' : 'true'}
                aria-disabled={!unlocked}
                onClick={() => handleCardClick(act.id, unlocked)}
                className={`group relative rounded-[32px] bg-[#FCF9EE] text-left overflow-hidden flex flex-col justify-between transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                  unlocked
                    ? 'hover:-translate-y-1.5 active:translate-y-0.5 active:scale-[0.98] cursor-pointer'
                    : 'opacity-85 cursor-not-allowed'
                } ${isWobbling ? 'anim-wobble' : ''}`}
                style={{
                  boxShadow:
                    '0 18px 36px rgba(170, 125, 20, 0.2), 0 4px 10px rgba(170, 125, 20, 0.1)',
                }}
              >
                {/* Colorful Curved Scenic Mini-Diorama Header */}
                <div
                  className={`relative h-24 w-full overflow-hidden ${!unlocked ? 'grayscale-[60%]' : ''}`}
                  style={{ background: cardTheme.bannerBg }}
                >
                  <CardHeaderScene activityId={act.id} />

                  {/* Step Order Pill */}
                  <span className="absolute top-3 left-3 z-20 px-3 py-1 rounded-full bg-white/92 text-[#1E2430] text-[11px] font-extrabold shadow-sm">
                    {copy.stepLabel(stepNumber)}
                  </span>

                  {/* Floating Completed or Locked Ribbon Badge */}
                  {isDone ? (
                    <span className="absolute top-3 right-3 z-20 px-3 py-1 rounded-full bg-white/95 text-emerald-700 text-xs font-extrabold shadow-md flex items-center gap-1 anim-pop">
                      <CheckIcon className="w-3.5 h-3.5" />
                      {copy.doneBadge}
                    </span>
                  ) : !unlocked ? (
                    <span className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/95 text-slate-600 shadow-md flex items-center justify-center">
                      <LockIcon className="w-4 h-4" />
                    </span>
                  ) : null}
                </div>

                {/* Pop-Out Floating 3D Toy Medallion overlapping the scenic wave */}
                <div className="relative z-20 px-5 -mt-12 flex items-end justify-between">
                  <div
                    className={`w-24 h-24 rounded-[26px] bg-white p-2 shadow-[0_10px_22px_rgba(40,35,20,0.16)] border-4 border-[#FCF9EE] transition-transform duration-300 ${
                      unlocked ? `${cardTheme.tiltClass} group-hover:scale-110` : 'grayscale-[55%]'
                    }`}
                  >
                    <AssetArtwork
                      assetKey={act.iconAsset}
                      alt={act.title}
                      className="w-full h-full object-contain rounded-2xl"
                    />
                  </div>

                  {/* Mini 3-Star Progress Row */}
                  <div className="flex items-center gap-1 pb-1" aria-label={isDone ? 'Completed' : unlocked ? 'Ready to play' : 'Locked'}>
                    {[1, 2, 3].map((starIdx) => (
                      <StarIcon
                        key={starIdx}
                        filled={isDone}
                        className={`w-5 h-5 transition-transform ${
                          isDone ? 'scale-105' : 'opacity-45'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Warm Cream Story Body + Chunky Candy-3D Play CTA or Locked Hint */}
                <div className="px-5 pt-3 pb-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#1E2430] leading-snug">
                      {act.title}
                    </h2>
                    <p className="text-xs sm:text-sm font-semibold text-[#6E6256] mt-1 leading-relaxed">
                      {act.subtitle}
                    </p>
                  </div>

                  {unlocked ? (
                    <div
                      className={`candy-tile ${cardTheme.ctaClass} min-h-[52px] px-5 rounded-[20px] flex items-center justify-center gap-2 text-sm sm:text-base font-extrabold text-white`}
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                        <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
                      </svg>
                      <span>{copy.startPlaying}</span>
                    </div>
                  ) : (
                    <div className="min-h-[52px] px-4 rounded-[20px] bg-slate-200/90 text-slate-600 flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold border-2 border-slate-300/80">
                      <LockIcon className="w-4 h-4 shrink-0" />
                      <span>{copy.lockedActivityHint(stepNumber - 1)}</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
