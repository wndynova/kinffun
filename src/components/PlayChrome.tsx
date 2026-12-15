import { useId, type ReactNode } from 'react';
import type { Language } from '../types/kinffun';
import { UI_COPY } from '../i18n/translations';
import { BackIcon, SpeakerIcon } from './HudIcons';

export type PeekingMascotKind = 'elephant' | 'owl' | 'bunny';

interface PlayChromeProps {
  title: string;
  currentRound: number; // 0-indexed
  totalRounds: number;
  language?: Language;
  onBack: () => void;
  onReplayAudio: () => void;
  onReplaySlowAudio?: () => void;
  onHint?: () => void;
  mascot?: PeekingMascotKind;
  feedbackText?: string;
  children: ReactNode;
}

/**
 * Glossy 3D-shaded peeking mascot gripping the top edge of the Screen 3 cream card
 * (inspired directly by Dribbble 27668471 Screen 3 baby blue elephant).
 */
function PeekingElephantMascot() {
  const uid = useId();
  return (
    <div
      data-testid="peeking-mascot"
      className="relative z-20 -mb-4 flex justify-center pointer-events-none select-none"
    >
      <svg viewBox="0 0 220 116" className="w-40 sm:w-44 h-auto drop-shadow-[0_6px_10px_rgba(60,90,140,0.2)]">
        <defs>
          <radialGradient id={`eleSkin-${uid}`} cx="42%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#9ED0FF" />
            <stop offset="55%" stopColor="#5DA9FF" />
            <stop offset="100%" stopColor="#357CE0" />
          </radialGradient>
          <radialGradient id={`eleEar-${uid}`} cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FFA3C8" />
            <stop offset="100%" stopColor="#F26B9E" />
          </radialGradient>
        </defs>

        {/* Left & Right Big Ears */}
        <g className="anim-ear" style={{ transformOrigin: '72px 58px' }}>
          <ellipse cx="44" cy="58" rx="34" ry="30" fill={`url(#eleSkin-${uid})`} transform="rotate(-14 44 58)" />
          <ellipse cx="46" cy="60" rx="22" ry="19" fill={`url(#eleEar-${uid})`} transform="rotate(-14 46 60)" />
        </g>
        <g className="anim-ear" style={{ transformOrigin: '148px 58px', animationDelay: '0.45s' }}>
          <ellipse cx="176" cy="58" rx="34" ry="30" fill={`url(#eleSkin-${uid})`} transform="rotate(14 176 58)" />
          <ellipse cx="174" cy="60" rx="22" ry="19" fill={`url(#eleEar-${uid})`} transform="rotate(14 174 60)" />
        </g>

        {/* Little Top Hair Tuft */}
        <path d="M104 16 Q110 4 116 16 Q122 8 122 19" fill="none" stroke="#4D98F5" strokeWidth="4" strokeLinecap="round" />

        {/* Round Baby Elephant Head */}
        <ellipse cx="110" cy="58" rx="46" ry="40" fill={`url(#eleSkin-${uid})`} />
        <ellipse cx="94" cy="36" rx="14" ry="6" fill="#FFFFFF" opacity="0.32" transform="rotate(-15 94 36)" />

        {/* Sparkly Expressive Eyes */}
        <circle cx="92" cy="55" r="7.5" fill="#1E293B" />
        <circle cx="128" cy="55" r="7.5" fill="#1E293B" />
        <circle cx="89.5" cy="52" r="2.8" fill="#FFFFFF" />
        <circle cx="125.5" cy="52" r="2.8" fill="#FFFFFF" />
        <circle cx="94.5" cy="58" r="1.2" fill="#FFFFFF" />
        <circle cx="130.5" cy="58" r="1.2" fill="#FFFFFF" />

        {/* Rosy Cheeks */}
        <ellipse cx="78" cy="67" rx="7" ry="4" fill="#FF8AB5" opacity="0.48" />
        <ellipse cx="142" cy="67" rx="7" ry="4" fill="#FF8AB5" opacity="0.48" />

        {/* Cute Smiling Mouth + Little Curved Trunk */}
        <path d="M 99 77 Q 110 89 121 77" fill="#1E293B" />
        <path d="M 103 82 Q 110 88 117 82" fill="#FB7185" />
        <path
          d="M 104 60 C 102 74, 108 82, 118 76 C 122 73, 120 66, 115 66"
          fill={`url(#eleSkin-${uid})`}
          stroke="#357CE0"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Two Cute Chubby Paws Resting OVER the Card Top Edge */}
        <g>
          <ellipse cx="66" cy="98" rx="18" ry="12" fill={`url(#eleSkin-${uid})`} stroke="#357CE0" strokeWidth="1.5" />
          <circle cx="58" cy="103" r="3" fill="#BFE0FF" />
          <circle cx="66" cy="105" r="3" fill="#BFE0FF" />
          <circle cx="74" cy="103" r="3" fill="#BFE0FF" />

          <ellipse cx="154" cy="98" rx="18" ry="12" fill={`url(#eleSkin-${uid})`} stroke="#357CE0" strokeWidth="1.5" />
          <circle cx="146" cy="103" r="3" fill="#BFE0FF" />
          <circle cx="154" cy="105" r="3" fill="#BFE0FF" />
          <circle cx="162" cy="103" r="3" fill="#BFE0FF" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Smiling reading puppy sitting on the bottom-right golden meadow
 * (matching Dribbble 27668471 Screen 3 bottom-right reading buddy).
 */
function ReadingPuppyBuddy() {
  const uid = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 150 120"
      className="w-24 sm:w-28 h-auto drop-shadow-[0_6px_10px_rgba(110,75,15,0.2)] pointer-events-none select-none shrink-0"
    >
      <defs>
        <radialGradient id={`pupFur-${uid}`} cx="42%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#FFE4A8" />
          <stop offset="60%" stopColor="#E6A954" />
          <stop offset="100%" stopColor="#B87628" />
        </radialGradient>
      </defs>
      {/* Floppy Ears */}
      <ellipse cx="44" cy="54" rx="13" ry="22" fill="#A6611E" transform="rotate(14 44 54)" />
      <ellipse cx="106" cy="54" rx="13" ry="22" fill="#A6611E" transform="rotate(-14 106 54)" />
      {/* Puppy Head */}
      <circle cx="75" cy="52" r="30" fill={`url(#pupFur-${uid})`} />
      {/* Cute Red Cap */}
      <path d="M 48 38 C 52 16, 98 16, 102 38 Z" fill="#EF4444" />
      <ellipse cx="80" cy="36" rx="28" ry="6" fill="#DC2626" />
      {/* Muzzle & Happy Face */}
      <ellipse cx="75" cy="61" rx="16" ry="11" fill="#FFF7E6" />
      <circle cx="64" cy="50" r="4.5" fill="#1E293B" />
      <circle cx="86" cy="50" r="4.5" fill="#1E293B" />
      <circle cx="62.5" cy="48.5" r="1.5" fill="#FFF" />
      <circle cx="84.5" cy="48.5" r="1.5" fill="#FFF" />
      <ellipse cx="75" cy="57" rx="5" ry="3.6" fill="#3B2314" />
      <path d="M 67 64 Q 75 72 83 64" fill="#FB7185" stroke="#3B2314" strokeWidth="2.2" strokeLinecap="round" />
      {/* Open Purple Storybook */}
      <path d="M 38 82 L 75 90 L 75 116 L 44 108 Z" fill="#7C4DFF" stroke="#5B21B6" strokeWidth="2" />
      <path d="M 112 82 L 75 90 L 75 116 L 106 108 Z" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="2" />
      <path d="M 44 85 L 73 91 L 73 111 L 48 104 Z" fill="#FFFDF7" />
      <path d="M 106 85 L 77 91 L 77 111 L 102 104 Z" fill="#FFFDF7" />
      {/* Little Paws Holding Book */}
      <circle cx="44" cy="96" r="7" fill={`url(#pupFur-${uid})`} />
      <circle cx="106" cy="96" r="7" fill={`url(#pupFur-${uid})`} />
    </svg>
  );
}

