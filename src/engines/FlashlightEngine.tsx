import { useEffect, useRef, useState } from 'react';
import type { FlashlightFindRound, Language } from '../types/kinffun';
import type { AudioManager } from '../audio/AudioManager';
import { UI_COPY } from '../i18n/translations';
import { PlayChrome } from '../components/PlayChrome';
import { AssetArtwork } from '../components/AssetArtwork';
import { StarIcon } from '../components/HudIcons';
import { scheduleAdvanceAfterPraise } from './scheduleAdvanceAfterPraise';

export interface FlashlightEngineProps {
  title: string;
  rounds: FlashlightFindRound[];
  audio: AudioManager;
  language?: Language;
  onComplete: (starsEarned: number) => void;
  onBack: () => void;
}

const SPARKLES = [
  { sx: '-34px', sy: '-32px' },
  { sx: '0px', sy: '-46px' },
  { sx: '34px', sy: '-32px' },
  { sx: '-22px', sy: '-42px' },
  { sx: '22px', sy: '-42px' },
];

export function FlashlightEngine({
  title,
  rounds,
  audio,
  language = 'en',
  onComplete,
  onBack,
}: FlashlightEngineProps) {
  const gCopy = UI_COPY[language].game;
  const [roundIdx, setRoundIdx] = useState(0);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [beamPos, setBeamPos] = useState({ xPct: 50, yPct: 48 });
  const [feedback, setFeedback] = useState('');
  const [roomLit, setRoomLit] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cancelAdvanceRef = useRef<(() => void) | null>(null);

  const round = rounds[roundIdx];

  useEffect(() => {
    if (!round) return;
    setFoundIds([]);
    setMisses(0);
    setWobbleId(null);
    setRoomLit(false);
    setBeamPos({ xPct: 50, yPct: 48 });
    setFeedback(gCopy.flashlightHint);
    void audio.play(round.promptAudioKey);
  }, [roundIdx, round, audio, gCopy.flashlightHint]);

  useEffect(() => {
    return () => {
      cancelAdvanceRef.current?.();
      audio.stop();
    };
  }, [audio]);

  if (!round) return null;

  const totalTargets = round.targets.filter((t) => t.isTarget).length;

  const updateBeamFromClient = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPct = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(6, Math.min(94, ((clientY - rect.top) / rect.height) * 100));
    setBeamPos({ xPct, yPct });
  };

  const handleTargetTap = (targetId: string, isTarget: boolean, xPct: number, yPct: number) => {
    if (roomLit || foundIds.includes(targetId)) return;
    // Always aim the warm torch directly at where the child tapped (great on touch screens!)
    setBeamPos({ xPct, yPct });

    if (isTarget) {
      const nextFound = [...foundIds, targetId];
      setFoundIds(nextFound);
      setMisses(0);
      audio.playSfx('correct');

      const remaining = totalTargets - nextFound.length;
      if (remaining <= 0) {
        setRoomLit(true);
        setFeedback(gCopy.flashlightLit(round.targetDisplay, round.clueWord));
        cancelAdvanceRef.current?.();
        cancelAdvanceRef.current = scheduleAdvanceAfterPraise(audio, () => {
          if (roundIdx + 1 >= rounds.length) {
            onComplete(rounds.length);
          } else {
            setRoundIdx((i) => i + 1);
          }
        });
      } else {
        setFeedback(gCopy.flashlightFoundOne(remaining));
      }
    } else {
      const nextMisses = misses + 1;
      setMisses(nextMisses);
      setWobbleId(targetId);
      audio.playSfx('wobble');
      window.setTimeout(() => setWobbleId((curr) => (curr === targetId ? null : curr)), 380);
      if (nextMisses >= 2) {
        setFeedback(gCopy.flashlightGlow);
        void audio.play('hint.look_glow');
      } else {
        setFeedback(gCopy.tryAgain);
      }
    }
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
        setFeedback(gCopy.flashlightGlow);
        void audio.play('hint.look_glow');
      }}
      feedbackText={feedback}
    >
      <div className="flex flex-col gap-3">
        {/* Compact Prompt Row with Target Letter Badge & Clue Picture */}
        <div className="flex items-center justify-between gap-3 bg-white/95 rounded-[22px] px-3.5 py-2.5 border-2 border-[#E9D7A8] shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="candy-tile candy-purple w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-extrabold text-white shrink-0">
              {round.targetDisplay}
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-[#1E2430] leading-tight">
                {round.promptTitle}
              </h2>
              <p className="text-[11px] sm:text-xs font-semibold text-[#6E6256] truncate">
                {round.promptSubtitle}
              </p>
            </div>
          </div>

          <div className="w-12 h-12 rounded-2xl bg-[#FFF7E2] p-1 border border-amber-200 shrink-0 overflow-hidden">
            <AssetArtwork
              assetKey={round.clueAssetKey}
              alt={round.clueWord}
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
        </div>

        {/* Interactive Cozy Bedroom Flashlight Stage */}
        <div
          ref={stageRef}
          data-testid="flashlight-stage"
          data-room-lit={roomLit ? 'true' : 'false'}
          onPointerMove={(e) => updateBeamFromClient(e.clientX, e.clientY)}
          onPointerDown={(e) => updateBeamFromClient(e.clientX, e.clientY)}
          className="relative w-full h-[270px] sm:h-[300px] rounded-[26px] overflow-hidden border-[3px] border-[#312E81] select-none touch-none transition-colors duration-500"
          style={{
            background: roomLit
              ? 'linear-gradient(180deg, #FFF3B0 0%, #FFE28A 62%, #D99B52 62%, #B87933 100%)'
              : 'linear-gradient(180deg, #1E1B4B 0%, #312E81 62%, #3B2848 62%, #261830 100%)',
          }}
        >
          {/* Cozy Bedroom Backdrop SVG (Window, Moon, Bookshelf, Lamp, Bed) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 500 280"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {/* Bedroom Window */}
            <rect x="195" y="22" width="110" height="82" rx="14" fill={roomLit ? '#93C5FD' : '#0F172A'} stroke="#E2C391" strokeWidth="6" />
            <line x1="250" y1="22" x2="250" y2="104" stroke="#E2C391" strokeWidth="4" />
            <line x1="195" y1="63" x2="305" y2="63" stroke="#E2C391" strokeWidth="4" />
            <circle cx="222" cy="44" r="10" fill={roomLit ? '#FDE047' : '#FEF08A'} />
            <circle cx="276" cy="42" r="2.5" fill="#FFF" opacity="0.8" />
            <circle cx="288" cy="54" r="2" fill="#FFF" opacity="0.7" />

            {/* Bookshelf on Left */}
            <rect x="26" y="102" width="96" height="84" rx="8" fill="#8B5A2B" />
            <rect x="34" y="112" width="14" height="26" rx="2" fill="#F472B6" />
            <rect x="52" y="116" width="12" height="22" rx="2" fill="#60A5FA" />
            <rect x="68" y="110" width="15" height="28" rx="2" fill="#FACC15" />
            <rect x="32" y="140" width="84" height="5" fill="#6B3F1A" />
            <rect x="38" y="150" width="18" height="24" rx="2" fill="#34D399" />
            <rect x="62" y="152" width="14" height="22" rx="2" fill="#A78BFA" />

            {/* Cozy Bed on Right */}
            <rect x="345" y="142" width="132" height="62" rx="12" fill="#7C3AED" />
            <rect x="355" y="132" width="44" height="22" rx="10" fill="#FEF9C3" />
            <rect x="345" y="176" width="132" height="28" rx="8" fill="#92400E" />

            {/* Nightstand + Bedroom Lamp that lights up on solve */}
            <rect x="148" y="146" width="52" height="52" rx="8" fill="#9A5B25" />
            <rect x="171" y="128" width="6" height="18" fill="#D97706" />
            <path d="M 154 128 L 194 128 L 186 106 L 162 106 Z" fill={roomLit ? '#FEF08A' : '#94A3B8'} />
            {roomLit && (
              <circle cx="174" cy="116" r="46" fill="#FEF08A" opacity="0.45" />
            )}

            {/* Soft Oval Rug */}
            <ellipse cx="255" cy="236" rx="135" ry="26" fill={roomLit ? '#FCA5A5' : '#4C1D95'} opacity="0.65" />
          </svg>

          {/* Darkness Veil with Warm Radial Flashlight Cutout (dissolves when room lights up) */}
          {!roomLit && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-500"
              style={{
                background: `radial-gradient(circle 92px at ${beamPos.xPct}% ${beamPos.yPct}%, rgba(255, 244, 184, 0.22) 0%, rgba(255, 232, 130, 0.08) 42%, rgba(12, 10, 34, 0.86) 76%, rgba(10, 8, 28, 0.94) 100%)`,
              }}
            />
          )}

          {/* Hidden Letter Targets (genuinely dim outside flashlight beam; glow when hint active) */}
          {round.targets.map((target) => {
            const isFound = foundIds.includes(target.id);
            const showHint = misses >= 2 && target.isTarget && !isFound && !roomLit;
            const isWobble = wobbleId === target.id;
            const dist = Math.hypot(target.xPct - beamPos.xPct, target.yPct - beamPos.yPct);
            const inBeam = roomLit || isFound || dist < 24;

            return (
              <button
                key={target.id}
                type="button"
                data-testid={`flashlight-target-${target.id}`}
                data-is-target={target.isTarget ? 'true' : 'false'}
                data-found={isFound ? 'true' : 'false'}
                data-hint={showHint ? 'true' : undefined}
                aria-label={`Letter ${target.label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleTargetTap(target.id, target.isTarget, target.xPct, target.yPct);
                }}
                style={{
                  left: `${target.xPct}%`,
                  top: `${target.yPct}%`,
                  transform: 'translate(-50%, -50%)',
                  opacity: isFound ? 0.35 : inBeam || showHint ? 1 : 0.08,
                }}
                className={`absolute z-20 w-[62px] h-[62px] rounded-[20px] flex items-center justify-center text-2xl font-extrabold transition-opacity duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                  isFound
                    ? 'bg-emerald-400/80 text-white scale-90 pointer-events-none'
                    : showHint
                      ? 'candy-tile candy-amber text-[#5A2606] anim-hint ring-4 ring-amber-300'
                      : 'bg-[#FFFDF5] text-[#1E2430] border-[3px] border-[#FDE68A] shadow-[0_6px_16px_rgba(255,215,90,0.45)]'
                }`}
              >
                <span className={isWobble ? 'anim-wobble inline-block' : 'inline-block'}>
                  {target.label}
                </span>

                {isFound && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2"
                  >
                    {SPARKLES.map((s, sIdx) => (
                      <span
                        key={sIdx}
                        className="absolute anim-sparkle"
                        style={{ ['--sx' as string]: s.sx, ['--sy' as string]: s.sy }}
                      >
                        <StarIcon filled className="w-4 h-4" />
                      </span>
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom 3-Slot Letter Collection Tray */}
        <div
          data-testid="flashlight-slots"
          className="flex items-center justify-center gap-3 pt-0.5"
        >
          {Array.from({ length: totalTargets }, (_, slotIdx) => {
            const filledId = foundIds[slotIdx];
            const filledTarget = filledId
              ? round.targets.find((t) => t.id === filledId)
              : null;

            return (
              <div
                key={slotIdx}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-extrabold transition-all ${
                  filledTarget
                    ? 'candy-tile candy-green text-white anim-pop'
                    : 'border-[3px] border-dashed border-amber-400/90 bg-white/75 text-amber-400'
                }`}
              >
                {filledTarget ? filledTarget.label : '?'}
              </div>
            );
          })}
        </div>
      </div>
    </PlayChrome>
  );
}
