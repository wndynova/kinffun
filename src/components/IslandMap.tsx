import { useEffect, useRef, useState } from 'react';
import type { ChildProfile, IslandId, Language } from '../types/kinffun';
import { ISLANDS, isIslandCompleted, isIslandUnlocked } from '../curriculum';
import { UI_COPY, localizeIsland } from '../i18n/translations';
import { AssetArtwork } from './AssetArtwork';
import { CheckIcon, HeartIcon, HomeIcon, LockIcon, SpeakerIcon, StarIcon, TrophyIcon } from './HudIcons';
import { ParentGateButton } from './ParentGateButton';

interface IslandMapProps {
  profile: ChildProfile;
  language: Language;
  freePlayUnlocked?: boolean;
  onSelectIsland: (islandId: IslandId) => void;
  onLockedTap?: () => void;
  onOpenShowcase?: (tab: 'stars' | 'stickers') => void;
  onPlayWelcome: () => void;
  onOpenParent: () => void;
  onEditProfile?: () => void;
}

const ADVENTURE_PATH_D =
  'M 122 572 Q 168 538 242 496 C 184 476 144 434 148 398 C 152 368 184 364 202 350 C 160 330 116 300 132 252 C 144 218 168 196 190 176';

function countCompletedIslands(profile: ChildProfile): number {
  let done = 0;
  for (const island of ISLANDS) {
    if (isIslandCompleted(island.id, profile.completedActivities)) done++;
  }
  return done;
}

