import { useEffect, useState, useCallback, useRef, useId } from 'react';
import type { DragItem, DragSortRound, DragZone, Language } from '../types/kinffun';
import type { AudioManager } from '../audio/AudioManager';
import { UI_COPY } from '../i18n/translations';
import { PlayChrome } from '../components/PlayChrome';
import { AssetArtwork } from '../components/AssetArtwork';
import { StarIcon } from '../components/HudIcons';
import { usePointerDrag } from './usePointerDrag';
import { scheduleAdvanceAfterPraise } from './scheduleAdvanceAfterPraise';

export interface LetterBasketGameProps {
  title: string;
  rounds: DragSortRound[];
  audio: AudioManager;
  language?: Language;
  onComplete: (starsEarned: number) => void;
  onBack: () => void;
}

const SPARKLE_VECTORS = [
  { sx: '-46px', sy: '-42px' },
  { sx: '0px', sy: '-58px' },
  { sx: '46px', sy: '-42px' },
  { sx: '-56px', sy: '-12px' },
  { sx: '56px', sy: '-12px' },
  { sx: '-28px', sy: '-54px' },
  { sx: '28px', sy: '-54px' },
];

interface WovenBasketProps {
  zone: DragZone;
  caughtItems: DragItem[];
  isSelectedPrompt: boolean;
  isHint: boolean;
  isSquishing: boolean;
  sparkleTick: number;
  isHovered: boolean;
  onClick: () => void;
  tapPrompt: string;
}