export function PlayChrome({
  title,
  currentRound,
  totalRounds,
  language = 'en',
  onBack,
  onReplayAudio,
  onReplaySlowAudio,
  onHint,
  feedbackText,
  children,
}: PlayChromeProps) {
  const safeTotal = Math.max(1, totalRounds);
  const displayStep = Math.min(safeTotal, currentRound + 1);
  const fillPct = Math.max(12, Math.round((displayStep / safeTotal) * 100));
  const slowLabel = UI_COPY[language].slowVoiceLabel;

  return (
    <div className="min-h-[100dvh] w-full screen3-bg relative overflow-hidden flex flex-col justify-between px-4 pt-4 pb-3 sm:py-5">
      {/* Softly Blended Bottom Golden Meadow & Sage Bushes (Screen 3 Signature Footer) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 180"
        preserveAspectRatio="none"
        className="pointer-events-none fixed bottom-0 inset-x-0 w-full h-36 sm:h-44 z-0"
      >
        <path d="M 0 66 Q 150 28 320 62 T 600 46 L 600 180 L 0 180 Z" fill="#E8C958" opacity="0.65" />
        <path d="M 0 100 Q 190 66 390 100 T 600 84 L 600 180 L 0 180 Z" fill="#E2A938" />
        <ellipse cx="140" cy="118" rx="34" ry="20" fill="#A8C840" />
        <ellipse cx="164" cy="124" rx="22" ry="15" fill="#7FA82E" />
        <ellipse cx="470" cy="112" rx="40" ry="22" fill="#A8C840" />
        <ellipse cx="520" cy="122" rx="28" ry="18" fill="#7FA82E" />
      </svg>

      <div className="relative z-10 max-w-xl w-full mx-auto flex-1 flex flex-col justify-between gap-2">
        {/* Screen 3 Clean White Pill Top HUD */}
        <header className="flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Island"
            className="screen3-pill min-w-[56px] min-h-[56px] rounded-full flex items-center justify-center text-[#4A3AFF] transition active:scale-95"
          >
            <BackIcon className="w-6 h-6" />
          </button>

          {/* Center White Pill with Glossy Green Progress Fill + Counter */}
          <div
            className="screen3-pill flex-1 max-w-[230px] h-12 rounded-full px-3.5 flex items-center gap-3"
            aria-label={`Round ${displayStep} of ${safeTotal}`}
          >
            <div className="flex-1 h-4 bg-[#EEF2E6] rounded-full overflow-hidden p-0.5">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${fillPct}%`,
                  background: 'linear-gradient(180deg, #74DC4C 0%, #54B936 100%)',
                }}
              />
            </div>
            <span className="text-sm font-extrabold text-[#1F2937] tabular-nums shrink-0">
              {displayStep}/{safeTotal}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onReplaySlowAudio && (
              <button
                type="button"
                data-testid="slow-audio-btn"
                onClick={onReplaySlowAudio}
                aria-label={`Play Voice ${slowLabel}`}
                title={`Play Voice ${slowLabel}`}
                className="screen3-pill min-h-[48px] px-3 rounded-full flex items-center justify-center gap-1 text-[#0369A1] text-xs font-extrabold transition active:scale-95"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="w-4 h-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                <span>{slowLabel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReplayAudio}
              aria-label="Replay Voice"
              className="screen3-pill min-w-[56px] min-h-[56px] rounded-full flex items-center justify-center text-[#F1485B] transition active:scale-95"
            >
              <SpeakerIcon className="w-6 h-6" />
            </button>
          </div>
        </header>

        {/* Subtle Activity Title Pill */}
        <div className="text-center">
          <span className="inline-block px-3.5 py-0.5 rounded-full bg-white/75 text-xs font-extrabold text-[#6E4D12]">
            {title}
          </span>
        </div>

        {/* Peeking Mascot + Floating Borderless Warm-Cream Card (#FCF9EE) */}
        <main className="flex-1 flex flex-col justify-center my-1">
          <PeekingElephantMascot />
          <div
            data-testid="screen3-card"
            className="relative z-10 screen3-card rounded-[32px] p-4 sm:p-6 flex flex-col gap-4"
          >
            {children}
          </div>
        </main>

        {/* Bottom Meadow Footer: Glowing Hint Lightbulb FAB + Feedback + Reading Puppy */}
        <footer className="relative z-10 flex items-end justify-between gap-2 pt-1">
          <button
            type="button"
            aria-label="Hint"
            title="Play Hint"
            onClick={onHint ?? onReplayAudio}
            className="min-w-[56px] min-h-[56px] rounded-full bg-[#FFF7D1] border-2 border-white shadow-[0_8px_18px_rgba(160,115,15,0.22)] flex items-center justify-center transition active:scale-95 shrink-0"
          >
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.6.5 1 1.3 1.1 2.1h5.4c.1-.8.5-1.6 1.1-2.1A6 6 0 0 0 12 3Z"
                fill="#FFE156"
                stroke="#D99B00"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div className="flex-1 text-center pb-2">
            {feedbackText ? (
              <span className="inline-block px-3.5 py-1 rounded-full bg-white/90 text-xs sm:text-sm font-extrabold text-[#5A3E0A] shadow-sm">
                {feedbackText}
              </span>
            ) : null}
          </div>

          <ReadingPuppyBuddy />
        </footer>
      </div>
    </div>
  );
}
