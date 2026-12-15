import { useEffect, useRef, useState } from 'react';
import type { BubblePopRound, Language } from '../types/kinffun';
import type { AudioManager } from '../audio/AudioManager';
import { UI_COPY } from '../i18n/translations';
import { PlayChrome } from '../components/PlayChrome';
import { StarIcon } from '../components/HudIcons';
import { scheduleAdvanceAfterPraise } from './scheduleAdvanceAfterPraise';

export interface BubblePopEngineProps {
  title: string;
  rounds: BubblePopRound[];
  audio: AudioManager;
  language?: Language;
  onComplete: (starsEarned: number) => void;
  onBack: () => void;
}

const POP_SPARKLES = [
  { sx: '-32px', sy: '-28px' },
  { sx: '0px', sy: '-42px' },
  { sx: '32px', sy: '-28px' },
  { sx: '-24px', sy: '22px' },
  { sx: '24px', sy: '22px' },
];

export function BubblePopEngine({
  title,
  rounds,
  audio,
  language = 'en',
  onComplete,
  onBack,
}: BubblePopEngineProps) {
  const gCopy = UI_COPY[language].game;
  const [roundIdx, setRoundIdx] = useState(0);
  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState('');

  const cancelAdvanceRef = useRef<(() => void) | null>(null);
  const round = rounds[roundIdx];

  useEffect(() => {
    if (!round) return;
    setPoppedIds([]);
    setMisses(0);
    setWobbleId(null);
    setSolved(false);
    setFeedback(gCopy.bubbleHint);
    void audio.play(round.promptAudioKey);
  }, [roundIdx, round, audio, gCopy.bubbleHint]);

  useEffect(() => {
    return () => {
      cancelAdvanceRef.current?.();
      audio.stop();
    };
  }, [audio]);

  if (!round) return null;

  const totalTargets = round.bubbles.filter((b) => b.isTarget).length;

  const handlePop = (bubbleId: string, isTarget: boolean) => {
    if (solved || poppedIds.includes(bubbleId)) return;

    if (isTarget) {
      const nextPopped = [...poppedIds, bubbleId];
      setPoppedIds(nextPopped);
      setMisses(0);
      audio.playSfx('pop');
      audio.playSfx('correct');

      const remaining = totalTargets - nextPopped.length;
      if (remaining <= 0) {
        setSolved(true);
        setFeedback(gCopy.bubbleDone(round.targetValue));
        cancelAdvanceRef.current?.();
        cancelAdvanceRef.current = scheduleAdvanceAfterPraise(audio, () => {
          if (roundIdx + 1 >= rounds.length) {
            onComplete(rounds.length);
          } else {
            setRoundIdx((i) => i + 1);
          }
        });
      } else {
        setFeedback(gCopy.bubbleFoundOne(remaining));
      }
    } else {
      const nextMisses = misses + 1;
      setMisses(nextMisses);
      setWobbleId(bubbleId);
      audio.playSfx('wobble');
      window.setTimeout(() => setWobbleId((curr) => (curr === bubbleId ? null : curr)), 380);
      if (nextMisses >= 2) {
        setFeedback(gCopy.bubbleGlow);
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
        setFeedback(gCopy.bubbleGlow);
        void audio.play('hint.look_glow');
      }}
      feedbackText={feedback}
    >
      <div className="flex flex-col gap-3">
        {/* Prompt Header with Bold Number / Sum Pill */}
        <div className="flex items-center gap-3 bg-white/95 rounded-[22px] px-4 py-2.5 border-2 border-[#BAE6FD] shadow-sm">
          <div className="candy-tile candy-blue min-w-[54px] h-12 px-3 rounded-2xl flex items-center justify-center text-xl sm:text-2xl font-extrabold text-white shrink-0">
            {round.targetPromptBadge}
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

        {/* Sunny Pastel Bath-Time Soap Bubble Stage */}
        <div
          data-testid="bubble-stage"
          className="relative w-full h-[270px] sm:h-[300px] rounded-[26px] overflow-hidden border-[3px] border-[#7DD3FC] select-none"
          style={{
            background: 'linear-gradient(180deg, #E0F7FF 0%, #BAE6FD 72%, #7DD3FC 72%, #38BDF8 100%)',
          }}
        >
          {/* Decorative Tile Grid & Cozy Foam Bathtub SVG */}
          <svg
            aria-hidden="true"
            viewBox="0 0 500 280"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {/* Subtle Bathroom Tile Lines */}
            <g stroke="#FFFFFF" strokeWidth="1.5" opacity="0.35">
              <line x1="0" y1="65" x2="500" y2="65" />
              <line x1="0" y1="130" x2="500" y2="130" />
              <line x1="125" y1="0" x2="125" y2="200" />
              <line x1="250" y1="0" x2="250" y2="200" />
              <line x1="375" y1="0" x2="375" y2="200" />
            </g>
            {/* Fluffy White Soap Foam Clouds at Bottom */}
            <g fill="#FFFFFF" opacity="0.92">
              <circle cx="55" cy="240" r="34" />
              <circle cx="115" cy="248" r="40" />
              <circle cx="190" cy="242" r="38" />
              <circle cx="265" cy="250" r="42" />
              <circle cx="345" cy="242" r="36" />
              <circle cx="425" cy="248" r="40" />
              <circle cx="478" cy="244" r="30" />
            </g>
          </svg>

          {/* Uniform-Size Glossy Floating Soap Bubbles (identical size so size never leaks answer!) */}
          {round.bubbles.map((bubble, idx) => {
            const isPopped = poppedIds.includes(bubble.id);
            const showHint = misses >= 2 && bubble.isTarget && !isPopped && !solved;
            const isWobble = wobbleId === bubble.id;

            return (
              <div
                key={bubble.id}
                style={{
                  left: `${bubble.xPct}%`,
                  top: `${bubble.yPct}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-20"
              >
                {isPopped ? (
                  <div
                    data-testid={`bubble-popped-${bubble.id}`}
                    aria-hidden="true"
                    className="relative w-[72px] h-[72px] flex items-center justify-center pointer-events-none"
                  >
                    {POP_SPARKLES.map((s, sIdx) => (
                      <span
                        key={sIdx}
                        className="absolute anim-sparkle"
                        style={{ ['--sx' as string]: s.sx, ['--sy' as string]: s.sy }}
                      >
                        <StarIcon filled className="w-4 h-4" />
                      </span>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    data-testid={`bubble-item-${bubble.id}`}
                    data-is-target={bubble.isTarget ? 'true' : 'false'}
                    data-hint={showHint ? 'true' : undefined}
                    aria-label={`Bubble ${bubble.label}`}
                    onClick={() => handlePop(bubble.id, bubble.isTarget)}
                    style={{
                      animationDelay: `${idx * 0.35}s`,
                      background: `radial-gradient(circle at 30% 26%, rgba(255,255,255,0.96) 0%, ${bubble.tintHex}55 46%, ${bubble.tintHex}CC 100%)`,
                      boxShadow:
                        'inset 0 4px 10px rgba(255,255,255,0.85), inset 0 -6px 12px rgba(30,60,110,0.16), 0 8px 18px rgba(14,116,144,0.2)',
                    }}
                    className={`w-[72px] h-[72px] rounded-full border-[3px] border-white/95 flex items-center justify-center text-2xl font-extrabold text-[#1E2430] cursor-pointer transition-transform active:scale-90 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                      isWobble ? 'anim-wobble' : 'anim-bubble'
                    } ${showHint ? 'anim-hint ring-4 ring-amber-300' : ''}`}
                  >
                    {/* Crisp Glossy Bubble Highlight Specular */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2.5 left-3.5 w-4 h-2.5 rounded-full bg-white/85 -rotate-12"
                    />
                    <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
                      {bubble.label}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom 3-Slot Popped Counter */}
        <div
          data-testid="bubble-slots"
          className="flex items-center justify-center gap-3 pt-0.5"
        >
          {Array.from({ length: totalTargets }, (_, slotIdx) => {
            const filled = slotIdx < poppedIds.length;
            return (
              <div
                key={slotIdx}
                className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl font-extrabold transition-all ${
                  filled
                    ? 'candy-tile candy-green text-white anim-pop'
                    : 'border-[3px] border-dashed border-sky-400 bg-white/80 text-sky-400'
                }`}
              >
                {filled ? round.targetValue : '?'}
              </div>
            );
          })}
        </div>
      </div>
    </PlayChrome>
  );
}
