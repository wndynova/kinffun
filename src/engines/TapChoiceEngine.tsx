import { useEffect, useState, useRef } from 'react';
import type { Language, TapChoiceRound } from '../types/kinffun';
import type { AudioManager } from '../audio/AudioManager';
import { UI_COPY } from '../i18n/translations';
import { PlayChrome } from '../components/PlayChrome';
import { AssetArtwork } from '../components/AssetArtwork';
import { StorySceneIllustration } from '../components/StorySceneIllustration';
import { StarIcon } from '../components/HudIcons';
import { scheduleAdvanceAfterPraise } from './scheduleAdvanceAfterPraise';

export interface TapChoiceEngineProps {
  title: string;
  theme?: 'safari' | 'story';
  rounds: TapChoiceRound[];
  audio: AudioManager;
  language?: Language;
  onComplete: (starsEarned: number) => void;
  onBack: () => void;
}

const SPARKLES = [
  { sx: '-38px', sy: '-36px' },
  { sx: '0px', sy: '-50px' },
  { sx: '38px', sy: '-36px' },
  { sx: '-24px', sy: '-46px' },
  { sx: '24px', sy: '-46px' },
];

// Reserve candy-green exclusively for the solved/correct state so unanswered choices are never ambiguous
const CANDY_CYCLE = ['candy-pink', 'candy-blue', 'candy-purple', 'candy-orange'] as const;

export function TapChoiceEngine({
  title,
  theme = 'safari',
  rounds,
  audio,
  language = 'en',
  onComplete,
  onBack,
}: TapChoiceEngineProps) {
  const gCopy = UI_COPY[language].game;
  const [roundIdx, setRoundIdx] = useState(0);
  const [misses, setMisses] = useState(0);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [solvedId, setSolvedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const cancelAdvanceRef = useRef<(() => void) | null>(null);

  const round = rounds[roundIdx];

  useEffect(() => {
    if (!round) return;
    setMisses(0);
    setWobbleId(null);
    setSolvedId(null);
    setFeedback('');
    void audio.play(round.promptAudioKey);
  }, [roundIdx, round, audio]);

  useEffect(() => {
    return () => {
      cancelAdvanceRef.current?.();
      audio.stop();
    };
  }, [audio]);

  if (!round) return null;

  const handleSelect = (optionId: string, isCorrect: boolean) => {
    if (solvedId) return;

    if (isCorrect) {
      setSolvedId(optionId);
      setFeedback(gCopy.wellDone);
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
        setFeedback(gCopy.lookGlow);
        void audio.play('hint.look_glow');
      } else {
        setFeedback(gCopy.tryAgain);
        void audio.play('hint.try_again');
      }
    }
  };

  const gridCols = round.options.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3';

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
        setFeedback(gCopy.lookGlow);
        void audio.play('hint.look_glow');
      }}
      feedbackText={feedback}
    >
      {/* Screen 3 Clean Inside-Card Layout with Glossy Candy-3D Choice Tiles */}
      <div
        data-testid="tap-stage"
        data-stage-theme={theme}
        className="flex flex-col gap-4"
      >
        {/* Centered Bold Charcoal Heading + Interactive Sound/Story Pill */}
        <div className="text-center flex flex-col items-center gap-2.5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E2430] leading-tight">
            {round.promptTitle}
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-[#6E6256]">
            {round.promptSubtitle}
          </p>

          {theme === 'story' ? (
            <button
              type="button"
              onClick={() => void audio.play(round.promptAudioKey)}
              aria-label="Hear story again"
              className="w-full text-left rounded-[24px] focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 transition active:scale-[0.99]"
            >
              <StorySceneIllustration
                sceneKey={round.promptAudioKey}
                title={round.promptTitle}
                solved={Boolean(solvedId)}
              />
            </button>
          ) : round.badgeText ? (
            <button
              type="button"
              onClick={() => void audio.play(round.promptAudioKey)}
              aria-label={`Hear sound ${round.badgeText}`}
              className="candy-tile candy-pink relative w-20 h-20 rounded-[22px] flex items-center justify-center text-4xl font-extrabold text-white"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[22px] border-2 border-pink-300 anim-ripple"
              />
              {round.badgeText}
            </button>
          ) : round.badgeAssetKey ? (
            <button
              type="button"
              onClick={() => void audio.play(round.promptAudioKey)}
              aria-label="Hear story again"
              className="candy-tile candy-purple w-20 h-20 rounded-[22px] p-2 overflow-hidden anim-bubble"
            >
              <div className="w-full h-full rounded-2xl bg-white/95 p-1 overflow-hidden">
                <AssetArtwork
                  assetKey={round.badgeAssetKey}
                  alt={round.promptTitle}
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
            </button>
          ) : null}
        </div>

        {/* Glossy Candy-3D Squircle Choice Tiles */}
        <div className={`grid ${gridCols} gap-3 sm:gap-3.5 pt-1`}>
          {round.options.map((opt, idx) => {
            const showHint = misses >= 2 && opt.isCorrect && !solvedId;
            const isSolved = solvedId === opt.id;
            const isWobble = wobbleId === opt.id;
            const candyClass = isSolved
              ? 'candy-green'
              : CANDY_CYCLE[idx % CANDY_CYCLE.length];

            return (
              <button
                key={opt.id}
                type="button"
                data-hint={showHint ? 'true' : undefined}
                onClick={() => handleSelect(opt.id, opt.isCorrect)}
                className={`candy-tile ${candyClass} relative min-h-[126px] sm:min-h-[146px] rounded-[22px] p-2.5 flex flex-col items-center justify-between gap-2 ${
                  isSolved ? 'anim-squish' : ''
                } ${isWobble ? 'anim-wobble' : ''} ${showHint ? 'anim-hint ring-4 ring-amber-300' : ''}`}
              >
                {isSolved && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-30"
                  >
                    {SPARKLES.map((s, sIdx) => (
                      <div
                        key={sIdx}
                        className="absolute anim-sparkle"
                        style={{ ['--sx' as string]: s.sx, ['--sy' as string]: s.sy }}
                      >
                        <StarIcon filled className="w-5 h-5" />
                      </div>
                    ))}
                  </div>
                )}

                <div className="w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-2xl bg-[#FFFDF7] p-1.5 overflow-hidden flex items-center justify-center shadow-inner">
                  <AssetArtwork
                    assetKey={opt.assetKey}
                    alt={opt.label}
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>
                <span className="text-sm font-extrabold text-white drop-shadow-sm">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </PlayChrome>
  );
}
