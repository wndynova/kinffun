import { useEffect, useState, useCallback, useRef } from 'react';
import type { DragSortRound, DragZone, Language } from '../types/kinffun';
import type { AudioManager } from '../audio/AudioManager';
import { UI_COPY } from '../i18n/translations';
import { PlayChrome } from '../components/PlayChrome';
import { AssetArtwork } from '../components/AssetArtwork';
import { StarIcon } from '../components/HudIcons';
import { usePointerDrag } from './usePointerDrag';
import { scheduleAdvanceAfterPraise } from './scheduleAdvanceAfterPraise';

export interface DragSortEngineProps {
  title: string;
  rounds: DragSortRound[];
  audio: AudioManager;
  language?: Language;
  onComplete: (starsEarned: number) => void;
  onBack: () => void;
}

const SPARKLES = [
  { sx: '-36px', sy: '-32px' },
  { sx: '0px', sy: '-46px' },
  { sx: '36px', sy: '-32px' },
];

function getHabitatStyle(zoneId: string) {
  switch (zoneId) {
    case 'water':
      return {
        theme: 'water',
        bg: 'linear-gradient(180deg, #6CE0FF 0%, #1CA3DE 62%, #0F77B3 100%)',
        border: '#0E7490',
        labelBg: '#0E7490',
        labelText: '#FFFFFF',
      };
    case 'night':
      return {
        theme: 'night',
        bg: 'linear-gradient(180deg, #1E1B4B 0%, #312E81 65%, #4338CA 100%)',
        border: '#818CF8',
        labelBg: '#312E81',
        labelText: '#FEF08A',
      };
    case 'day':
      return {
        theme: 'day',
        bg: 'linear-gradient(180deg, #7DD3FC 0%, #BAE6FD 65%, #FEF3C7 100%)',
        border: '#F59E0B',
        labelBg: '#D97706',
        labelText: '#FFFFFF',
      };
    case 'nonliving':
      return {
        theme: 'nonliving',
        bg: 'linear-gradient(180deg, #FFF1F2 0%, #FFE4E6 65%, #FBCFE8 100%)',
        border: '#EC4899',
        labelBg: '#BE185D',
        labelText: '#FFFFFF',
      };
    case 'land':
    case 'living':
    default:
      return {
        theme: zoneId || 'land',
        bg: 'linear-gradient(180deg, #BAE6FD 0%, #DCFCE7 48%, #63C756 100%)',
        border: '#15803D',
        labelBg: '#15803D',
        labelText: '#FFFFFF',
      };
  }
}

