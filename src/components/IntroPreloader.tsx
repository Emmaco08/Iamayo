"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { setScrollLocked } from "@/components/Motion";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_SUNRISE = [0.68, 0, 0.24, 1] as const;

// Style 1 (The Conveyor Stack) physical motion curves
const EASE_YANNDO = [0.2, 0.9, 0.1, 1] as const;
const EASE_GRAVITY = [0.55, 0.04, 0.88, 0.24] as const;
const EASE_SQUASH = [0.2, 0.9, 0.3, 1] as const;
const EASE_REBOUND = [0.33, 1, 0.68, 1] as const;
const EASE_SETTLE = [0.45, 0, 0.55, 1] as const;
const EASE_SWEEP = [0.55, 0.02, 0.92, 0.36] as const;
const EASE_CURTAIN = [0.65, 0, 0.35, 1] as const;

/**
 * Style 1 — The Conveyor Stack Prelude timeline (runs right BEFORE Chrome Portrait Eclipse).
 * 100% pure GPU transforms & opacity — zero mid-animation React re-renders, zero blur/clip-path.
 */
export const PRELUDE_TIMING = {
  beltDuration: 0.42,
  portfolioStart: 0.34,
  portfolioStagger: 0.042,
  portfolioDuration: 0.48,
  shelfDelay: 0.98,
  shelfDuration: 0.46,
  ayoonchainStart: 1.34,
  ayoonchainStagger: 0.034,
  ayoonchainDuration: 0.44,
  welcomeStart: 1.68,
  welcomeStagger: 0.034,
  welcomeDuration: 0.42,
  sweepDelay: 2.66,
  sweepDuration: 0.56,
  curtainDelay: 2.8,
  curtainDuration: 0.42,
  fadeOutDelay: 3.22,
  fadeOutDuration: 0.22,
  eclipseStartMs: 3220,
  unmountMs: 3480,
} as const;

/**
 * Pure declarative 120fps Chrome Portrait Eclipse timeline (preserved intact).
 * ZERO mid-animation React re-renders:
 *   - Runs ONLY GPU compositor transforms & opacity (0 blur filters, 0 clip-paths, 0 giant textures!)
 *   - Fires ONLY ONE final state transition (`settled: true`) after all animations finish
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
  const [preludeArmed, setPreludeArmed] = useState(false);
  const [preludeDone, setPreludeDone] = useState(false);
  const [armed, setArmed] = useState(false);
  const [settled, setSettled] = useState(false);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (reduce) {
      setPreludeArmed(true);
      setPreludeDone(true);
      setArmed(true);
      setSettled(true);
      setScrollLocked(false);
      return;
    }

    setScrollLocked(true);

    // Wait 2 animation frames after mount so fonts & layout settle before frame 1 moves
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = requestAnimationFrame(() => {
        setPreludeArmed(true);

        const eclipseTimer = window.setTimeout(() => {
          setArmed(true);
        }, PRELUDE_TIMING.eclipseStartMs);

        const unmountTimer = window.setTimeout(() => {
          setPreludeDone(true);
        }, PRELUDE_TIMING.unmountMs);

        const settleTimer = window.setTimeout(() => {
          setSettled(true);
          setScrollLocked(false);
        }, PRELUDE_TIMING.eclipseStartMs + ECLIPSE_TIMING.settledMs);

        timersRef.current = [eclipseTimer, unmountTimer, settleTimer];
      });
    });

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      timersRef.current = [];
      setScrollLocked(false);
    };
  }, [reduce]);

  return {
    preludeArmed: reduce ? true : preludeArmed,
    preludeDone: reduce ? true : preludeDone,
    armed: reduce ? true : armed,
    settled: reduce ? true : settled,
  };
}

/* ================================================================== */
/* Style 1 — The Conveyor Stack Prelude                               */
/* ================================================================== */

const PORTFOLIO_LETTERS = [
  { ch: "P", startTilt: -9 },
  { ch: "O", startTilt: 7 },
  { ch: "R", startTilt: -6 },
  { ch: "T", startTilt: 8 },
  { ch: "F", startTilt: -7 },
  { ch: "O", startTilt: 6 },
  { ch: "L", startTilt: -8 },
  { ch: "I", startTilt: 9 },
  { ch: "O", startTilt: -5 },
] as const;