export function IslandMap({
  profile,
  language,
  freePlayUnlocked = false,
  onSelectIsland,
  onLockedTap,
  onOpenShowcase,
  onPlayWelcome,
  onOpenParent,
  onEditProfile,
}: IslandMapProps) {
  const copy = UI_COPY[language];
  const completedIslands = countCompletedIslands(profile);
  const totalStars = Object.values(profile.progress).reduce(
    (sum, item) => sum + item.starsEarned,
    0
  );
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [wobbleIslandId, setWobbleIslandId] = useState<IslandId | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const currentStepIsland =
    ISLANDS.find((i) => !isIslandCompleted(i.id, profile.completedActivities)) ?? ISLANDS[0];

  const handleIslandTap = (islandId: IslandId) => {
    if (isIslandUnlocked(islandId, profile.completedActivities, freePlayUnlocked)) {
      onSelectIsland(islandId);
      return;
    }
    const reqIsland = localizeIsland(currentStepIsland, language);
    setLockedNotice(copy.lockedIslandHint(reqIsland.name));
    setWobbleIslandId(islandId);
    onLockedTap?.();
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setLockedNotice(null);
      setWobbleIslandId(null);
    }, 2400);
  };

  // Determine target fraction along the winding island road
  const targetFraction =
    completedIslands === 0
      ? 0.25
      : completedIslands === 1
        ? 0.64
        : 1.0;

  const pathRef = useRef<SVGPathElement | null>(null);
  const [pathLength, setPathLength] = useState(520);
  const [animatedFraction, setAnimatedFraction] = useState(targetFraction);
  const [tokenPos, setTokenPos] = useState({ x: 242, y: 496 });

  useEffect(() => {
    const el = pathRef.current;
    if (!el || typeof el.getTotalLength !== 'function') return;
    const len = el.getTotalLength();
    if (!Number.isFinite(len) || len <= 0) return;
    setPathLength(len);

    let frame = 0;
    const startFrac = animatedFraction;
    const startTime = performance.now();
    const duration = 900;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const next = startFrac + (targetFraction - startFrac) * ease;
      setAnimatedFraction(next);
      if (typeof el.getPointAtLength === 'function') {
        const pt = el.getPointAtLength(len * next);
        setTokenPos({ x: pt.x, y: pt.y });
      }
      if (t < 1) {
        frame = requestAnimationFrame(step);
      }
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetFraction]);

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-b from-[#9FD4F3] via-[#BBE3FA] to-[#27A6DB] flex items-center justify-center sm:p-4">
      <div className="relative w-full max-w-[460px] h-[100dvh] sm:h-[780px] sm:max-h-[92dvh] sm:rounded-[40px] sm:border-[6px] sm:border-[#8D430C] sm:shadow-2xl overflow-hidden bg-[#9FD4F3]">
        {/* Full-bleed 3D Isometric Island Map */}
        <img
          src={`${(import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')}assets/island-map.jpg`}
          alt="Kinffun 3D Adventure Island Map"
          className="absolute inset-0 w-full h-full object-cover"
          draggable={false}
        />

        {/* Top Sky Readability Wash */}
        <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-[#BCE4FA]/85 via-[#BCE4FA]/30 to-transparent pointer-events-none z-10" />

        {/* Animated Sequential Adventure Path */}
        <svg
          className="absolute inset-0 w-full h-full z-10 pointer-events-none"
          viewBox="0 0 364 716"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="kinffunTrailGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#FFE680" />
              <stop offset="50%" stopColor="#FFB800" />
              <stop offset="100%" stopColor="#FFF4B8" />
            </linearGradient>
          </defs>
          <path
            d={ADVENTURE_PATH_D}
            fill="none"
            stroke="rgba(74, 31, 4, 0.36)"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d={ADVENTURE_PATH_D}
            fill="none"
            stroke="rgba(255, 253, 245, 0.88)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="9 9"
            className="anim-march"
          />
          <path
            ref={pathRef}
            d={ADVENTURE_PATH_D}
            fill="none"
            stroke="url(#kinffunTrailGrad)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={pathLength}
            strokeDashoffset={pathLength * (1 - animatedFraction)}
          />
        </svg>

        {/* Animated Gliding 3D Explorer Token on Path */}
        <div
          aria-hidden="true"
          className="absolute z-20 pointer-events-none"
          style={{
            left: `${(tokenPos.x / 364) * 100}%`,
            top: `${(tokenPos.y / 716) * 100}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div
            className="w-10 h-10 rounded-full p-[2px] border-[2.5px] border-white shadow-xl"
            style={{ background: 'linear-gradient(180deg,#FFD447,#EA580C)' }}
          >
            <AssetArtwork
              assetKey={profile.avatarId}
              alt=""
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>

        {/* Top Header HUD */}
        <header className="relative z-20 flex items-center justify-between px-4 pt-5">
          <button
            type="button"
            onClick={onEditProfile}
            aria-label="Edit Name and Avatar"
            className="flex items-center gap-2.5 bg-white/88 backdrop-blur-sm pr-4 pl-1.5 py-1 rounded-full border-2 border-[#E49A1C] shadow-md text-left transition hover:scale-[1.02] active:scale-95"
          >
            <div className="w-10 h-10 rounded-full p-[2px] gold-btn overflow-hidden shrink-0">
              <AssetArtwork
                assetKey={profile.avatarId}
                alt={profile.name}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-extrabold text-[#141414]">
                {copy.heyPrefix} {profile.name}
              </div>
              <div className="text-[11px] font-bold text-[#8D430C]">
                Cambridge {profile.stage} · {copy.islandsCount(completedIslands)}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onPlayWelcome}
            aria-label="Play Welcome Voice"
            className="gold-btn min-w-[56px] min-h-[56px] rounded-full flex items-center justify-center"
          >
            <SpeakerIcon className="w-5 h-5" />
          </button>
        </header>

        {/* Locked Step Friendly Notice Toast */}
        {lockedNotice && (
          <div
            role="status"
            aria-live="polite"
            data-testid="locked-island-notice"
            className="absolute top-[86px] inset-x-5 z-30 flex justify-center pointer-events-none"
          >
            <div className="px-4 py-2 rounded-full bg-[#FFFDF7]/95 border-2 border-[#F5B538] shadow-lg text-xs sm:text-sm font-extrabold text-[#8D430C] flex items-center gap-2 anim-pop">
              <LockIcon className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>{lockedNotice}</span>
            </div>
          </div>
        )}

        {/* 3 Super Fun 3D Clay Checkpoint Pins */}
        {ISLANDS.map((rawIsland) => {
          const island = localizeIsland(rawIsland, language);
          const isCompleted = isIslandCompleted(island.id, profile.completedActivities);
          const isUnlocked = isIslandUnlocked(
            island.id,
            profile.completedActivities,
            freePlayUnlocked
          );
          const isNextActive = isUnlocked && !isCompleted;
          const isWobbling = wobbleIslandId === island.id;

          return (
            <button
              key={island.id}
              type="button"
              data-testid={`island-pin-${island.id}`}
              data-locked={isUnlocked ? 'false' : 'true'}
              aria-disabled={!isUnlocked}
              onClick={() => handleIslandTap(island.id)}
              className={`${
                isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'
              } absolute z-20 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 rounded-3xl`}
              style={{
                left: `${island.mapPosition.leftPct}%`,
                top: `${island.mapPosition.topPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div
                className={`flex flex-col items-center ${isUnlocked ? 'anim-float' : ''} ${
                  isWobbling ? 'anim-wobble' : ''
                }`}
                style={{
                  animationDelay: isUnlocked ? `${(island.order - 1) * 0.35}s` : undefined,
                }}
              >
                <div
                  className={`relative w-[72px] h-[72px] rounded-[22px] p-1 bg-white border-[3px] overflow-hidden transition ${
                    !isUnlocked
                      ? 'border-slate-200 opacity-80 grayscale-[45%]'
                      : isNextActive
                        ? 'anim-halo border-[#FFD447]'
                        : isCompleted
                          ? 'border-emerald-400'
                          : 'border-white'
                  }`}
                  style={{
                    ['--pin-shadow' as string]: isUnlocked ? island.shadowColor : '#64748B',
                    boxShadow: isUnlocked
                      ? `0 5px 0 ${island.shadowColor}, 0 10px 18px rgba(0,0,0,0.32)`
                      : '0 4px 0 #64748B, 0 8px 14px rgba(0,0,0,0.22)',
                  }}
                >
                  <AssetArtwork
                    assetKey={island.pinAsset}
                    alt={island.name}
                    className="w-full h-full object-cover rounded-[16px]"
                  />
                  {!isUnlocked && (
                    <div className="absolute inset-0 bg-slate-900/25 flex items-center justify-center rounded-[18px]">
                      <span className="w-8 h-8 rounded-full bg-white/95 text-slate-700 shadow flex items-center justify-center">
                        <LockIcon className="w-4 h-4" />
                      </span>
                    </div>
                  )}
                  <span
                    className="absolute -top-0.5 -right-0.5 w-6 h-6 rounded-full text-white text-[11px] font-extrabold border-2 border-white flex items-center justify-center"
                    style={{
                      background: !isUnlocked
                        ? '#64748B'
                        : isCompleted
                          ? '#16A34A'
                          : island.accentColor,
                    }}
                  >
                    {isCompleted ? (
                      <CheckIcon className="w-3.5 h-3.5" />
                    ) : !isUnlocked ? (
                      <LockIcon className="w-3 h-3" />
                    ) : (
                      island.order
                    )}
                  </span>
                </div>
                <span
                  className="mt-1 px-3 py-0.5 rounded-full text-xs font-extrabold text-white shadow-md whitespace-nowrap"
                  style={{
                    background: isUnlocked ? island.shadowColor : '#64748B',
                    border: '2px solid #FFF',
                  }}
                >
                  {island.name}
                </span>
              </div>
            </button>
          );
        })}

        {/* Left Floating Golden Interactive Badges */}
        <div className="absolute left-3.5 bottom-24 z-20 flex flex-col gap-2.5">
          <button
            type="button"
            data-testid="map-stars-btn"
            aria-label={copy.starsShowcaseTitle}
            onClick={() => onOpenShowcase?.('stars')}
            className="gold-pill w-14 h-14 px-2 py-1.5 rounded-full flex flex-col items-center justify-center leading-none cursor-pointer transition hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
          >
            <StarIcon filled className="w-5 h-5" />
            <span className="text-[11px] font-extrabold mt-0.5">{totalStars}</span>
          </button>
          <button
            type="button"
            data-testid="map-trophies-btn"
            aria-label={copy.stickersShowcaseTitle}
            onClick={() => onOpenShowcase?.('stickers')}
            className="gold-pill w-14 h-14 px-2 py-1.5 rounded-full flex flex-col items-center justify-center leading-none cursor-pointer transition hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
          >
            <TrophyIcon className="w-5 h-5" />
            <span className="text-[11px] font-extrabold mt-0.5">{profile.stickers.length}</span>
          </button>
        </div>

        {/* Floating Golden-Wood Bottom Navigation Dock */}
        <nav className="absolute bottom-4 left-3 right-3 z-20" aria-label="Island Navigation">
          <div className="gold-dock rounded-full px-2 py-1.5 flex items-center justify-between">
            <button
              type="button"
              onClick={onPlayWelcome}
              aria-label="Island Map Home"
              className="w-14 h-14 rounded-full flex items-center justify-center text-white"
              style={{ background: '#9E3E05' }}
            >
              <HomeIcon filled className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleIslandTap('phonics_bay')}
              aria-label="Go to Phonics Bay"
              data-locked={isIslandUnlocked('phonics_bay', profile.completedActivities, freePlayUnlocked) ? 'false' : 'true'}
              aria-disabled={!isIslandUnlocked('phonics_bay', profile.completedActivities, freePlayUnlocked)}
              className="relative w-14 h-14 rounded-full flex items-center justify-center text-[#5A2606] font-extrabold text-xs hover:bg-amber-200/60 transition"
            >
              ABC
            </button>
            <button
              type="button"
              onClick={() => handleIslandTap('number_meadow')}
              aria-label="Go to Number Meadow"
              data-locked={isIslandUnlocked('number_meadow', profile.completedActivities, freePlayUnlocked) ? 'false' : 'true'}
              aria-disabled={!isIslandUnlocked('number_meadow', profile.completedActivities, freePlayUnlocked)}
              className={`relative w-14 h-14 rounded-full flex items-center justify-center text-[#5A2606] font-extrabold text-xs transition ${
                isIslandUnlocked('number_meadow', profile.completedActivities, freePlayUnlocked)
                  ? 'hover:bg-amber-200/60'
                  : 'opacity-45 cursor-not-allowed'
              }`}
            >
              123
              {!isIslandUnlocked('number_meadow', profile.completedActivities, freePlayUnlocked) && (
                <span className="absolute top-1.5 right-1.5 text-[#5A2606]">
                  <LockIcon className="w-3 h-3" />
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleIslandTap('wonder_woods')}
              aria-label="Go to Wonder Woods"
              data-locked={isIslandUnlocked('wonder_woods', profile.completedActivities, freePlayUnlocked) ? 'false' : 'true'}
              aria-disabled={!isIslandUnlocked('wonder_woods', profile.completedActivities, freePlayUnlocked)}
              className={`relative w-14 h-14 rounded-full flex items-center justify-center text-[#5A2606] transition ${
                isIslandUnlocked('wonder_woods', profile.completedActivities, freePlayUnlocked)
                  ? 'hover:bg-amber-200/60'
                  : 'opacity-45 cursor-not-allowed'
              }`}
            >
              <HeartIcon className="w-5 h-5" />
              {!isIslandUnlocked('wonder_woods', profile.completedActivities, freePlayUnlocked) && (
                <span className="absolute top-1.5 right-1.5 text-[#5A2606]">
                  <LockIcon className="w-3 h-3" />
                </span>
              )}
            </button>
            <ParentGateButton onUnlock={onOpenParent} language={language} />
          </div>
        </nav>
      </div>
    </div>
  );
}
