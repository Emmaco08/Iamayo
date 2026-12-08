"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_SHUTTER = [0.76, 0, 0.24, 1] as const;

type Phase = "draw" | "reveal" | "done";

const SHUTTER_COLUMNS = [0, 1, 2, 3];

export function IntroPreloader({ onFinish }: { onFinish: () => void }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("draw");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reduce) {
      setPhase("done");
      onFinish();
      return;
    }

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    // Smooth exponential count-up 0 -> 100 synchronized with live calligraphic signature draw
    const countControls = animate(0, 100, {
      duration: 1.25,
      ease: EASE_OUT,
      onUpdate: (latest) => setProgress(Math.round(latest)),
    });

    // Beat 2 (1.38s): Centerpiece signature + progress gauge lifts smoothly and 4 vertical shutters sweep upward
    const revealTimer = window.setTimeout(() => {
      setPhase("reveal");
    }, 1380);

    // Beat 3 (1.62s): Trigger Hero animations & 60fps head-raise portrait video right as the center columns clear
    const heroTriggerTimer = window.setTimeout(() => {
      onFinish();
    }, 1640);

    // Beat 4 (2.32s): Shutters completely clear viewport -> unmount & unlock scroll
    const doneTimer = window.setTimeout(() => {
      setPhase("done");
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    }, 2320);

    return () => {
      countControls.stop();
      window.clearTimeout(revealTimer);
      window.clearTimeout(heroTriggerTimer);
      window.clearTimeout(doneTimer);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [reduce, onFinish]);

  function handleSkip() {
    setPhase("done");
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    onFinish();
  }

  const isRevealing = phase === "reveal";

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          role="status"
          aria-label="Loading Ayo portfolio"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          className="fixed inset-0 z-[90] overflow-hidden select-none"
        >
          {/* 4-Column Architectural Midnight-Cobalt Shutter Curtain */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 grid grid-cols-4"
          >
            {SHUTTER_COLUMNS.map((col) => (
              <motion.div
                key={col}
                initial={{ y: "0%" }}
                animate={isRevealing ? { y: "-104%" } : { y: "0%" }}
                transition={{
                  duration: 0.72,
                  delay: isRevealing ? 0.12 + col * 0.065 : 0,
                  ease: EASE_SHUTTER,
                }}
                className="relative h-full w-full bg-[#040A1E] will-change-transform"
              >
                {/* Luminous cobalt leading edge along the lifting shutter bottom */}
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#1446F0] via-[#5E8EFF] to-[#1446F0] opacity-85" />
                {/* Subtle vertical seam hairline between columns */}
                {col > 0 && (
                  <span className="absolute inset-y-0 left-0 w-px bg-white/[0.04]" />
                )}
              </motion.div>
            ))}
          </div>

          {/* Living Cobalt Studio Aura behind dead-center signature */}
          <motion.div
            aria-hidden
            animate={
              isRevealing
                ? { opacity: 0, scale: 1.12 }
                : { opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="ambient-orb-a absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(20,70,240,0.42)_0%,rgba(20,70,240,0.08)_46%,transparent_72%)] blur-2xl" />
            <div className="ambient-orb-b absolute left-[35%] top-[42%] h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(94,142,255,0.22)_0%,transparent_70%)] blur-2xl" />
          </motion.div>

          {/* Perfectly Balanced Centerpiece: Live Calligraphic Åyo Signature + Precision Gauge */}
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6">
            <motion.div
              animate={
                isRevealing
                  ? { y: -28, opacity: 0, scale: 0.96 }
                  : { y: 0, opacity: 1, scale: 1 }
              }
              transition={{ duration: 0.36, ease: EASE_OUT }}
              className="flex w-full max-w-[20rem] flex-col items-center will-change-transform"
            >
              {/* Monumental Live-Drawing Calligraphic Åyo Signature */}
              <svg
                viewBox="0 0 128 48"
                className="h-auto w-[min(64vw,17.5rem)] overflow-visible"
                fill="none"
                aria-hidden="true"
              >
                {/* Luminous Entry Loop */}
                <motion.path
                  d="M 4 26.5 C 1.2 35.5, 9.2 43.2, 17.2 36.2 C 24.2 30.0, 29.5 17.2, 35.8 12.4"
                  stroke="#7AA4FF"
                  strokeOpacity="0.65"
                  strokeWidth="2.15"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.65, ease: EASE_OUT, delay: 0.05 }}
                />
                {/* Nordic Å Halo Ring */}
                <motion.path
                  d="M 35.6 6.8 C 35.3 4.0, 42.0 3.6, 42.4 6.5 C 42.7 9.2, 35.9 9.5, 35.6 6.8 Z"
                  stroke="#9FC0FF"
                  strokeWidth="2.15"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, ease: EASE_OUT, delay: 0.42 }}
                />
                {/* Primary Calligraphic A Stroke */}
                <motion.path
                  d="M 13.5 36.5 C 19.5 29.2, 30.2 13.5, 37.2 12.5 C 39.5 12.2, 41.4 22.5, 44.6 32.5"
                  stroke="#FFFFFF"
                  strokeWidth="3.05"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.62, ease: EASE_OUT, delay: 0.14 }}
                />
                {/* Fluid Cursive "yo" + Signature Tail Flourish */}
                <motion.path
                  d="M 22.2 25.8 C 33.2 23.2, 46.0 21.0, 56.5 20.2 C 55.5 26.8, 57.5 30.0, 61.5 30.0 C 65.5 30.0, 69.0 24.5, 70.8 19.8 C 69.0 28.5, 66.8 43.2, 59.8 43.2 C 55.0 43.2, 55.8 36.5, 63.8 32.2 C 71.5 28.0, 79.5 24.8, 86.2 22.6 C 85.0 27.5, 88.2 30.2, 93.5 30.2 C 99.0 30.2, 102.5 25.8, 100.8 21.4 C 99.2 17.8, 92.5 18.0, 89.0 21.8 C 87.2 24.0, 95.5 25.2, 121.0 18.8"
                  stroke="#FFFFFF"
                  strokeWidth="3.05"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.88, ease: EASE_OUT, delay: 0.24 }}
                />
              </svg>

              {/* Precision Hairline Gauge + Balanced Metadata Row */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.18 }}
                className="mt-8 w-full max-w-[16.5rem]"
              >
                <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/12">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 1.22, ease: EASE_OUT, delay: 0.05 }}
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#1446F0] via-[#6896FF] to-white"
                  />
                </div>

                <div className="mt-3.5 flex items-center justify-between text-[0.75rem] font-medium tracking-[0.02em]">
                  <span className="text-white/62">
                    Web3 Community · Solana
                  </span>
                  <span className="num font-semibold text-[#9FC0FF]">
                    {String(progress).padStart(2, "0")}%
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Discreet Skip button */}
          <motion.button
            type="button"
            onClick={handleSkip}
            initial={{ opacity: 0 }}
            animate={isRevealing ? { opacity: 0 } : { opacity: 1 }}
            transition={{ delay: isRevealing ? 0 : 0.35, duration: 0.25 }}
            className="fixed bottom-6 right-6 z-30 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-4 py-1.5 text-[0.8125rem] font-semibold text-white/80 backdrop-blur-md transition-colors hover:border-[#6896FF] hover:bg-white/14 hover:text-white"
          >
            <span>Skip</span>
            <span aria-hidden>→</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