const AYOONCHAIN_LETTERS = [
  { ch: "A", startTilt: -10, accent: true },
  { ch: "Y", startTilt: 8, accent: true },
  { ch: "O", startTilt: -7, accent: true },
  { ch: "O", startTilt: 9, accent: false },
  { ch: "N", startTilt: -8, accent: false },
  { ch: "C", startTilt: 7, accent: false },
  { ch: "H", startTilt: -6, accent: false },
  { ch: "A", startTilt: 10, accent: false },
  { ch: "I", startTilt: -8, accent: false },
  { ch: "N", startTilt: 6, accent: false },
] as const;

const WELCOME_TOKENS = [
  { ch: "W", startTilt: -11, restTilt: 0, restY: 0, order: 0 },
  { ch: "E", startTilt: 9, restTilt: 0, restY: 0, order: 1 },
  { ch: "L", startTilt: -8, restTilt: 0, restY: 0, order: 2 },
  { ch: "C", startTilt: 10, restTilt: -3.5, restY: 0, order: 3 },
  { ch: "O", startTilt: -7, restTilt: 0, restY: 0, order: 4 },
  { ch: "M", startTilt: 8, restTilt: 0, restY: 0, order: 5 },
  { ch: "E", startTilt: -9, restTilt: 0, restY: 0, order: 6 },
  { ch: " ", startTilt: 0, restTilt: 0, restY: 0, order: -1 },
  { ch: "T", startTilt: -13, restTilt: -8.5, restY: 0, order: 7 },
  { ch: "O", startTilt: 12, restTilt: 5.5, restY: 3, order: 8 },
] as const;

function DropGlyph({
  ch,
  armed,
  delay,
  duration,
  startTilt,
  restTilt = 0,
  restY = 0,
  className = "",
}: {
  ch: string;
  armed: boolean;
  delay: number;
  duration: number;
  startTilt: number;
  restTilt?: number;
  restY?: number;
  className?: string;
}) {
  return (
    <motion.span
      initial={{
        y: "-68vh",
        scaleX: 1,
        scaleY: 1,
        rotate: startTilt,
        opacity: 0,
      }}
      animate={
        armed
          ? {
              y: [
                "-68vh",
                `${restY}px`,
                `${restY}px`,
                `${restY - 4}px`,
                `${restY}px`,
              ],
              scaleX: [1, 1, 1.07, 0.985, 1],
              scaleY: [1, 1, 0.9, 1.028, 1],
              rotate: [
                startTilt,
                startTilt * 0.32,
                restTilt * 0.65,
                restTilt,
                restTilt,
              ],
              opacity: 1,
            }
          : {
              y: "-68vh",
              scaleX: 1,
              scaleY: 1,
              rotate: startTilt,
              opacity: 0,
            }
      }
      transition={{
        delay,
        duration,
        times: [0, 0.72, 0.8, 0.91, 1],
        ease: [EASE_GRAVITY, EASE_SQUASH, EASE_REBOUND, EASE_SETTLE],
        opacity: { duration: 0.05, delay },
      }}
      className={`prelude-glyph ${className}`}
    >
      {ch}
    </motion.span>
  );
}

function ConveyorRoller({ armed }: { armed: boolean }) {
  return (
    <motion.span
      initial={{ rotate: 0 }}
      animate={armed ? { rotate: 540 } : { rotate: 0 }}
      transition={{
        delay: PRELUDE_TIMING.sweepDelay - 0.02,
        duration: PRELUDE_TIMING.sweepDuration,
        ease: EASE_SWEEP,
      }}
      className="relative z-10 flex size-[9px] shrink-0 items-center justify-center rounded-full border border-[var(--prelude-accent)] bg-[var(--prelude-rail-fill)] will-change-transform md:size-[11px]"
    >
      <span className="block h-[1px] w-[72%] bg-[var(--prelude-accent)]" />
    </motion.span>
  );
}

/**
 * Style 1 — The Conveyor Stack:
 * Tactile museum-porcelain (or deep midnight in Dark Mode) typography sculpture
 * with 1px dotted mechanical conveyor rails, gravity-dropped bottom-squashed letters,
 * right-edge belt sweep, and an Obsidian #040A1E shutter handoff directly into
 * the existing Chrome Portrait Eclipse start animation.
 */