function HabitatBackdropSvg({ theme }: { theme: string }) {
  if (theme === 'water') {
    return (
      <svg aria-hidden="true" viewBox="0 0 220 140" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Sunbeams from Ocean Surface */}
        <polygon points="30,0 62,0 44,110 18,110" fill="#FFFFFF" opacity="0.14" />
        <polygon points="124,0 164,0 144,110 108,110" fill="#FFFFFF" opacity="0.12" />
        {/* Animated Shimmering Waves */}
        <g className="anim-wave" fill="none" stroke="#E0F7FF" strokeWidth="3.5" strokeLinecap="round" opacity="0.6">
          <path d="M -10 42 Q 25 32 60 42 T 130 42 T 200 42 T 260 42" />
          <path d="M -20 72 Q 20 62 60 72 T 140 72 T 220 72" />
        </g>
        {/* Sandy Ocean Floor & Waving Kelp + Coral Reef */}
        <path d="M 0 112 Q 70 98 140 112 T 220 106 L 220 140 L 0 140 Z" fill="#FCD34D" opacity="0.72" />
        <path d="M 24 128 Q 16 102 28 84 Q 36 68 26 56" fill="none" stroke="#10B981" strokeWidth="7" strokeLinecap="round" className="anim-ear" />
        <path d="M 192 128 Q 200 104 188 86 Q 182 72 192 60" fill="none" stroke="#059669" strokeWidth="7" strokeLinecap="round" className="anim-ear" style={{ animationDelay: '0.6s' }} />
        <path d="M 164 122 Q 164 102 154 96 M 164 114 Q 174 102 178 96" fill="none" stroke="#FB7185" strokeWidth="6" strokeLinecap="round" />
        {/* Floating Shimmering Bubbles */}
        <circle cx="44" cy="34" r="5" fill="#E0F7FF" opacity="0.75" className="anim-bubble" />
        <circle cx="176" cy="54" r="4" fill="#E0F7FF" opacity="0.75" className="anim-bubble" style={{ animationDelay: '0.8s' }} />
        <circle cx="152" cy="36" r="3" fill="#FFFFFF" opacity="0.7" className="anim-bubble" style={{ animationDelay: '0.3s' }} />
      </svg>
    );
  }
  if (theme === 'night') {
    return (
      <svg aria-hidden="true" viewBox="0 0 220 140" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Glowing Crescent Moon & Starry Sky */}
        <circle cx="182" cy="30" r="18" fill="#FEF08A" opacity="0.18" className="anim-breathe" />
        <path d="M188 16 C176 16 168 25 168 35 C168 45 177 52 188 50 C193 49 197 46 200 42 C192 44 184 38 183 30 C182 24 185 19 188 16 Z" fill="#FDE047" />
        <circle cx="32" cy="24" r="3" fill="#FEF08A" className="anim-twinkle" />
        <circle cx="92" cy="18" r="2.2" fill="#FFFFFF" className="anim-twinkle" style={{ animationDelay: '0.4s' }} />
        <circle cx="144" cy="32" r="2.8" fill="#FEF08A" className="anim-twinkle" style={{ animationDelay: '0.9s' }} />
        <circle cx="58" cy="46" r="2.2" fill="#FFFFFF" className="anim-twinkle" style={{ animationDelay: '1.2s' }} />
        {/* Silhouette Pine Forest Hill & Glowing Fireflies */}
        <path d="M 0 104 Q 65 82 140 102 T 220 94 L 220 140 L 0 140 Z" fill="#1E1B4B" />
        <polygon points="24,104 38,74 52,104" fill="#312E81" />
        <polygon points="168,100 184,68 200,100" fill="#312E81" />
        <circle cx="78" cy="86" r="3.5" fill="#FDE047" className="anim-bubble" />
        <circle cx="142" cy="78" r="3" fill="#FEF08A" className="anim-bubble" style={{ animationDelay: '0.7s' }} />
      </svg>
    );
  }
  if (theme === 'day') {
    return (
      <svg aria-hidden="true" viewBox="0 0 220 140" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Radiant Morning Sun + Drifting Clouds */}
        <circle cx="186" cy="28" r="22" fill="#FEF08A" opacity="0.45" className="anim-breathe" />
        <circle cx="186" cy="28" r="14" fill="#FACC15" />
        <g className="anim-cloud" fill="#FFFFFF" opacity="0.92">
          <ellipse cx="48" cy="34" rx="28" ry="11" />
          <circle cx="40" cy="26" r="12" />
          <circle cx="56" cy="26" r="13" />
        </g>
        {/* Flying Bird Silhouette */}
        <path d="M 114 38 Q 120 32 126 38 Q 132 32 138 38" fill="none" stroke="#0369A1" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        {/* Sunny Meadow Hills */}
        <path d="M 0 106 Q 75 76 150 102 T 220 92 L 220 140 L 0 140 Z" fill="#86EFAC" />
        <path d="M 0 118 Q 110 100 220 118 L 220 140 L 0 140 Z" fill="#4ADE80" />
      </svg>
    );
  }
  if (theme === 'nonliving') {
    return (
      <svg aria-hidden="true" viewBox="0 0 220 140" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none opacity-85">
        {/* Playroom Wooden Toy Shelf Backdrop */}
        <rect x="0" y="96" width="220" height="44" fill="#FDE68A" />
        <rect x="0" y="92" width="220" height="8" fill="#D97706" />
        <rect x="18" y="42" width="68" height="7" rx="3" fill="#B45309" opacity="0.65" />
        <rect x="134" y="42" width="68" height="7" rx="3" fill="#B45309" opacity="0.65" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 220 140" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
      {/* Lush Meadow Park: Oak Tree, Wooden Fence & Wildflowers */}
      <g className="anim-cloud" fill="#FFFFFF" opacity="0.85">
        <ellipse cx="46" cy="26" rx="22" ry="9" />
        <circle cx="40" cy="20" r="10" />
        <circle cx="54" cy="20" r="10" />
      </g>
      {/* Leafy Oak Tree on Right */}
      <rect x="176" y="64" width="14" height="42" rx="4" fill="#92400E" />
      <circle cx="183" cy="52" r="22" fill="#22C55E" />
      <circle cx="168" cy="60" r="16" fill="#16A34A" />
      <circle cx="198" cy="60" r="16" fill="#4ADE80" />
      {/* Rolling Green Meadow Hills */}
      <path d="M 0 92 Q 70 66 140 90 T 220 82 L 220 140 L 0 140 Z" fill="#4ADE80" />
      <path d="M 0 112 Q 110 96 220 112 L 220 140 L 0 140 Z" fill="#22C55E" />
      {/* Cute Wooden Garden Fence Left */}
      <g fill="#B47625" opacity="0.85">
        <rect x="14" y="76" width="6" height="24" rx="2" />
        <rect x="30" y="76" width="6" height="24" rx="2" />
        <rect x="46" y="76" width="6" height="24" rx="2" />
        <rect x="10" y="82" width="46" height="5" rx="2" />
        <rect x="10" y="92" width="46" height="5" rx="2" />
      </g>
      {/* Blooming Meadow Flowers */}
      <circle cx="38" cy="116" r="4.5" fill="#FFFFFF" />
      <circle cx="38" cy="116" r="2" fill="#FACC15" />
      <circle cx="184" cy="118" r="4.5" fill="#F9A8D4" />
      <circle cx="184" cy="118" r="2" fill="#FEF08A" />
    </svg>
  );
}

