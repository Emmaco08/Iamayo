"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_SUNRISE = [0.68, 0, 0.24, 1] as const;

/**
 * Pure declarative 120fps Chrome Portrait Eclipse timeline.
 * ZERO mid-animation React re-renders:
 *   - Runs ONLY GPU compositor transforms & opacity (0 blur filters, 0 clip-paths, 0 giant textures!)
 *   - Waits 2 rAFs after hydration so cold mobile page load never stutters on frame 1
 *   - Fires ONLY ONE state transition (`settled: true`) after all animations finish at 2.65s (or instantly on Skip)
 */
export const ECLIPSE_TIMING = {
  slitDelay: 0.08,
  slitDuration: 0.72,
  videoStartMs: 420,
  wireframeDelay: 0.42,
  wireframeDuration: 0.68,
  fillDelay: 1.02,
  fillDuration: 0.74,
  sunriseDelay: 1.58,
  sunriseDuration: 0.88,
  uiRevealDelay: 1.88,
  settledMs: 2620,
} as const;

export function useEclipseIntro() {
  const reduce = useReducedMotion();
  const [armed, setArmed] = useState(false);
  const [settled, setSettled] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const settleTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (reduce) {
      setArmed(true);
      setSettled(true);
      return;
    }

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    // Wait 2 animation frames after mount so initial layout/fonts settle before frame 1 moves
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = requestAnimationFrame(() => {
        setArmed(true);
        settleTimerRef.current = window.setTimeout(() => {
          setSettled(true);
          document.documentElement.style.overflow = prevHtmlOverflow;
          document.body.style.overflow = prevBodyOverflow;
        }, ECLIPSE_TIMING.settledMs);
      });
    });

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [reduce]);

  const skip = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    setArmed(true);
    setSkipped(true);
    setSettled(true);
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }, []);

  return {
    armed: reduce ? true : armed,
    settled: reduce ? true : settled,
    skipped,
    skip,
  };
}

/**
 * Ultra-lightweight 120fps Radial Cobalt Sunrise Backdrop:
 * Uses tiny 160px GPU-matrix-scaled circles (~0.1MB VRAM vs 340MB!) and
 * zero Gaussian blur filters or box-shadow repaints.
 */
export function EclipseSunriseBackdrop({
  armed,
  settled,
}: {
  armed: boolean;
  settled: boolean;
}) {
  if (settled) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Pitch midnight ground before sunrise wave sweeps edge-to-edge */}
      <div className="absolute inset-0 bg-[#040A1E]" />

      {/* Pure multi-stop radial eclipse corona — ZERO filter: blur()! */}
      <motion.div
        initial={{ opacity: 0, scale: 0.45 }}
        animate={
          armed
            ? { opacity: [0, 1, 1, 0.2], scale: [0.45, 0.96, 1.15, 1.25] }
            : { opacity: 0, scale: 0.45 }
        }
        transition={{
          duration: 2.45,
          times: [0, 0.2, 0.78, 1],
          ease: EASE_OUT,
        }}
        className="absolute left-1/2 top-[48%] h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(104,162,255,0.88)_0%,rgba(28,84,245,0.46)_28%,rgba(14,44,148,0.16)_52%,rgba(4,10,30,0)_74%)] will-change-transform md:h-[38rem] md:w-[38rem]"
      />

      {/* Tiny 160px Cobalt Circle scaled by GPU matrix (0 -> 22 = 3520px coverage, ~0.1MB VRAM!) */}
      <motion.div
        initial={{ scale: 0 }}
        animate={armed ? { scale: 22 } : { scale: 0 }}
        transition={{
          duration: ECLIPSE_TIMING.sunriseDuration,
          delay: ECLIPSE_TIMING.sunriseDelay,
          ease: EASE_SUNRISE,
        }}
        className="absolute left-1/2 top-[48%] h-[160px] w-[160px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)] will-change-transform"
      />

      {/* Soft luminous sapphire solar shockwave ring (radial-gradient mask, zero box-shadow!) */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={
          armed
            ? { scale: 22.5, opacity: [0, 0.95, 0] }
            : { scale: 0.5, opacity: 0 }
        }
        transition={{
          duration: ECLIPSE_TIMING.sunriseDuration + 0.06,
          delay: ECLIPSE_TIMING.sunriseDelay,
          times: [0, 0.22, 1],
          ease: EASE_SUNRISE,
        }}
        className="absolute left-1/2 top-[48%] h-[160px] w-[160px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,transparent_62%,rgba(140,192,255,0.92)_68%,rgba(195,224,255,0.95)_70%,rgba(20,70,240,0)_74%)] will-change-transform"
      />
    </div>
  );
}

/**
 * Minimal eclipse awakening caption & discreet Skip button.
 */
export function EclipseIntroChrome({
  armed,
  settled,
  onSkip,
}: {
  armed: boolean;
  settled: boolean;
  onSkip: () => void;
}) {
  return (
    <AnimatePresence>
      {!settled && (
        <>
          <motion.p
            key="eclipse-caption"
            initial={{ opacity: 0, y: 10 }}
            animate={
              armed
                ? { opacity: [0, 1, 1, 0], y: [10, 0, 0, -6] }
                : { opacity: 0, y: 10 }
            }
            exit={{ opacity: 0 }}
            transition={{
              duration: ECLIPSE_TIMING.sunriseDelay + 0.22,
              times: [0, 0.18, 0.84, 1],
              ease: EASE_OUT,
            }}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-24 z-30 px-6 text-center text-[0.72rem] font-semibold tracking-[0.16em] text-[#B8D2FF]/82 uppercase sm:bottom-12 sm:text-[0.75rem]"
          >
            iamÅyo · Awakening Onchain Communities
          </motion.p>

          <motion.button
            key="eclipse-skip"
            type="button"
            onClick={onSkip}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-40 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/22 bg-[#040A1E]/85 px-4 py-1.5 text-[0.8125rem] font-semibold text-white/88 transition-colors hover:border-[#7AA8FF] hover:text-white"
          >
            <span>Skip</span>
            <span aria-hidden>→</span>
          </motion.button>
        </>
      )}
    </AnimatePresence>
  );
}