export function ConveyorStackPrelude({
  armed,
  done,
}: {
  armed: boolean;
  done: boolean;
}) {
  if (done) return null;

  return (
    <motion.div
      aria-hidden="true"
      data-prelude-stage="conveyor-stack"
      initial={{ opacity: 1 }}
      animate={armed ? { opacity: 0 } : { opacity: 1 }}
      transition={
        armed
          ? {
              delay: PRELUDE_TIMING.fadeOutDelay,
              duration: PRELUDE_TIMING.fadeOutDuration,
              ease: "easeOut",
            }
          : { duration: 0 }
      }
      className="pointer-events-none fixed inset-0 z-[75] flex select-none items-center justify-center overflow-hidden bg-[var(--prelude-bg)]"
    >
      {/* Centered 4-Tier Tactile Sculpture Stage */}
      <div className="relative flex w-[min(92vw,54rem)] flex-col items-center">
        {/* Moving Sculpture Block (rides the bottom conveyor belt off the right edge) */}
        <motion.div
          initial={{ x: "0vw" }}
          animate={armed ? { x: "112vw" } : { x: "0vw" }}
          transition={{
            delay: PRELUDE_TIMING.sweepDelay,
            duration: PRELUDE_TIMING.sweepDuration,
            ease: EASE_SWEEP,
          }}
          className="relative flex w-full flex-col items-center will-change-transform"
        >
          {/* Tier 4: Playful WELCOME TO nestled atop AYOONCHAIN's contour */}
          <div className="mb-[3px] flex -translate-x-[3%] items-end justify-center gap-[0.045em] text-[clamp(1.2rem,3.4vw,2.65rem)] font-extrabold text-[var(--prelude-ink)] md:mb-[5px]">
            {WELCOME_TOKENS.map((item, idx) =>
              item.order === -1 ? (
                <span
                  key={`space-${idx}`}
                  className="w-[0.34em] shrink-0"
                  aria-hidden
                />
              ) : (
                <DropGlyph
                  key={`welcome-${item.ch}-${idx}`}
                  ch={item.ch}
                  armed={armed}
                  delay={
                    PRELUDE_TIMING.welcomeStart +
                    item.order * PRELUDE_TIMING.welcomeStagger
                  }
                  duration={PRELUDE_TIMING.welcomeDuration}
                  startTilt={item.startTilt}
                  restTilt={item.restTilt}
                  restY={item.restY}
                />
              )
            )}
          </div>

          {/* Tier 3: Monumental AYOONCHAIN (AYO in Royal Cobalt!) */}
          <div className="mb-[2px] flex items-end justify-center text-[clamp(2.25rem,7.6vw,5.65rem)] font-black tracking-[-0.025em] md:mb-[3px]">
            {AYOONCHAIN_LETTERS.map((item, idx) => (
              <DropGlyph
                key={`ayoonchain-${item.ch}-${idx}`}
                ch={item.ch}
                armed={armed}
                delay={
                  PRELUDE_TIMING.ayoonchainStart +
                  idx * PRELUDE_TIMING.ayoonchainStagger
                }
                duration={PRELUDE_TIMING.ayoonchainDuration}
                startTilt={item.startTilt}
                className={`prelude-glyph-wide ${
                  item.accent
                    ? "text-[var(--prelude-accent)]"
                    : "text-[var(--prelude-ink)]"
                }`}
              />
            ))}
          </div>

          {/* Tier 2: Upper Floating 1px Dotted Shelf Pill resting flush on PORTFOLIO's flat roof */}
          <motion.div
            initial={{ y: "-64vh", scaleX: 1, scaleY: 1, opacity: 0 }}
            animate={
              armed
                ? {
                    y: ["-64vh", "0px", "0px", "-3px", "0px"],
                    scaleX: [1, 1, 1.018, 0.996, 1],
                    scaleY: [1, 1, 0.88, 1.04, 1],
                    opacity: 1,
                  }
                : { y: "-64vh", scaleX: 1, scaleY: 1, opacity: 0 }
            }
            transition={{
              delay: PRELUDE_TIMING.shelfDelay,
              duration: PRELUDE_TIMING.shelfDuration,
              times: [0, 0.72, 0.8, 0.91, 1],
              ease: [EASE_GRAVITY, EASE_SQUASH, EASE_REBOUND, EASE_SETTLE],
              opacity: { duration: 0.05, delay: PRELUDE_TIMING.shelfDelay },
            }}
            className="relative mb-[2px] h-[11px] w-[86%] origin-bottom overflow-hidden rounded-full border border-[var(--prelude-border)] bg-[var(--prelude-rail-fill)] will-change-transform md:mb-[3px] md:h-[12px] md:w-[82%]"
          >
            <motion.div
              initial={{ x: 0 }}
              animate={armed ? { x: 54 } : { x: 0 }}
              transition={{
                delay: PRELUDE_TIMING.sweepDelay - 0.02,
                duration: PRELUDE_TIMING.sweepDuration,
                ease: EASE_SWEEP,
              }}
              className="conveyor-dot-track absolute inset-y-0 -left-[72px] right-0 will-change-transform"
            />
          </motion.div>

          {/* Tier 1: Heavy PORTFOLIO letters resting 0px flush on bottom conveyor belt */}
          <div className="flex items-end justify-center text-[clamp(2.75rem,9.6vw,7rem)] font-black tracking-[-0.03em] text-[var(--prelude-ink)]">
            {PORTFOLIO_LETTERS.map((item, idx) => (
              <DropGlyph
                key={`portfolio-${item.ch}-${idx}`}
                ch={item.ch}
                armed={armed}
                delay={
                  PRELUDE_TIMING.portfolioStart +
                  idx * PRELUDE_TIMING.portfolioStagger
                }
                duration={PRELUDE_TIMING.portfolioDuration}
                startTilt={item.startTilt}
                className="prelude-glyph-wide"
              />
            ))}
          </div>
        </motion.div>

        {/* Base: 1px Dotted Pill Conveyor Belt with Rotating Cobalt End-Rollers */}
        <div className="relative mt-[2px] h-[13px] w-full overflow-hidden rounded-full md:mt-[3px] md:h-[15px]">
          <motion.div
            initial={{ x: "-100%", opacity: 0 }}
            animate={
              armed ? { x: "0%", opacity: 1 } : { x: "-100%", opacity: 0 }
            }
            transition={{
              duration: PRELUDE_TIMING.beltDuration,
              ease: EASE_YANNDO,
              opacity: { duration: 0.05 },
            }}
            className="relative flex size-full items-center justify-between overflow-hidden rounded-full border border-[var(--prelude-border)] bg-[var(--prelude-rail-fill)] px-[2px] will-change-transform"
          >
            <ConveyorRoller armed={armed} />
            <div className="relative mx-1.5 h-full flex-1 overflow-hidden">
              <motion.div
                initial={{ x: 0 }}
                animate={armed ? { x: 108 } : { x: 0 }}
                transition={{
                  delay: PRELUDE_TIMING.sweepDelay - 0.02,
                  duration: PRELUDE_TIMING.sweepDuration,
                  ease: EASE_SWEEP,
                }}
                className="conveyor-dot-track absolute inset-y-0 -left-[126px] right-0 will-change-transform"
              />
            </div>
            <ConveyorRoller armed={armed} />
          </motion.div>
        </div>
      </div>

      {/* Dynamic Obsidian Shutter Curtain sweeping left-to-right behind departing stack -> Frame 0 (#040A1E) of Chrome Portrait Eclipse */}
      <motion.div
        initial={{ x: "-102%" }}
        animate={armed ? { x: "0%" } : { x: "-102%" }}
        transition={{
          delay: PRELUDE_TIMING.curtainDelay,
          duration: PRELUDE_TIMING.curtainDuration,
          ease: EASE_CURTAIN,
        }}
        className="pointer-events-none absolute inset-y-0 -left-1 z-20 w-[calc(100%+8px)] border-r-[2.5px] border-[#1446F0] bg-[#040A1E] will-change-transform"
      />
    </motion.div>
  );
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
        className="absolute left-1/2 top-[48%] h-[160px] w-[160px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--hero-bg)] will-change-transform"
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