export function DragSortEngine({
  title,
  rounds,
  audio,
  language = 'en',
  onComplete,
  onBack,
}: DragSortEngineProps) {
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
        window.setTimeout(() => setSquishZoneId((curr) => (curr === zoneId ? null : curr)), 460);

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

  useEffect(() => {
    if (!dragging) {
      setHoveredZoneId(null);
      return;
    }
    const zones = document.querySelectorAll<HTMLElement>('[data-drop-zone]');
    let found: string | null = null;
    for (const el of zones) {
      const r = el.getBoundingClientRect();
      if (dragging.x >= r.left && dragging.x <= r.right && dragging.y >= r.top && dragging.y <= r.bottom) {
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
  const remainingItems = round.items.filter((i) => !placedMap[i.id]);
  const draggedItem = dragging ? round.items.find((i) => i.id === dragging.itemId) : null;

  const renderHabitatZone = (zone: DragZone) => {
    const zoneItems = round.items.filter((i) => placedMap[i.id] === zone.id);
    const isHint = hintZoneId === zone.id;
    const isHovered = hoveredZoneId === zone.id;
    const isSquishing = squishZoneId === zone.id;
    const style = getHabitatStyle(zone.id);
    const spTick = sparkleByZone[zone.id] ?? 0;

    return (
      <button
        key={zone.id}
        type="button"
        data-drop-zone={zone.id}
        data-testid={`drop-zone-${zone.id}`}
        data-habitat-theme={style.theme}
        data-hint={isHint ? 'true' : undefined}
        onClick={() => {
          if (!roundSolved) handleZoneClick(zone.id);
        }}
        style={{
          background: style.bg,
          borderColor: isHovered || selectedId ? '#FFD447' : style.border,
          boxShadow: `0 6px 0 ${style.border}`,
        }}
        className={`relative min-h-[175px] sm:min-h-[195px] rounded-[28px] border-[3.5px] p-3 flex flex-col items-center justify-between gap-2 overflow-hidden transition-transform duration-200 ${
          isHovered ? 'scale-[1.04]' : selectedId ? 'scale-[1.02]' : ''
        } ${isSquishing ? 'anim-squish' : ''} ${isHint ? 'anim-hint' : ''}`}
      >
        <HabitatBackdropSvg theme={style.theme} />

        {/* Sparkle Celebration on Catch */}
        {spTick > 0 && (
          <div key={spTick} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 z-30">
            {SPARKLES.map((s, idx) => (
              <div
                key={idx}
                className="absolute anim-sparkle"
                style={{ ['--sx' as string]: s.sx, ['--sy' as string]: s.sy }}
              >
                <StarIcon filled className="w-5 h-5" />
              </div>
            ))}
          </div>
        )}

        {/* Zone Header Pill */}
        <div
          className="relative z-10 flex items-center gap-2 px-3 py-1 rounded-full shadow-md border-2 border-white/80"
          style={{ background: style.labelBg, color: style.labelText }}
        >
          {zone.badgeText ? (
            <span className="text-base font-extrabold">{zone.badgeText}</span>
          ) : zone.assetKey ? (
            <div className="w-7 h-7 rounded-full bg-white p-0.5 overflow-hidden">
              <AssetArtwork assetKey={zone.assetKey} alt={zone.label} />
            </div>
          ) : null}
          <span className="text-xs sm:text-sm font-extrabold">{zone.label}</span>
        </div>

        {/* Placed Residents Inside Habitat */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 min-h-[68px]">
          {zoneItems.length === 0 ? (
            <span className="px-3 py-1 rounded-full bg-white/85 text-[11px] font-extrabold text-slate-700 shadow-sm">
              {selectedId ? gCopy.tapToPlace : gCopy.dropHere}
            </span>
          ) : (
            zoneItems.map((it) => (
              <div
                key={it.id}
                className="w-16 h-16 rounded-full bg-white border-[2.5px] border-emerald-400 p-1.5 shadow-lg anim-pop"
              >
                <AssetArtwork assetKey={it.assetKey} alt={it.label} />
              </div>
            ))
          )}
        </div>
      </button>
    );
  };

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
      {/* Clean Screen 3 Centered Heading */}
      <div className="text-center px-1">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E2430] leading-tight">
          {round.promptTitle}
        </h2>
        <p className="text-xs sm:text-sm font-semibold text-[#6E6256] mt-0.5">
          {round.promptSubtitle}
        </p>
      </div>

      {/* Living Split-World Habitat Zones */}
      <div className={`grid gap-3 ${round.zones.length === 1 ? 'grid-cols-1 max-w-md mx-auto w-full' : 'grid-cols-2'}`}>
        {round.zones.map(renderHabitatZone)}
      </div>

      {/* Clean Cream Inset Tray for Draggable Toy Tiles */}
      <div className="rounded-[24px] bg-[#FFF4D2]/75 p-3 flex flex-wrap items-center justify-center gap-3 touch-none">
        {remainingItems.map((item, idx) => {
          const isSelected = selectedId === item.id;
          const isDragging = dragging?.itemId === item.id;
          const isWobble = wobbleId === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onPointerDown={(e) => {
                if (!roundSolved) handleItemPointerDown(item.id, e);
              }}
              onClick={() => {
                if (!roundSolved) handleItemClick(item.id);
              }}
              style={{ boxShadow: '0 5px 0 #D9A234', animationDelay: `${idx * 0.4}s` }}
              className={`touch-none min-w-[88px] min-h-[96px] rounded-[26px] bg-[#FFFDF7] border-[3px] p-2 flex flex-col items-center justify-center gap-1 transition cursor-grab active:cursor-grabbing ${
                isSelected ? 'border-[#EA580C] ring-4 ring-amber-300/80 -translate-y-1.5 scale-105' : 'border-[#E8C06A] anim-bubble'
              } ${isDragging ? 'opacity-30' : ''} ${isWobble ? 'anim-wobble' : ''}`}
            >
              <div className="w-14 h-14 pointer-events-none">
                <AssetArtwork assetKey={item.assetKey} alt={item.label} />
              </div>
              <span className="text-xs font-extrabold text-[#1E293B] pointer-events-none">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Floating Tilted Drag Ghost */}
      {dragging && draggedItem && (
        <div
          className="fixed pointer-events-none z-50 w-20 h-20 rounded-full bg-[#FFFDF7] border-[3px] border-[#F5B538] p-2 shadow-2xl"
          style={{
            left: dragging.x,
            top: dragging.y,
            transform: 'translate(-50%, -50%) scale(1.14) rotate(6deg)',
          }}
        >
          <AssetArtwork assetKey={draggedItem.assetKey} alt={draggedItem.label} />
        </div>
      )}
    </PlayChrome>
  );
}
