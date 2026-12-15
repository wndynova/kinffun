import { useEffect, useState, useCallback, useRef } from 'react';
import type { AvatarId, Language, PatternRound, PatternTile } from '../types/kinffun';
import type { AudioManager } from '../audio/AudioManager';
import { UI_COPY } from '../i18n/translations';
import { PlayChrome } from '../components/PlayChrome';
import { AssetArtwork } from '../components/AssetArtwork';
import { StarIcon } from '../components/HudIcons';
import { usePointerDrag } from './usePointerDrag';
import { scheduleAdvanceAfterPraise } from './scheduleAdvanceAfterPraise';

export interface PatternEngineProps {
  title: string;
  rounds: PatternRound[];
  audio: AudioManager;
  language?: Language;
  avatarId?: AvatarId;
  onComplete: (starsEarned: number) => void;
  onBack: () => void;
}

const BRIDGE_SPARKLES = [
  { sx: '-40px', sy: '-36px' },
  { sx: '0px', sy: '-50px' },
  { sx: '40px', sy: '-36px' },
  { sx: '-24px', sy: '-46px' },
  { sx: '24px', sy: '-46px' },
];

function TileContent({ tile }: { tile: PatternTile }) {
  if (tile.assetKey) {
    return (
      <AssetArtwork
        assetKey={tile.assetKey}
        alt={tile.label}
        className="w-10 h-10 sm:w-12 sm:h-12 object-contain pointer-events-none"
      />
    );
  }
  return (
    <span className="text-2xl sm:text-3xl font-extrabold text-[#141414] pointer-events-none">
      {tile.numberText}
    </span>
  );
}

