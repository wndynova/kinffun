import { useRef, useState, useEffect, useCallback, type PointerEvent as ReactPointerEvent } from 'react';
import type { Language } from '../types/kinffun';
import { UI_COPY } from '../i18n/translations';
import { GearIcon } from './HudIcons';

interface ParentGateButtonProps {
  onUnlock: () => void;
  holdDurationMs?: number;
  language?: Language;
}

const CIRCUMFERENCE = 2 * Math.PI * 24; // r = 24

/**
 * 3-second press-and-hold Parent Gate button protecting stage switching,
 * audio configuration, and progress reset from accidental child taps.
 * Captures the active pointer and suppresses mobile contextmenu so touch
 * holds never abort prematurely on iOS Safari / Android Chrome.
 */
export function ParentGateButton({
  onUnlock,
  holdDurationMs = 3000,
  language = 'en',
}: ParentGateButtonProps) {
  const copy = UI_COPY[language];
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [showTapHint, setShowTapHint] = useState(false);

  const onUnlockRef = useRef(onUnlock);
  onUnlockRef.current = onUnlock;

  const timerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const cleanupWindowRef = useRef<(() => void) | null>(null);
  const elapsedRef = useRef(0);

  const stopHold = useCallback((showShortTapHint: boolean) => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    cleanupWindowRef.current?.();
    cleanupWindowRef.current = null;
    activePointerIdRef.current = null;

    const wasIncomplete = elapsedRef.current > 0 && elapsedRef.current < holdDurationMs;
    elapsedRef.current = 0;
    setProgress(0);
    setIsHolding(false);

    if (showShortTapHint && wasIncomplete) {
      setShowTapHint(true);
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = window.setTimeout(() => setShowTapHint(false), 1800);
    }
  }, [holdDurationMs]);

  const startHold = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (activePointerIdRef.current !== null) return;

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic pointer events without capture support
    }

    const pointerId = e.pointerId;
    activePointerIdRef.current = pointerId;
    elapsedRef.current = 0;
    setShowTapHint(false);
    setIsHolding(true);

    const onRelease = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      stopHold(true);
    };

    window.addEventListener('pointerup', onRelease);
    window.addEventListener('pointercancel', onRelease);
    cleanupWindowRef.current = () => {
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
    };

    const tickMs = 50;
    timerRef.current = window.setInterval(() => {
      elapsedRef.current += tickMs;
      const pct = Math.min(1, elapsedRef.current / holdDurationMs);
      setProgress(pct);
      if (elapsedRef.current >= holdDurationMs) {
        stopHold(false);
        onUnlockRef.current();
      }
    }, tickMs);
  };

  useEffect(() => {
    return () => {
      stopHold(false);
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    };
  }, [stopHold]);

  const remainingSec = Math.max(1, Math.ceil((holdDurationMs * (1 - progress)) / 1000));

  return (
    <div className="relative flex items-center justify-center">
      {(isHolding || showTapHint) && (
        <div
          role="status"
          className="absolute -top-11 right-0 px-3 py-1 rounded-full gold-pill text-[11px] font-extrabold whitespace-nowrap shadow-lg pointer-events-none"
        >
          {isHolding ? copy.holdPrompt(remainingSec) : copy.holdShortHint}
        </div>
      )}

      <button
        type="button"
        aria-label="Parents Settings (Hold 3 seconds)"
        title="Parents: Hold 3 seconds"
        onPointerDown={startHold}
        onContextMenu={(e) => e.preventDefault()}
        style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
        className={`relative w-14 h-14 rounded-full flex items-center justify-center text-[#5A2606] transition touch-none select-none ${
          isHolding ? 'bg-amber-200/90 scale-95' : 'hover:bg-amber-200/60'
        }`}
      >
        <svg className="absolute inset-0 w-14 h-14 -rotate-90 pointer-events-none" viewBox="0 0 56 56">
          {isHolding && (
            <circle
              cx="28"
              cy="28"
              r="24"
              fill="none"
              stroke="rgba(158, 62, 5, 0.22)"
              strokeWidth="4"
            />
          )}
          <circle
            cx="28"
            cy="28"
            r="24"
            fill="none"
            stroke="#9E3E05"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
          />
        </svg>
        <GearIcon className="w-5 h-5 pointer-events-none" />
      </button>
    </div>
  );
}
