"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_SUNRISE = [0.76, 0, 0.24, 1] as const;

export type EclipsePhase = "slit" | "awaken" | "fill" | "sunrise" | "settled";

const PHASE_ORDER: Record<EclipsePhase, number> = {
  slit: 0,
  awaken: 1,
  fill: 2,
  sunrise: 3,
  settled: 4,
};

export function isAtLeastPhase(current: EclipsePhase, target: EclipsePhase) {
  return PHASE_ORDER[current] >= PHASE_ORDER[target];
}

/**
 * Single-take Chrome Portrait Eclipse intro choreography hook.
 * Coordinates directly with the real Hero stage so there is zero jump cut:
 *   0.00s (slit)    -> Vertical cobalt light slit expands into Ayo's oval with glowing solar corona
 *   0.42s (awaken)  -> 60fps head-raise video starts + wireframe A & O glide inward
 *   1.05s (fill)    -> Solid stark-white ink fills bottom-to-top across A, Y, O
 *   1.62s (sunrise) -> Radial royal-cobalt sunrise wave erupts from behind Ayo's portrait into live Hero
 *   2.58s (settled) -> Unlock scroll, clean up eclipse overlays
 */
export function useEclipseIntro() {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<EclipsePhase>("slit");
  const [skipped, setSkipped] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (reduce) {
      setPhase("settled");
      return;
    }

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const clearAll = () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };

    timersRef.current = [
      window.setTimeout(() => setPhase("awaken"), 420),
      window.setTimeout(() => setPhase("fill"), 1050),
      window.setTimeout(() => setPhase("sunrise"), 1620),
      window.setTimeout(() => {
        setPhase("settled");
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      }, 2580),
    ];

    return () => {
      clearAll();
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [reduce]);

  const skip = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setSkipped(true);
    setPhase("settled");
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }, []);

  return {
    phase: reduce ? ("settled" as EclipsePhase) : phase,
    skipped,
    skip,
  };
}

/**
 * Full-bleed midnight void + radial cobalt sunrise wave expanding straight
 * from behind Ayo's portrait oval into the live Cobalt Hero.
 */
export function EclipseSunriseBackdrop({ phase }: { phase: EclipsePhase }) {
  const isSunrise = isAtLeastPhase(phase, "sunrise");
  const isSettled = phase === "settled";

  if (isSettled) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Deep midnight void ground before cobalt sunrise sweeps across */}
      <div className="absolute inset-0 bg-[#040A1E]" />

      {/* Center Cobalt Solar Eclipse Corona blooming behind Ayo's portrait */}
      <motion.div
        initial={{ opacity: 0, scale: 0.32 }}
        animate={{
          opacity: isSunrise ? 0.25 : 1,
          scale: isAtLeastPhase(phase, "fill") ? 1.15 : 0.92,
        }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
        className="absolute left-1/2 top-[48%] h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(96,156,255,0.88)_0%,rgba(20,70,240,0.44)_40%,rgba(4,10,30,0)_72%)] blur-xl will-change-transform md:h-[44rem] md:w-[44rem]"
      />

      {/* Expanding Radial Royal-Cobalt Sunrise Wave (pure GPU transform: scale) */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: isSunrise ? 1 : 0 }}
        transition={{ duration: 0.92, ease: EASE_SUNRISE }}
        className="absolute left-1/2 top-[48%] h-[max(260vw,260vh)] w-[max(260vw,260vh)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)] will-change-transform"
      />

      {/* Luminous Sapphire Solar Shockwave Ring racing along the sunrise edge */}
      <motion.div
        initial={{ scale: 0.04, opacity: 0 }}
        animate={
          isSunrise
            ? { scale: 1.04, opacity: [0, 0.95, 0] }
            : { scale: 0.04, opacity: 0 }
        }
        transition={{
          duration: 0.96,
          times: [0, 0.28, 1],
          ease: EASE_SUNRISE,
        }}
        className="absolute left-1/2 top-[48%] h-[max(260vw,260vh)] w-[max(260vw,260vh)] -translate-x-1/2 -translate-y-1/2 rounded-full border-[4px] border-[#8CC0FF] shadow-[0_0_54px_rgba(120,180,255,0.85)] will-change-transform"
      />
    </div>
  );
}

/**
 * Minimal eclipse awakening caption & discreet Skip button visible only
 * while the single-take eclipse intro is active.
 */
export function EclipseIntroChrome({
  phase,
  onSkip,
}: {
  phase: EclipsePhase;
  onSkip: () => void;
}) {
  const showCaption = !isAtLeastPhase(phase, "sunrise");
  const showSkip = phase !== "settled";

  return (
    <>
      <AnimatePresence>
        {showCaption && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.42, ease: EASE_OUT }}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-24 z-30 px-6 text-center text-[0.72rem] font-semibold tracking-[0.16em] text-[#B8D2FF]/80 uppercase sm:bottom-12 sm:text-[0.75rem]"
          >
            iamÅyo · Awakening Onchain Communities
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSkip && (
          <motion.button
            type="button"
            onClick={onSkip}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-6 right-6 z-40 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/22 bg-[#040A1E]/70 px-4 py-1.5 text-[0.8125rem] font-semibold text-white/85 backdrop-blur-md transition-colors hover:border-[#7AA8FF] hover:text-white"
          >
            <span>Skip</span>
            <span aria-hidden>→</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