export function PatternEngine({
  title,
  rounds,
  audio,
  language = 'en',
  avatarId = 'explorer_avatar',
  onComplete,
  onBack,
}: PatternEngineProps) {
  const gCopy = UI_COPY[language].game;
  const [roundIdx, setRoundIdx] = useState(0);
  const [misses, setMisses] = useState(0);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [solvedTile, setSolvedTile] = useState<PatternTile | null>(null);
  const [isHoveringGap, setIsHoveringGap] = useState(false);
  const [feedback, setFeedback] = useState('');
  const cancelAdvanceRef = useRef<(() => void) | null>(null);

  const round = rounds[roundIdx];

  useEffect(() => {
    if (!round) return;
    setMisses(0);
    setWobbleId(null);
    setSolvedTile(null);
    setFeedback(gCopy.patternHint);
    void audio.play(round.promptAudioKey);
  }, [roundIdx, round, audio, gCopy.patternHint]);

  useEffect(() => {
    return () => {
      cancelAdvanceRef.current?.();
      audio.stop();
    };
  }, [audio]);

  const tryOption = useCallback(
    (optionId: string) => {
      if (!round || solvedTile) return;
      const opt = round.options.find((o) => o.id === optionId);
      if (!opt) return;

      if (opt.isCorrect) {
        setSolvedTile(opt);
        setFeedback(gCopy.patternFixed);
        audio.playSfx('correct');
        cancelAdvanceRef.current?.();
        cancelAdvanceRef.current = scheduleAdvanceAfterPraise(audio, () => {
          if (roundIdx + 1 >= rounds.length) {
            onComplete(rounds.length);
          } else {
            setRoundIdx((i) => i + 1);
          }
        });
      } else {
        const nextMisses = misses + 1;
        setMisses(nextMisses);
        setWobbleId(optionId);
        audio.playSfx('wobble');
        window.setTimeout(() => setWobbleId((curr) => (curr === optionId ? null : curr)), 380);
        if (nextMisses >= 2) {
          setFeedback(gCopy.patternGlow);
          void audio.play('hint.look_glow');
        } else {
          setFeedback(gCopy.patternTry);
          void audio.play('hint.try_again');
        }
      }
    },
    [round, solvedTile, misses, audio, roundIdx, rounds.length, onComplete, gCopy]
  );

  const { dragging, handleItemPointerDown, consumeSuppressedClick } = usePointerDrag({
    onDropInZone: (itemId, zoneId) => {
      if (zoneId === 'pattern-gap') tryOption(itemId);
    },
  });

  useEffect(() => {
    if (!dragging) {
      setIsHoveringGap(false);
      return;
    }
    const gap = document.querySelector<HTMLElement>('[data-drop-zone="pattern-gap"]');
    if (!gap) return;
    const r = gap.getBoundingClientRect();
    setIsHoveringGap(
      dragging.x >= r.left && dragging.x <= r.right && dragging.y >= r.top && dragging.y <= r.bottom
    );
  }, [dragging]);

  if (!round) return null;

  const draggedOption = dragging ? round.options.find((o) => o.id === dragging.itemId) : null;
  const isCrossing = Boolean(solvedTile);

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
        setFeedback(gCopy.patternGlow);
        void audio.play('hint.look_glow');
      }}
      feedbackText={feedback}
    >
      {/* Scenic River Crossing Bridge Stage */}
      <div
        className="relative rounded-[24px] border border-[#EED9A4]/80 shadow-inner overflow-hidden flex flex-col justify-between min-h-[410px] sm:min-h-[445px] p-3.5 sm:p-4 gap-3"
        style={{
          background: 'linear-gradient(180deg, #98DDFF 0%, #DAF4FF 52%, #2BB3E8 52%, #188CC4 100%)',
        }}
      >
        {/* Drifting Clouds */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 140"
          preserveAspectRatio="none"
          className="absolute top-0 inset-x-0 w-full h-32 pointer-events-none opacity-85"
        >
          <g className="anim-cloud" fill="#FFFFFF">
            <ellipse cx="95" cy="44" rx="42" ry="18" />
            <circle cx="80" cy="34" r="18" />
            <circle cx="108" cy="32" r="22" />
          </g>
          <g className="anim-cloud" style={{ animationDelay: '2.2s' }} fill="#FFFFFF" opacity="0.9">
            <ellipse cx="490" cy="52" rx="46" ry="18" />
            <circle cx="476" cy="40" r="20" />
            <circle cx="506" cy="38" r="22" />
          </g>
        </svg>

        {/* Animated Sparkling River Waves & Green Riverbanks */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 220"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-56 pointer-events-none"
        >
          <g className="anim-wave" fill="none" stroke="#9BE8FF" strokeWidth="4" strokeLinecap="round" opacity="0.65">
            <path d="M 20 82 Q 60 72 100 82 T 180 82 T 260 82 T 340 82 T 420 82 T 500 82 T 580 82" />
            <path d="M 40 120 Q 80 110 120 120 T 200 120 T 280 120 T 360 120 T 440 120 T 520 120 T 600 120" />
          </g>
          {/* Left & Right Green Riverbanks */}
          <path d="M 0 36 Q 60 24 88 72 L 0 92 Z" fill="#63C756" />
          <path d="M 600 36 Q 540 24 512 72 L 600 92 Z" fill="#63C756" />
          {/* Foreground Meadow Shelf for Candidate Tiles */}
          <path d="M 0 132 Q 300 112 600 132 L 600 220 L 0 220 Z" fill="#6FD160" />
        </svg>

        {/* Prompt Pill */}
        <div className="relative z-20 mx-auto max-w-lg w-full bg-white/92 backdrop-blur-sm rounded-[22px] px-4 py-2 border-2 border-[#F5B538] shadow text-center">
          <h2 className="text-base sm:text-lg font-extrabold text-[#141414]">{round.promptTitle}</h2>
          <p className="text-[11px] sm:text-xs font-bold text-[#8D430C] mt-0.5">
            {round.promptSubtitle}
          </p>
        </div>

        {/* Explorer Crossing Track + Wooden Stepping-Stone Bridge */}
        <div className="relative z-20 my-auto pt-8 pb-2">
          {/* Animated Explorer Buddy Crossing the Bridge on Solve */}
          <div className="relative h-14 w-full max-w-xl mx-auto mb-1">
            <div
              data-testid="bridge-walker"
              data-crossing={isCrossing ? 'true' : 'false'}
              className="absolute top-0 transition-all duration-700 ease-in-out"
              style={{ left: isCrossing ? '86%' : '6%', transform: 'translateX(-50%)' }}
            >
              <div className={`relative w-14 h-14 rounded-full p-1 gold-btn overflow-hidden shadow-xl ${isCrossing ? 'anim-hop' : 'anim-bubble'}`}>
                <AssetArtwork
                  assetKey={avatarId}
                  alt="Explorer crossing bridge"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              {isCrossing && (
                <div className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2">
                  {BRIDGE_SPARKLES.map((s, idx) => (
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
            </div>
          </div>

          {/* Wooden Bridge Beams + Stepping-Stone Pattern Sequence */}
          <div
            className="relative rounded-[26px] border-[3px] border-[#8D430C] px-3 py-3.5 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 shadow-xl"
            style={{
              background: 'linear-gradient(180deg, #E5A65A 0%, #B96D24 100%)',
              boxShadow: '0 7px 0 #7C3707, 0 12px 18px rgba(10,50,90,0.28)',
            }}
          >
            {round.sequence.map((tile, idx) =>
              tile ? (
                <div
                  key={`${tile.id}-${idx}`}
                  className="w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-2xl border-2 border-white/90 flex items-center justify-center shadow-md"
                  style={{ background: tile.colorHex }}
                >
                  <TileContent tile={tile} />
                </div>
              ) : (
                <div
                  key={`gap-${idx}`}
                  data-drop-zone="pattern-gap"
                  className={`relative w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-2xl border-[3px] border-dashed flex items-center justify-center transition-all ${
                    solvedTile
                      ? 'border-emerald-400 bg-emerald-50 anim-pop scale-105'
                      : isHoveringGap
                        ? 'border-[#FFD447] bg-[#FFF8DB] scale-110'
                        : 'border-[#FFF4C2] bg-amber-950/30 animate-pulse'
                  }`}
                >
                  {solvedTile ? (
                    <TileContent tile={solvedTile} />
                  ) : (
                    <span className="text-2xl font-extrabold text-[#FFF4C2]">?</span>
                  )}
                </div>
              )
            )}
          </div>
        </div>

        {/* Candidate Tiles — Glossy Candy-3D Squircle Buttons (Screen 3 Style) */}
        <div className="relative z-20 grid grid-cols-3 gap-3 touch-none">
          {round.options.map((opt, idx) => {
            const showHint = misses >= 2 && opt.isCorrect && !solvedTile;
            const isWobble = wobbleId === opt.id;
            const candyClasses = ['candy-pink', 'candy-blue', 'candy-purple'] as const;
            const candyClass = candyClasses[idx % candyClasses.length];
            return (
              <button
                key={opt.id}
                type="button"
                aria-label={opt.label}
                data-hint={showHint ? 'true' : undefined}
                onPointerDown={(e) => handleItemPointerDown(opt.id, e)}
                onClick={() => {
                  if (!consumeSuppressedClick()) tryOption(opt.id);
                }}
                className={`candy-tile ${candyClass} touch-none min-h-[92px] sm:min-h-[104px] rounded-[20px] p-2.5 flex flex-col items-center justify-center gap-1 cursor-grab active:cursor-grabbing ${
                  isWobble ? 'anim-wobble' : ''
                } ${showHint ? 'anim-hint ring-4 ring-amber-300' : ''}`}
              >
                <div className="w-12 h-12 rounded-xl bg-white/95 flex items-center justify-center shadow-inner">
                  <TileContent tile={opt} />
                </div>
                <span className="text-xs font-extrabold text-white drop-shadow-sm">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {dragging && draggedOption && (
        <div
          className="fixed pointer-events-none z-50 w-20 h-20 rounded-2xl border-[3px] border-[#F5B538] flex items-center justify-center shadow-2xl"
          style={{
            left: dragging.x,
            top: dragging.y,
            background: draggedOption.colorHex,
            transform: 'translate(-50%, -50%) scale(1.12) rotate(5deg)',
          }}
        >
          <TileContent tile={draggedOption} />
        </div>
      )}
    </PlayChrome>
  );
}
