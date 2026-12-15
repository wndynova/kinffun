import { useEffect, useState, useCallback, useRef, useId } from 'react';
import type { CountFeedRound, Language } from '../types/kinffun';
import type { AudioManager } from '../audio/AudioManager';
import { UI_COPY } from '../i18n/translations';
import { PlayChrome } from '../components/PlayChrome';
import { AssetArtwork } from '../components/AssetArtwork';
import { CheckIcon, StarIcon } from '../components/HudIcons';
import { usePointerDrag } from './usePointerDrag';
import { scheduleAdvanceAfterPraise } from './scheduleAdvanceAfterPraise';

export interface CountDragEngineProps {
  title: string;
  rounds: CountFeedRound[];
  audio: AudioManager;
  language?: Language;
  onComplete: (starsEarned: number) => void;
  onBack: () => void;
}

type BunnyMood = 'hungry' | 'excited' | 'munching' | 'full' | 'happy';

const SPARKLES = [
  { sx: '-44px', sy: '-36px' },
  { sx: '0px', sy: '-52px' },
  { sx: '44px', sy: '-36px' },
  { sx: '-32px', sy: '-50px' },
  { sx: '32px', sy: '-50px' },
];

interface AnimatedBunnyProps {
  mood: BunnyMood;
  sparkleTick: number;
  bubbleText: string;
}