function WovenBasket({
  zone,
  caughtItems,
  isSelectedPrompt,
  isHint,
  isSquishing,
  sparkleTick,
  isHovered,
  onClick,
  tapPrompt,
}: WovenBasketProps) {
  const uid = useId();
  const letter = (zone.badgeText ?? zone.label.slice(-1)).toLowerCase();

  return (
    <button
      type="button"
      data-drop-zone={zone.id}
      data-testid={`drop-zone-${zone.id}`}
      data-hint={isHint ? 'true' : undefined}
      onClick={onClick}
      className={`relative flex flex-col items-center justify-end pt-10 pb-2 px-3 rounded-[30px] transition-transform duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
        isHovered ? 'scale-105' : isSelectedPrompt ? 'scale-[1.03]' : ''
      } ${isSquishing ? 'anim-squish' : ''} ${isHint ? 'anim-hint border-2 border-amber-400 bg-amber-100/40' : ''}`}
    >
      {/* Golden Star Burst on Catch */}
      {sparkleTick > 0 && (
        <div
          key={sparkleTick}
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 z-30"
        >
          {SPARKLE_VECTORS.map((v, i) => (
            <div
              key={i}
              className="absolute anim-sparkle"
              style={{
                ['--sx' as string]: v.sx,
                ['--sy' as string]: v.sy,
              }}
            >
              <StarIcon filled className="w-5 h-5 drop-shadow" />
            </div>
          ))}
        </div>
      )}

      {/* Bouncing Guide Arrow when a toy bubble is selected */}
      {isSelectedPrompt && (
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 z-30 px-3 py-0.5 rounded-full gold-pill text-[11px] font-extrabold whitespace-nowrap animate-bounce">
          {tapPrompt}
        </div>
      )}

      {/* Caught 3D Toys Peeking Out of the Basket Rim */}
      <div className="relative z-10 flex items-end justify-center -mb-6 min-h-[68px] px-2">
        {caughtItems.map((it, idx) => (
          <div
            key={it.id}
            className="w-16 h-16 sm:w-[72px] sm:h-[72px] -mx-1.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#F5B538] p-1 shadow-md anim-pop"
            style={{ transform: `rotate(${idx % 2 === 0 ? -7 : 7}deg)` }}
          >
            <AssetArtwork assetKey={it.assetKey} alt={it.label} />
          </div>
        ))}
      </div>

      {/* Illustrated 3D Woven Wicker Picnic Basket SVG */}
      <div className="relative z-20 w-[176px] sm:w-[206px]">
        <svg viewBox="0 0 220 148" className="w-full h-auto drop-shadow-[0_10px_14px_rgba(92,42,8,0.3)]">
          <defs>
            <linearGradient id={`wickerBody-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F0B15A" />
              <stop offset="55%" stopColor="#D18432" />
              <stop offset="100%" stopColor="#9E5516" />
            </linearGradient>
            <linearGradient id={`wickerRim-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFD788" />
              <stop offset="100%" stopColor="#C97A28" />
            </linearGradient>
            <linearGradient id={`plaque-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF9E64" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>

          {/* Arched Wicker Handle */}
          <path
            d="M 46 56 C 46 6, 174 6, 174 56"
            fill="none"
            stroke="#9E5516"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 46 56 C 46 6, 174 6, 174 56"
            fill="none"
            stroke="#F5BC68"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="10 8"
          />

          {/* Basket Inner Shadow */}
          <ellipse cx="110" cy="58" rx="84" ry="16" fill="#6E3409" />

          {/* Tapered Woven Basket Body */}
          <path
            d="M 24 60 L 42 132 C 45 140, 56 144, 110 144 C 164 144, 175 140, 178 132 L 196 60 Z"
            fill={`url(#wickerBody-${uid})`}
            stroke="#7C3707"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Woven Horizontal Strips */}
          <path d="M 32 84 Q 110 96 188 84" fill="none" stroke="#8C4710" strokeWidth="3" opacity="0.65" />
          <path d="M 37 108 Q 110 120 183 108" fill="none" stroke="#8C4710" strokeWidth="3" opacity="0.65" />
          <path d="M 43 130 Q 110 140 177 130" fill="none" stroke="#8C4710" strokeWidth="2.5" opacity="0.55" />

          {/* Woven Vertical Ribs */}
          <path d="M 62 66 L 70 140" stroke="#7C3707" strokeWidth="2.5" opacity="0.45" />
          <path d="M 110 68 L 110 143" stroke="#7C3707" strokeWidth="2.5" opacity="0.45" />
          <path d="M 158 66 L 150 140" stroke="#7C3707" strokeWidth="2.5" opacity="0.45" />

          {/* Braided Top Rim */}
          <rect
            x="16"
            y="48"
            width="188"
            height="20"
            rx="10"
            fill={`url(#wickerRim-${uid})`}
            stroke="#7C3707"
            strokeWidth="3.5"
          />
          <line x1="28" y1="58" x2="192" y2="58" stroke="#FFF4D1" strokeWidth="3" strokeLinecap="round" strokeDasharray="12 10" opacity="0.7" />

          {/* Hanging Letter Medallion Plaque */}
          <rect
            x="80"
            y="78"
            width="60"
            height="54"
            rx="16"
            fill={`url(#plaque-${uid})`}
            stroke="#FFFDF7"
            strokeWidth="3.5"
          />
          <text
            x="110"
            y="117"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="36"
            fontWeight="800"
            style={{ fontFamily: 'ui-rounded, "Nunito", sans-serif' }}
          >
            {letter}
          </text>
        </svg>
      </div>

      <span className="mt-1 px-3 py-0.5 rounded-full bg-white/90 border border-[#D9A234] text-xs font-extrabold text-[#6E2A02] shadow-sm">
        {zone.label}
      </span>
    </button>
  );
}

export function LetterBasketGame({
  title,
  rounds,
  audio,
  language = 'en',
  onComplete,
  onBack,
}: LetterBasketGameProps) {
  const gCopy = UI_COPY[language].game;
  const [roundIdx, setRoundIdx] = useState(0);
  const [placedMap, setPlacedMap] = useState<Record<string, string>>({});
  const [roundSolved, setRoundSolved] = useState(false);
  const [misses, setMisses] = useState(0);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [squishZoneId, setSquishZoneId] = useState<string | null>(null);
  const [sparkleByZone, setSparkleByZone] = useState<Record<string, number>>({});
  const [hoveredZoneId, setHoveredZoneId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const cancelAdvanceRef = useRef<(() => void) | null>(null);

  const round = rounds[roundIdx];

  const handleDropInZone = useCallback(
    (itemId: string, zoneId: string) => {
      if (!round || roundSolved) return;
      const item = round.items.find((i) => i.id === itemId);
      if (!item || placedMap[itemId]) return;

      if (item.targetZoneId === zoneId) {
        const nextPlaced = { ...placedMap, [itemId]: zoneId };
        setPlacedMap(nextPlaced);
        setMisses(0);
        setSquishZoneId(zoneId);
        setSparkleByZone((prev) => ({ ...prev, [zoneId]: (prev[zoneId] ?? 0) + 1 }));
        window.setTimeout(() => setSquishZoneId((curr) => (curr === zoneId ? null : curr)), 480);

        setFeedback(gCopy.greatPlace(item.label));
        audio.playSfx('correct');

        const requiredItems = round.items.filter((i) => i.targetZoneId !== null);
        const allPlaced = requiredItems.every((i) => Boolean(nextPlaced[i.id]));
        if (allPlaced) {
          setRoundSolved(true);
          cancelAdvanceRef.current?.();
          cancelAdvanceRef.current = scheduleAdvanceAfterPraise(audio, () => {
            if (roundIdx + 1 >= rounds.length) {
              onComplete(rounds.length);
            } else {
              setRoundIdx((r) => r + 1);
            }
          });
        }
      } else {
        const nextMisses = misses + 1;
        setMisses(nextMisses);
        setWobbleId(itemId);
        audio.playSfx('wobble');
        window.setTimeout(() => setWobbleId((curr) => (curr === itemId ? null : curr)), 380);
        if (nextMisses >= 2) {
          setFeedback(gCopy.glowBasket);
          void audio.play('hint.look_glow');
        } else {
          setFeedback(gCopy.tryAnotherBasket);
          void audio.play('hint.try_again');
        }
      }
    },
    [round, roundSolved, placedMap, misses, audio, roundIdx, rounds.length, onComplete, gCopy]
  );

  const {
    selectedId,
    dragging,
    handleItemPointerDown,
    handleItemClick,
    handleZoneClick,
    clearSelection,
  } = usePointerDrag({ onDropInZone: handleDropInZone });

  // Live hover detection over woven baskets while dragging
  useEffect(() => {
    if (!dragging) {
      setHoveredZoneId(null);
      return;
    }
    const zones = document.querySelectorAll<HTMLElement>('[data-drop-zone]');
    let found: string | null = null;
    for (const el of zones) {
      const rect = el.getBoundingClientRect();
      if (
        dragging.x >= rect.left &&
        dragging.x <= rect.right &&
        dragging.y >= rect.top &&
        dragging.y <= rect.bottom
      ) {
        found = el.dataset.dropZone ?? null;
        break;
      }
    }
    setHoveredZoneId(found);
  }, [dragging]);

  useEffect(() => {
    if (!round) return;
    setPlacedMap({});
    setRoundSolved(false);
    setMisses(0);
    setWobbleId(null);
    setSquishZoneId(null);
    setSparkleByZone({});
    clearSelection();
    setFeedback(gCopy.dragHint);
    void audio.play(round.promptAudioKey);
  }, [roundIdx, round, audio, clearSelection, gCopy.dragHint]);

  useEffect(() => {
    return () => {
      cancelAdvanceRef.current?.();
      audio.stop();
    };
  }, [audio]);

  if (!round) return null;

  const nextNeededItem = round.items.find((i) => i.targetZoneId !== null && !placedMap[i.id]);
  const hintZoneId = misses >= 2 && nextNeededItem ? nextNeededItem.targetZoneId : null;
  const hintItemId = misses >= 2 && nextNeededItem ? nextNeededItem.id : null;
  const remainingItems = round.items.filter((i) => !placedMap[i.id]);
  const draggedItem = dragging ? round.items.find((i) => i.id === dragging.itemId) : null;

  return (
    <PlayChrome
      title={title}
      currentRound={roundIdx}
      totalRounds={rounds.length}
      language={language}
      onBack={onBack}
      onReplayAudio={() => void audio.play(round.promptAudioKey)}
      onReplaySlowAudio={() => void audio.play(round.promptAudioKey, { slow: true })}
      onHint={() => {
        setMisses((m) => Math.max(m, 2));
        setFeedback(gCopy.glowBasket);
        void audio.play('hint.look_glow');
      }}
      feedbackText={feedback}
    >
      {/* Interactive Meadow Picnic Stage */}
      <div
        className="relative rounded-[24px] border border-[#EED9A4]/80 shadow-inner overflow-hidden flex flex-col justify-between min-h-[410px] sm:min-h-[450px] p-3.5 sm:p-4"
        style={{
          background: 'linear-gradient(180deg, #9EE0FF 0%, #D9F4FF 56%, #B4EC9E 56%, #79CE67 100%)',
        }}
      >
        {/* Drifting Fluffy Clouds + Rolling Meadow Hills */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 220"
          preserveAspectRatio="none"
          className="absolute top-0 inset-x-0 w-full h-44 pointer-events-none opacity-85"
        >
          <g className="anim-cloud" fill="#FFFFFF">
            <ellipse cx="95" cy="52" rx="44" ry="20" />
            <circle cx="80" cy="40" r="20" />
            <circle cx="108" cy="38" r="24" />
          </g>
          <g className="anim-cloud" style={{ animationDelay: '1.8s' }} fill="#FFFFFF" opacity="0.9">
            <ellipse cx="490" cy="64" rx="48" ry="20" />
            <circle cx="475" cy="52" r="22" />
            <circle cx="506" cy="50" r="24" />
          </g>
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 600 180"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-44 pointer-events-none"
        >
          <path d="M0 70 Q150 18 320 62 T600 48 L600 180 L0 180 Z" fill="#90DE7B" />
          <path d="M0 105 Q200 62 390 102 T600 90 L600 180 L0 180 Z" fill="#63BD55" />
        </svg>

        {/* Playful Story Prompt Pill */}
        <div className="relative z-20 mx-auto max-w-lg w-full bg-white/92 backdrop-blur-sm rounded-[24px] px-4 py-2.5 border-2 border-[#F5B538] shadow-md text-center">
          <h2 className="text-base sm:text-lg font-extrabold text-[#141414] leading-snug">
            {round.promptTitle}
          </h2>
          <p className="text-[11px] sm:text-xs font-bold text-[#8D430C] mt-0.5">
            {round.promptSubtitle}
          </p>
        </div>

        {/* Floating Glossy Toy Bubbles in the Sky */}
        <div className="relative z-20 flex flex-wrap items-center justify-center gap-4 sm:gap-6 py-4 touch-none">
          {remainingItems.map((item, idx) => {
            const isSelected = selectedId === item.id;
            const isDragging = dragging?.itemId === item.id;
            const isWobble = wobbleId === item.id;
            const isHint = hintItemId === item.id && !roundSolved;

            return (
              <button
                key={item.id}
                type="button"
                data-hint={isHint ? 'true' : undefined}
                onPointerDown={(e) => {
                  if (!roundSolved) handleItemPointerDown(item.id, e);
                }}
                onClick={() => {
                  if (!roundSolved) handleItemClick(item.id);
                }}
                style={{ animationDelay: `${idx * 0.45}s` }}
                className={`touch-none group relative w-[98px] h-[98px] sm:w-[112px] sm:h-[112px] rounded-full flex flex-col items-center justify-center p-2 cursor-grab active:cursor-grabbing transition ${
                  isSelected
                    ? 'scale-110 ring-4 ring-[#FFD447] bg-white border-[3.5px] border-[#EA580C]'
                    : 'bg-white/92 border-[3px] border-white hover:scale-105'
                } ${isDragging ? 'opacity-30' : 'anim-bubble'} ${
                  isWobble ? 'anim-wobble' : ''
                } ${isHint ? 'anim-hint' : ''}`}
              >
                {/* Bubble Glossy Specular Highlight */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 left-4 w-7 h-3.5 rounded-full bg-white/80 -rotate-12"
                />
                <div className="w-14 h-14 sm:w-16 sm:h-16 pointer-events-none">
                  <AssetArtwork assetKey={item.assetKey} alt={item.label} />
                </div>
                <span className="mt-0.5 px-2 py-0.5 rounded-full bg-[#FFF8EB] text-[11px] font-extrabold text-[#4A1F04] shadow-sm pointer-events-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Woven Picnic Basket(s) Resting on the Meadow Grass */}
        <div
          className={`relative z-20 flex items-end justify-center gap-3 sm:gap-6 ${
            round.zones.length > 1 ? 'flex-wrap sm:flex-nowrap' : ''
          }`}
        >
          {round.zones.map((zone) => {
            const caughtItems = round.items.filter((i) => placedMap[i.id] === zone.id);
            return (
              <WovenBasket
                key={zone.id}
                zone={zone}
                caughtItems={caughtItems}
                isSelectedPrompt={Boolean(selectedId) && !roundSolved}
                isHint={hintZoneId === zone.id && !roundSolved}
                isSquishing={squishZoneId === zone.id}
                sparkleTick={sparkleByZone[zone.id] ?? 0}
                isHovered={hoveredZoneId === zone.id}
                tapPrompt={gCopy.tapToPlace}
                onClick={() => {
                  if (!roundSolved) handleZoneClick(zone.id);
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Floating Tilted 3D Toy Bubble Ghost While Dragging */}
      {dragging && draggedItem && (
        <div
          className="fixed pointer-events-none z-50 w-24 h-24 rounded-full bg-white border-[3.5px] border-[#F5B538] p-2 shadow-2xl flex items-center justify-center"
          style={{
            left: dragging.x,
            top: dragging.y,
            transform: 'translate(-50%, -50%) scale(1.12) rotate(6deg)',
          }}
        >
          <AssetArtwork assetKey={draggedItem.assetKey} alt={draggedItem.label} />
        </div>
      )}
    </PlayChrome>
  );
}