function AnimatedBunny({ mood, sparkleTick, bubbleText }: AnimatedBunnyProps) {
  const uid = useId();
  const isMunching = mood === 'munching';
  const isHappy = mood === 'happy';
  const isFull = mood === 'full';
  const isExcited = mood === 'excited';

  return (
    <div
      data-testid="feeding-bunny"
      data-bunny-mood={mood}
      className="relative flex flex-col items-center select-none"
    >
      {/* Cute Speech / Reaction Bubble */}
      <div
        className={`mb-1 px-3.5 py-1 rounded-full text-xs sm:text-sm font-extrabold shadow-md border-2 transition-all ${
          isHappy
            ? 'bg-emerald-100 text-emerald-900 border-emerald-400 anim-pop'
            : isFull
              ? 'bg-amber-100 text-amber-900 border-amber-400 anim-wobble'
              : isMunching
                ? 'bg-pink-100 text-rose-800 border-pink-300 anim-pop'
                : 'bg-white text-[#6E2A02] border-[#F5B538]'
        }`}
      >
        {bubbleText}
      </div>

      {/* Star & Heart Sparkle Burst when munching or happy */}
      {sparkleTick > 0 && (
        <div
          key={sparkleTick}
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 z-30"
        >
          {SPARKLES.map((s, idx) => (
            <div
              key={idx}
              className="absolute anim-sparkle"
              style={{ ['--sx' as string]: s.sx, ['--sy' as string]: s.sy }}
            >
              <StarIcon filled className="w-5 h-5 drop-shadow" />
            </div>
          ))}
        </div>
      )}

      {/* Illustrated 3D-Shaded Animated Bunny SVG */}
      <div
        className={`w-36 h-32 sm:w-44 sm:h-40 transition-transform duration-200 ${
          isMunching
            ? 'anim-munch'
            : isHappy
              ? 'anim-squish scale-105'
              : isExcited
                ? 'scale-105 -translate-y-1'
                : ''
        }`}
      >
        <svg viewBox="0 0 180 160" className="w-full h-full drop-shadow-[0_8px_12px_rgba(30,60,30,0.22)]">
          <defs>
            <radialGradient id={`fur-${uid}`} cx="40%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="68%" stopColor="#FFF7EE" />
              <stop offset="100%" stopColor="#E6D7C7" />
            </radialGradient>
            <linearGradient id={`earPink-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FECDD3" />
              <stop offset="100%" stopColor="#FDA4AF" />
            </linearGradient>
          </defs>

          {/* Left Ear */}
          <g className="anim-ear" style={{ transformOrigin: '66px 68px' }}>
            <ellipse
              cx="62"
              cy="38"
              rx="15"
              ry="34"
              fill={`url(#fur-${uid})`}
              stroke="#C9B7A5"
              strokeWidth="2.5"
              transform={isExcited ? 'rotate(-16 62 38)' : 'rotate(-10 62 38)'}
            />
            <ellipse
              cx="62"
              cy="40"
              rx="7.5"
              ry="22"
              fill={`url(#earPink-${uid})`}
              transform={isExcited ? 'rotate(-16 62 40)' : 'rotate(-10 62 40)'}
            />
          </g>

          {/* Right Ear */}
          <g className="anim-ear" style={{ transformOrigin: '114px 68px', animationDelay: '0.4s' }}>
            <ellipse
              cx="118"
              cy="38"
              rx="15"
              ry="34"
              fill={`url(#fur-${uid})`}
              stroke="#C9B7A5"
              strokeWidth="2.5"
              transform={isExcited ? 'rotate(16 118 38)' : 'rotate(10 118 38)'}
            />
            <ellipse
              cx="118"
              cy="40"
              rx="7.5"
              ry="22"
              fill={`url(#earPink-${uid})`}
              transform={isExcited ? 'rotate(16 118 40)' : 'rotate(10 118 40)'}
            />
          </g>

          {/* Chubby Bunny Body */}
          <ellipse
            cx="90"
            cy="132"
            rx={isFull ? '48' : '40'}
            ry="28"
            fill={`url(#fur-${uid})`}
            stroke="#C9B7A5"
            strokeWidth="2.5"
          />

          {/* Bunny Head */}
          <ellipse
            cx="90"
            cy="92"
            rx={isFull ? '50' : '46'}
            ry="38"
            fill={`url(#fur-${uid})`}
            stroke="#C9B7A5"
            strokeWidth="2.5"
          />

          {/* Rosy Cheeks (bigger when munching, full, or happy) */}
          <ellipse
            cx="57"
            cy="101"
            rx={isFull || isMunching ? '11' : '8'}
            ry={isFull || isMunching ? '7' : '5'}
            fill="#FB7185"
            opacity={isFull || isMunching || isHappy ? '0.55' : '0.35'}
          />
          <ellipse
            cx="123"
            cy="101"
            rx={isFull || isMunching ? '11' : '8'}
            ry={isFull || isMunching ? '7' : '5'}
            fill="#FB7185"
            opacity={isFull || isMunching || isHappy ? '0.55' : '0.35'}
          />

          {/* Eyes based on mood */}
          {isHappy || isMunching ? (
            <>
              <path d="M 62 88 Q 70 79 78 88" fill="none" stroke="#3B2314" strokeWidth="3.8" strokeLinecap="round" />
              <path d="M 102 88 Q 110 79 118 88" fill="none" stroke="#3B2314" strokeWidth="3.8" strokeLinecap="round" />
            </>
          ) : isFull ? (
            <>
              <path d="M 63 85 L 76 89" stroke="#3B2314" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 117 85 L 104 89" stroke="#3B2314" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="70" cy="91" r="4" fill="#3B2314" />
              <circle cx="110" cy="91" r="4" fill="#3B2314" />
            </>
          ) : (
            <>
              <circle cx="70" cy="87" r={isExcited ? '7.5' : '6.5'} fill="#2A180D" />
              <circle cx="110" cy="87" r={isExcited ? '7.5' : '6.5'} fill="#2A180D" />
              <circle cx="67.5" cy="84.5" r="2.5" fill="#FFFFFF" />
              <circle cx="107.5" cy="84.5" r="2.5" fill="#FFFFFF" />
            </>
          )}

          {/* Cute Pink Nose */}
          <ellipse cx="90" cy="97" rx="5.5" ry="4" fill="#FB7185" />

          {/* Animated Mouth based on mood */}
          {isExcited ? (
            <ellipse cx="90" cy="110" rx="11" ry="9" fill="#9F1239" stroke="#3B2314" strokeWidth="2.5" />
          ) : isMunching ? (
            <>
              <ellipse cx="90" cy="109" rx="9" ry="7" fill="#E11D48" stroke="#3B2314" strokeWidth="2.5" />
              <rect x="86" y="103" width="8" height="4.5" rx="2" fill="#FFFFFF" />
            </>
          ) : isHappy ? (
            <path d="M 76 105 Q 90 120 104 105" fill="#FB7185" stroke="#3B2314" strokeWidth="3" strokeLinecap="round" />
          ) : isFull ? (
            <path d="M 80 110 Q 90 105 100 110" fill="none" stroke="#3B2314" strokeWidth="3" strokeLinecap="round" />
          ) : (
            <path d="M 81 105 Q 85.5 110 90 105 Q 94.5 110 99 105" fill="none" stroke="#3B2314" strokeWidth="2.8" strokeLinecap="round" />
          )}

          {/* Little Paws resting on the bowl edge */}
          <ellipse cx="56" cy="142" rx="13" ry="9" fill="#FFFFFF" stroke="#C9B7A5" strokeWidth="2.2" />
          <ellipse cx="124" cy="142" rx="13" ry="9" fill="#FFFFFF" stroke="#C9B7A5" strokeWidth="2.2" />
        </svg>
      </div>
    </div>
  );
}

export function CountDragEngine({
  title,
  rounds,
  audio,
  language = 'en',
  onComplete,
  onBack,
}: CountDragEngineProps) {
  const gCopy = UI_COPY[language].game;
  const [roundIdx, setRoundIdx] = useState(0);
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [wrongChecks, setWrongChecks] = useState(0);
  const [solved, setSolved] = useState(false);
  const [mood, setMood] = useState<BunnyMood>('hungry');
  const [sparkleTick, setSparkleTick] = useState(0);
  const [isHoveringBowl, setIsHoveringBowl] = useState(false);
  const [feedback, setFeedback] = useState('');

  const cancelAdvanceRef = useRef<(() => void) | null>(null);
  const munchTimerRef = useRef<number | null>(null);

  const round = rounds[roundIdx];

  useEffect(() => {
    if (!round) return;
    setAddedIds([]);
    setWrongChecks(0);
    setSolved(false);
    setMood('hungry');
    setSparkleTick(0);
    setFeedback(gCopy.countHint);
    void audio.play(round.promptAudioKey);
  }, [roundIdx, round, audio, gCopy.countHint]);

  useEffect(() => {
    return () => {
      cancelAdvanceRef.current?.();
      if (munchTimerRef.current !== null) window.clearTimeout(munchTimerRef.current);
      audio.stop();
    };
  }, [audio]);

  const addItemToBowl = useCallback(
    (itemId: string) => {
      if (!round || solved || addedIds.includes(itemId)) return;
      const nextTotal = round.prePlaced + addedIds.length + 1;
      setAddedIds((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
      setMood('munching');
      setSparkleTick((t) => t + 1);
      if (munchTimerRef.current !== null) window.clearTimeout(munchTimerRef.current);
      munchTimerRef.current = window.setTimeout(() => {
        setMood((curr) => (curr === 'munching' ? 'hungry' : curr));
      }, 650);

      audio.playSfx('pop');
      if (nextTotal >= 1 && nextTotal <= 12) {
        void audio.play(`numbers.${nextTotal}`);
      }
    },
    [round, solved, addedIds, audio]
  );

  const removeItemFromBowl = (itemId: string) => {
    if (solved) return;
    setAddedIds((prev) => prev.filter((id) => id !== itemId));
    setMood('hungry');
    audio.playSfx('pop');
  };

  const { dragging, handleItemPointerDown, consumeSuppressedClick } = usePointerDrag({
    onDropInZone: (itemId, zoneId) => {
      if (zoneId === 'bowl') addItemToBowl(itemId);
    },
  });

  // Open bunny's mouth excitedly when dragging food over the bunny or bowl!
  useEffect(() => {
    if (!dragging) {
      setIsHoveringBowl(false);
      return;
    }
    const zones = document.querySelectorAll<HTMLElement>('[data-drop-zone="bowl"]');
    let over = false;
    for (const el of zones) {
      const r = el.getBoundingClientRect();
      if (dragging.x >= r.left && dragging.x <= r.right && dragging.y >= r.top && dragging.y <= r.bottom) {
        over = true;
        break;
      }
    }
    setIsHoveringBowl(over);
  }, [dragging]);

  if (!round) return null;

  const totalInBowl = round.prePlaced + addedIds.length;
  const allTrayIds = Array.from({ length: round.trayCount }, (_, i) => `tray-${i + 1}`);
  const remainingTrayIds = allTrayIds.filter((id) => !addedIds.includes(id));

  const handleCheck = () => {
    if (solved || addedIds.length === 0) return;
    if (munchTimerRef.current !== null) window.clearTimeout(munchTimerRef.current);

    if (totalInBowl === round.targetTotal) {
      setSolved(true);
      setMood('happy');
      setSparkleTick((t) => t + 1);
      setFeedback(gCopy.countSuccess(round.targetTotal, round.itemLabel));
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
      const nextWrong = wrongChecks + 1;
      setWrongChecks(nextWrong);
      audio.playSfx('wobble');
      if (totalInBowl > round.targetTotal) {
        setMood('full');
        setFeedback(gCopy.countTooMany(round.targetTotal));
        void audio.play('hint.too_many');
      } else {
        setMood('hungry');
        setFeedback(gCopy.countAddMore(round.targetTotal, round.targetTotal - totalInBowl));
        void audio.play('hint.add_more');
      }
    }
  };

  const displayMood: BunnyMood = solved
    ? 'happy'
    : isHoveringBowl
      ? 'excited'
      : mood;

  const bunnyBubbleText =
    displayMood === 'happy'
      ? language === 'id'
        ? 'Yummy! Terima kasih!'
        : 'Yummy! Thank you!'
      : displayMood === 'munching'
        ? language === 'id'
          ? 'Nyam nyam!'
          : 'Nom nom!'
        : displayMood === 'full'
          ? language === 'id'
            ? 'Aduh, kekenyangan!'
            : 'Oof, too full!'
          : displayMood === 'excited'
            ? language === 'id'
              ? 'Aaaam!'
              : 'Open wide!'
            : language === 'id'
              ? `Aku mau ${round.targetTotal} ${round.itemLabel.toLowerCase()}!`
              : `I want ${round.targetTotal} ${round.itemLabel.toLowerCase()}s!`;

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
        setWrongChecks((w) => Math.max(w, 2));
        void audio.play(round.promptAudioKey);
      }}
      feedbackText={feedback}
    >
      {/* Animated Bunny Meadow Feeding Stage */}
      <div
        className="relative rounded-[24px] border border-[#EED9A4]/80 shadow-inner overflow-hidden flex flex-col justify-between p-3.5 sm:p-4 gap-3"
        style={{
          background: 'linear-gradient(180deg, #A3E3FF 0%, #DEF6FF 48%, #B2EB9B 48%, #73CA62 100%)',
        }}
      >
        {/* Fluffy Drifting Clouds & Rolling Hills */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 180"
          preserveAspectRatio="none"
          className="absolute top-0 inset-x-0 w-full h-36 pointer-events-none opacity-85"
        >
          <g className="anim-cloud" fill="#FFFFFF">
            <ellipse cx="86" cy="48" rx="40" ry="18" />
            <circle cx="72" cy="36" r="18" />
            <circle cx="98" cy="34" r="22" />
          </g>
          <g className="anim-cloud" style={{ animationDelay: '2s' }} fill="#FFFFFF" opacity="0.9">
            <ellipse cx="505" cy="54" rx="44" ry="18" />
            <circle cx="490" cy="42" r="20" />
            <circle cx="520" cy="40" r="22" />
          </g>
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 600 180"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-48 pointer-events-none"
        >
          <path d="M0 64 Q160 12 330 58 T600 44 L600 180 L0 180 Z" fill="#8DDD78" />
          <path d="M0 105 Q210 64 400 102 T600 88 L600 180 L0 180 Z" fill="#5EB950" />
        </svg>

        {/* Prompt Header Pill */}
        <div className="relative z-20 mx-auto max-w-lg w-full bg-white/92 backdrop-blur-sm rounded-[22px] px-4 py-2 border-2 border-[#F5B538] shadow text-center">
          <h2 className="text-base sm:text-lg font-extrabold text-[#141414]">{round.promptTitle}</h2>
          <p className="text-[11px] sm:text-xs font-bold text-[#15803D]">{round.promptSubtitle}</p>
        </div>

        {/* Interactive Animated Bunny + Wooden Feeding Bowl (both accept drops!) */}
        <div className="relative z-20 flex flex-col items-center">
          <div data-drop-zone="bowl" className="cursor-pointer">
            <AnimatedBunny
              mood={displayMood}
              sparkleTick={sparkleTick}
              bubbleText={bunnyBubbleText}
            />
          </div>

          {/* Illustrated Wooden Feeding Bowl */}
          <div
            data-drop-zone="bowl"
            data-testid="count-bowl"
            data-hint={wrongChecks >= 2 && !solved ? 'true' : undefined}
            className={`relative -mt-3 w-full max-w-md min-h-[104px] rounded-b-[42px] rounded-t-[24px] border-[3.5px] p-3 flex flex-wrap items-center justify-center gap-2 shadow-lg transition-all ${
              solved
                ? 'border-emerald-500 bg-emerald-50/95'
                : isHoveringBowl
                  ? 'border-[#F5B538] bg-[#FFF8DB] scale-[1.03]'
                  : 'border-[#8D430C] bg-[#FFFDF7]/95'
            } ${wrongChecks >= 2 && !solved ? 'anim-hint' : ''}`}
            style={{
              boxShadow: 'inset 0 -8px 0 #E5C28A, 0 6px 0 #7C3707',
            }}
          >
            {totalInBowl === 0 && (
              <span className="text-xs sm:text-sm font-bold text-amber-800/70">
                {gCopy.bowlEmpty(round.itemLabel)}
              </span>
            )}

            {/* EY3 Locked Pre-Placed Items */}
            {Array.from({ length: round.prePlaced }, (_, i) => (
              <div
                key={`locked-${i}`}
                data-testid="bowl-item-locked"
                title="Starting amount"
                className="w-14 h-14 rounded-2xl bg-amber-50 border-2 border-[#E8C06A] p-1 opacity-95"
              >
                <AssetArtwork assetKey={round.itemAssetKey} alt={`Locked ${round.itemLabel}`} />
              </div>
            ))}

            {/* Child-Added Removable Items */}
            {addedIds.map((id) => (
              <button
                key={id}
                type="button"
                data-testid="bowl-item-added"
                onClick={() => removeItemFromBowl(id)}
                title="Tap to remove"
                className="w-14 h-14 rounded-2xl bg-white border-2 border-emerald-400 p-1 shadow-sm hover:border-rose-400 anim-pop"
              >
                <AssetArtwork assetKey={round.itemAssetKey} alt={`Remove ${round.itemLabel}`} />
              </button>
            ))}
          </div>

          {/* Count Counter + Check Button Row */}
          <div className="flex items-center justify-between w-full max-w-md gap-3 mt-3">
            <div className="px-4 py-2.5 rounded-full bg-white border-2 border-[#8D430C] text-sm sm:text-base font-extrabold text-[#4A1F04] shadow">
              {gCopy.inBowl} <span data-testid="bowl-count" className="text-[#15803D]">{totalInBowl}</span>
            </div>

            <button
              type="button"
              onClick={handleCheck}
              disabled={addedIds.length === 0 || solved}
              className="candy-tile candy-green min-h-[56px] flex-1 rounded-[20px] text-base font-extrabold text-white flex items-center justify-center gap-2 disabled:opacity-45"
            >
              <CheckIcon className="w-5 h-5" />
              <span>{gCopy.check}</span>
            </button>
          </div>
        </div>

        {/* Picnic Food Tray (Draggable + Tappable) */}
        <div className="relative z-20 bg-white/90 backdrop-blur-sm rounded-[24px] border-2 border-[#E8C06A] p-3 flex flex-wrap items-center justify-center gap-2.5 touch-none shadow">
          {remainingTrayIds.length === 0 ? (
            <span className="text-xs font-bold text-slate-500 py-3">{gCopy.allInBowl}</span>
          ) : (
            remainingTrayIds.map((id) => (
              <button
                key={id}
                type="button"
                data-testid="tray-item"
                onPointerDown={(e) => handleItemPointerDown(id, e)}
                onClick={() => {
                  if (!consumeSuppressedClick()) addItemToBowl(id);
                }}
                className={`touch-none min-w-[64px] min-h-[64px] w-16 h-16 rounded-full bg-[#FFFDF7] border-[3px] border-[#E8C06A] p-1.5 cursor-grab active:cursor-grabbing hover:scale-105 transition ${
                  dragging?.itemId === id ? 'opacity-30' : ''
                }`}
                style={{ boxShadow: '0 4px 0 #D9A234' }}
              >
                <AssetArtwork assetKey={round.itemAssetKey} alt={round.itemLabel} className="w-full h-full object-contain pointer-events-none" />
              </button>
            ))
          )}
        </div>
      </div>

      {/* Floating Tilted Food Ghost While Dragging */}
      {dragging && (
        <div
          className="fixed pointer-events-none z-50 w-20 h-20 rounded-full bg-[#FFFDF7] border-[3px] border-[#F5B538] p-2 shadow-2xl"
          style={{
            left: dragging.x,
            top: dragging.y,
            transform: 'translate(-50%, -50%) scale(1.15) rotate(-10deg)',
          }}
        >
          <AssetArtwork assetKey={round.itemAssetKey} alt={round.itemLabel} />
        </div>
      )}
    </PlayChrome>
  );
}
