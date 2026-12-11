"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { setScrollLocked } from "@/components/Motion";
import {
  createConveyorPhysicsWorld,
  stepConveyorPhysicsWorld,
  type GlyphSpec,
} from "@/lib/conveyor-physics";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_SUNRISE = [0.68, 0, 0.24, 1] as const;

function easeYanndo(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - u, 3.8);
}

function easeInOutCubic(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

/**
 * Style 1 — The Conveyor Stack Prelude timeline (real 240Hz rigid-body physics, runs BEFORE Chrome Portrait Eclipse).
 * Every letter drops distinctly ONE BY ONE with real gravity, corner-first strikes, multi-bounce restitution,
 * rotational rocking, neighbor shudder, belt/shelf spring recoil, and motorized sweep inertia.
 */
export const PRELUDE_TIMING = {
  beltDuration: 0.36,
  portfolioStart: 0.24,
  portfolioStagger: 0.092,
  shelfRelease: 1.56,
  ayoonchainStart: 1.98,
  ayoonchainStagger: 0.068,
  welcomeStart: 2.86,
  welcomeStagger: 0.068,
  sweepStart: 4.66,
  sweepDuration: 0.58,
  curtainStart: 4.82,
  curtainDuration: 0.42,
  fadeOutStart: 5.24,
  fadeOutDuration: 0.22,
  unmountAt: 5.5,
} as const;

/**
 * Pure declarative 120fps Chrome Portrait Eclipse timeline (preserved 100% intact).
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

  const eclipseTriggeredRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);

  const handleEclipseStart = useCallback(() => {
    if (eclipseTriggeredRef.current) return;
    eclipseTriggeredRef.current = true;
    setArmed(true);

    const settleTimer = window.setTimeout(() => {
      setSettled(true);
      setScrollLocked(false);
    }, ECLIPSE_TIMING.settledMs);
    timersRef.current.push(settleTimer);
  }, []);

  const handlePreludeDone = useCallback(() => {
    setPreludeDone(true);
  }, []);

  useEffect(() => {
    if (reduce) {
      eclipseTriggeredRef.current = true;
      setPreludeArmed(true);
      setPreludeDone(true);
      setArmed(true);
      setSettled(true);
      setScrollLocked(false);
      return;
    }

    setScrollLocked(true);

    // Wait 2 frames after mount so initial layout settles cleanly before physics frame 1
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = requestAnimationFrame(() => {
        setPreludeArmed(true);

        // Background-tab safety fallback in case rAF is throttled while tab is hidden
        const fallbackTimer = window.setTimeout(() => {
          handleEclipseStart();
          setPreludeDone(true);
        }, 7600);
        timersRef.current.push(fallbackTimer);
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
  }, [reduce, handleEclipseStart]);

  return {
    preludeArmed: reduce ? true : preludeArmed,
    preludeDone: reduce ? true : preludeDone,
    armed: reduce ? true : armed,
    settled: reduce ? true : settled,
    handleEclipseStart,
    handlePreludeDone,
  };
}

/* ================================================================== */
/* Style 1 — The Conveyor Stack (240Hz Rigid-Body Physics Prelude)    */
/* ================================================================== */

const PORTFOLIO_ITEMS = [
  { ch: "P", angle: -17, omega: -0.9, vx: 12 },
  { ch: "O", angle: 15, omega: 1.1, vx: -10 },
  { ch: "R", angle: -14, omega: -1.0, vx: 8 },
  { ch: "T", angle: 16, omega: 0.85, vx: -11 },
  { ch: "F", angle: -15, omega: -1.15, vx: 9 },
  { ch: "O", angle: 14, omega: 0.95, vx: -8 },
  { ch: "L", angle: -16, omega: -0.8, vx: 10 },
  { ch: "I", angle: 11, omega: 0.6, vx: -6 },
  { ch: "O", angle: -15, omega: -1.0, vx: 9 },
] as const;

const AYOONCHAIN_ITEMS = [
  { ch: "A", angle: -18, omega: -1.1, vx: 10, accent: true },
  { ch: "Y", angle: 16, omega: 1.2, vx: -9, accent: true },
  { ch: "O", angle: -14, omega: -0.95, vx: 8, accent: true },
  { ch: "O", angle: 17, omega: 1.05, vx: -10, accent: false },
  { ch: "N", angle: -15, omega: -1.2, vx: 9, accent: false },
  { ch: "C", angle: 14, omega: 0.9, vx: -7, accent: false },
  { ch: "H", angle: -16, omega: -1.0, vx: 8, accent: false },
  { ch: "A", angle: 15, omega: 1.1, vx: -9, accent: false },
  { ch: "I", angle: -10, omega: -0.7, vx: 5, accent: false },
  { ch: "N", angle: 15, omega: 1.0, vx: -8, accent: false },
  { ch: "’", angle: -10, omega: -0.65, vx: 4, accent: false },
  { ch: "S", angle: 16, omega: 1.05, vx: -8, accent: false },
] as const;

const WELCOME_ITEMS = [
  { ch: "W", angle: -19, omega: -1.4, vx: 8, restAngle: 0, restY: 0, order: 0 },
  { ch: "E", angle: 16, omega: 1.3, vx: -7, restAngle: 0, restY: 0, order: 1 },
  { ch: "L", angle: -15, omega: -1.2, vx: 6, restAngle: 0, restY: 0, order: 2 },
  { ch: "C", angle: 18, omega: 1.5, vx: -8, restAngle: 0, restY: 0, order: 3 },
  { ch: "O", angle: -15, omega: -1.1, vx: 7, restAngle: 0, restY: 0, order: 4 },
  { ch: "M", angle: 17, omega: 1.3, vx: -6, restAngle: 0, restY: 0, order: 5 },
  { ch: "E", angle: -16, omega: -1.4, vx: 7, restAngle: 0, restY: 0, order: 6 },
  { ch: " ", angle: 0, omega: 0, vx: 0, restAngle: 0, restY: 0, order: -1 },
  { ch: "T", angle: -20, omega: -1.5, vx: -7, restAngle: 0, restY: 0, order: 7 },
  { ch: "O", angle: 18, omega: 1.4, vx: 7, restAngle: 0, restY: 0, order: 8 },
] as const;

const HIDDEN_STYLE = {
  opacity: 0,
  transform: "translate3d(0, -100vh, 0)",
} as const;

/**
 * Style 1 — The Conveyor Stack:
 * Driven by a real 240Hz 2D rigid-body physics engine writing pure GPU transforms
 * directly to DOM refs (ZERO mid-animation React re-renders, ZERO cartoon squash):
 * - Bottom 1px dotted conveyor belt unfurls left-to-right
 * - PORTFOLIO, upper shelf, AYOONCHAIN (AYO cobalt), and WELCOME TO drop ONE BY ONE
 *   with true free-fall acceleration, corner-first strikes, multi-bounce restitution,
 *   rotational rocking, neighbor shudder, and belt/shelf spring recoil
 * - Motorized conveyor sweep + inertia lean -> Obsidian #040A1E curtain -> Chrome Portrait Eclipse
 */
export function ConveyorStackPrelude({
  armed,
  done,
  onEclipseStart,
  onPreludeDone,
}: {
  armed: boolean;
  done: boolean;
  onEclipseStart: () => void;
  onPreludeDone: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);

  // Bottom conveyor belt refs
  const beltStageRef = useRef<HTMLDivElement>(null);
  const beltBarRef = useRef<HTMLDivElement>(null);
  const beltDotsRef = useRef<HTMLDivElement>(null);
  const leftRollerRef = useRef<HTMLSpanElement>(null);
  const rightRollerRef = useRef<HTMLSpanElement>(null);

  // Tier group refs (for synchronized sweep + structural recoil + launch inertia lean)
  const tier1RowRef = useRef<HTMLDivElement>(null);
  const tier3RowRef = useRef<HTMLDivElement>(null);
  const tier4RowRef = useRef<HTMLDivElement>(null);

  // Upper floating shelf refs
  const shelfRef = useRef<HTMLDivElement>(null);
  const shelfDotsRef = useRef<HTMLDivElement>(null);

  // Individual glyph DOM refs
  const tier1Refs = useRef<(HTMLSpanElement | null)[]>([]);
  const tier3Refs = useRef<(HTMLSpanElement | null)[]>([]);
  const tier4Refs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (!armed || done) return;

    let cancelled = false;
    let rafId = 0;

    const startPhysics = () => {
      if (cancelled) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const mobileScale = Math.max(0.45, Math.min(1, vw / 1280));

      const measureRow = (
        rowEl: HTMLDivElement | null,
        els: (HTMLSpanElement | null)[]
      ) => {
        const rowMid = (rowEl?.offsetWidth ?? 600) * 0.5;
        return els.map((el) => {
          if (!el) return { w: 48, h: 64, restX: 0 };
          const w = el.offsetWidth || 48;
          const h = el.offsetHeight || 64;
          const restX = el.offsetLeft + w * 0.5 - rowMid;
          return { w, h, restX };
        });
      };

      const m1 = measureRow(tier1RowRef.current, tier1Refs.current);
      const m3 = measureRow(tier3RowRef.current, tier3Refs.current);
      const m4 = measureRow(tier4RowRef.current, tier4Refs.current);

      const glyphSpecs: GlyphSpec[] = [];

      // Tier 1: Heavy solid PORTFOLIO blocks dropping ONE BY ONE onto bottom conveyor belt
      PORTFOLIO_ITEMS.forEach((item, idx) => {
        const { w, h, restX } = m1[idx] ?? { w: 72, h: 96, restX: 0 };
        glyphSpecs.push({
          tier: 1,
          index: idx,
          w,
          h,
          restX,
          releaseTime:
            PRELUDE_TIMING.portfolioStart +
            idx * PRELUDE_TIMING.portfolioStagger,
          startAngleDeg: item.angle,
          startOmega: item.omega,
          startVx: item.vx * mobileScale,
          restAngleDeg: 0,
          restYOffset: 0,
          restitution: 0.39,
          friction: 0.62,
          massScale: 1.25,
        });
      });

      // Tier 3: Medium-heavy AYOONCHAIN blocks dropping ONE BY ONE onto floating upper shelf
      AYOONCHAIN_ITEMS.forEach((item, idx) => {
        const { w, h, restX } = m3[idx] ?? { w: 60, h: 78, restX: 0 };
        glyphSpecs.push({
          tier: 3,
          index: idx,
          w,
          h,
          restX,
          releaseTime:
            PRELUDE_TIMING.ayoonchainStart +
            idx * PRELUDE_TIMING.ayoonchainStagger,
          startAngleDeg: item.angle,
          startOmega: item.omega,
          startVx: item.vx * mobileScale,
          restAngleDeg: 0,
          restYOffset: 0,
          restitution: 0.41,
          friction: 0.58,
          massScale: 1.0,
        });
      });

      // Tier 4: Lighter crisp WELCOME TO blocks dropping ONE BY ONE atop AYOONCHAIN
      WELCOME_ITEMS.forEach((item) => {
        if (item.order === -1) return;
        const idx = item.order;
        const { w, h, restX } = m4[idx] ?? { w: 32, h: 36, restX: 0 };
        glyphSpecs.push({
          tier: 4,
          index: idx,
          w,
          h,
          restX,
          releaseTime:
            PRELUDE_TIMING.welcomeStart + idx * PRELUDE_TIMING.welcomeStagger,
          startAngleDeg: item.angle,
          startOmega: item.omega,
          startVx: item.vx * mobileScale,
          restAngleDeg: item.restAngle,
          restYOffset: item.restY * mobileScale,
          restitution: 0.45,
          friction: 0.54,
          massScale: 0.65,
        });
      });

      const shelfW = shelfRef.current?.offsetWidth || Math.min(vw * 0.78, 700);
      const shelfH = shelfRef.current?.offsetHeight || 12;

      const world = createConveyorPhysicsWorld({
        viewportW: vw,
        viewportH: vh,
        glyphSpecs,
        shelfWidth: shelfW,
        shelfHeight: shelfH,
        shelfReleaseTime: PRELUDE_TIMING.shelfRelease,
        sweepStart: PRELUDE_TIMING.sweepStart,
        sweepDuration: PRELUDE_TIMING.sweepDuration,
      });

      let lastTs = performance.now();
      let eclipseFired = false;
      let doneFired = false;

      const tick = (now: number) => {
        if (cancelled) return;
        const frameDt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
        lastTs = now;

        stepConveyorPhysicsWorld(world, frameDt);
        const t = world.time;

        // 1. Bottom Conveyor Belt unfurl + vertical impact recoil + rollers + dot track
        const beltBar = beltBarRef.current;
        if (beltBar) {
          const bu = Math.min(1, t / PRELUDE_TIMING.beltDuration);
          const bx = -100 + easeYanndo(bu) * 100;
          beltBar.style.opacity = bu < 0.08 ? (bu / 0.08).toFixed(3) : "1";
          beltBar.style.transform = `translate3d(${bx.toFixed(2)}%, 0, 0)`;
        }

        const beltStage = beltStageRef.current;
        if (beltStage) {
          beltStage.style.transform = `translate3d(0, ${world.belt.recoilY.toFixed(2)}px, 0)`;
        }

        if (beltDotsRef.current) {
          beltDotsRef.current.style.transform = `translate3d(${world.beltScrollPx.toFixed(2)}px, 0, 0)`;
        }
        const rollerTransform = `rotate(${world.rollerAngleDeg.toFixed(2)}deg)`;
        if (leftRollerRef.current) leftRollerRef.current.style.transform = rollerTransform;
        if (rightRollerRef.current) rightRollerRef.current.style.transform = rollerTransform;

        // 2. Tier wrappers (synchronized belt sweep + recoil transfer + physical launch lean)
        const beltDip = world.belt.recoilY;
        const shelfDip = world.shelf.recoilY;
        const shelfRock = world.shelf.recoilAngle;

        if (tier1RowRef.current) {
          tier1RowRef.current.style.transform = `translate3d(${world.tier1SweepX.toFixed(2)}px, ${(beltDip * 0.68).toFixed(2)}px, 0) rotate(${world.tier1LeanRad.toFixed(4)}rad)`;
        }
        if (tier3RowRef.current) {
          tier3RowRef.current.style.transform = `translate3d(${world.tier3SweepX.toFixed(2)}px, ${(shelfDip + beltDip * 0.45).toFixed(2)}px, 0) rotate(${(shelfRock + world.tier3LeanRad).toFixed(4)}rad)`;
        }
        if (tier4RowRef.current) {
          tier4RowRef.current.style.transform = `translate3d(${world.tier4SweepX.toFixed(2)}px, ${(shelfDip * 0.9 + beltDip * 0.35).toFixed(2)}px, 0) rotate(${(shelfRock * 0.85 + world.tier4LeanRad).toFixed(4)}rad)`;
        }

        // 3. Upper Floating Shelf Rigid Body
        const shelfEl = shelfRef.current;
        if (shelfEl) {
          const s = world.shelf;
          if (!s.active) {
            shelfEl.style.opacity = "0";
          } else {
            const stx = s.x + world.shelfSweepX;
            const sty = s.y + s.h * 0.5 + s.recoilY + beltDip * 0.48;
            const srot = s.angle + s.recoilAngle + world.tier3LeanRad * 0.45;
            shelfEl.style.opacity = "1";
            shelfEl.style.transform = `translate3d(${stx.toFixed(2)}px, ${sty.toFixed(2)}px, 0) rotate(${srot.toFixed(4)}rad)`;
          }
        }
        if (shelfDotsRef.current) {
          shelfDotsRef.current.style.transform = `translate3d(${(world.beltScrollPx * 0.45).toFixed(2)}px, 0, 0)`;
        }

        // 4. All 28 Individual Rigid-Body Glyphs (pure solid translation + exact center-of-mass rotation!)
        for (let i = 0; i < world.glyphs.length; i++) {
          const b = world.glyphs[i];
          const el =
            b.tier === 1
              ? tier1Refs.current[b.index]
              : b.tier === 3
                ? tier3Refs.current[b.index]
                : tier4Refs.current[b.index];
          if (!el) continue;

          if (!b.active) {
            el.style.opacity = "0";
            continue;
          }

          const tx = b.x - b.restX;
          const ty = b.y + b.h * 0.5;
          el.style.opacity = "1";
          el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${b.angle.toFixed(4)}rad)`;
        }

        // 5. Obsidian #040A1E Curtain Wipe behind departing stack
        const curtainEl = curtainRef.current;
        if (curtainEl && t >= PRELUDE_TIMING.curtainStart) {
          const cu = Math.min(
            1,
            (t - PRELUDE_TIMING.curtainStart) / PRELUDE_TIMING.curtainDuration
          );
          const cx = -102 + easeInOutCubic(cu) * 102;
          curtainEl.style.transform = `translate3d(${cx.toFixed(2)}%, 0, 0)`;
        }

        // 6. Seamless Zero-Seam Handoff into Existing Chrome Portrait Eclipse
        if (t >= PRELUDE_TIMING.fadeOutStart) {
          if (!eclipseFired) {
            eclipseFired = true;
            onEclipseStart();
          }
          const fu = Math.min(
            1,
            (t - PRELUDE_TIMING.fadeOutStart) / PRELUDE_TIMING.fadeOutDuration
          );
          if (rootRef.current) {
            rootRef.current.style.opacity = (1 - fu).toFixed(3);
          }
        }

        if (t >= PRELUDE_TIMING.unmountAt) {
          if (!doneFired) {
            doneFired = true;
            onPreludeDone();
          }
          return;
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    };

    // Wait briefly for Archivo display font metrics so physics bounding boxes match exact ink pixels
    const fontGate =
      typeof document !== "undefined" && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise((resolve) => window.setTimeout(resolve, 160)),
          ])
        : Promise.resolve();

    fontGate.then(() => {
      if (!cancelled) {
        rafId = requestAnimationFrame(startPhysics);
      }
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [armed, done, onEclipseStart, onPreludeDone]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-prelude-stage="conveyor-stack"
      className="pointer-events-none fixed inset-0 z-[75] flex select-none items-center justify-center overflow-hidden bg-[var(--prelude-bg)]"
    >
      {/* Centered 4-Tier Tactile Rigid-Body Sculpture Stage */}
      <div className="relative flex w-[min(92vw,54rem)] flex-col items-center">
        {/* Tier 4: Playful WELCOME TO blocks */}
        <div
          ref={tier4RowRef}
          className="relative mb-[3px] mr-[6%] flex origin-bottom items-end justify-center gap-[0.045em] text-[clamp(1.2rem,3.4vw,2.65rem)] font-extrabold text-[var(--prelude-ink)] will-change-transform md:mb-[5px]"
        >
          {WELCOME_ITEMS.map((item, idx) =>
            item.order === -1 ? (
              <span
                key={`space-${idx}`}
                className="w-[0.52em] shrink-0"
                aria-hidden
              />
            ) : (
              <span
                key={`welcome-${item.ch}-${idx}`}
                ref={(el) => {
                  tier4Refs.current[item.order] = el;
                }}
                style={HIDDEN_STYLE}
                className="prelude-glyph"
              >
                {item.ch}
              </span>
            )
          )}
        </div>

        {/* Tier 3: Monumental AYOONCHAIN’S blocks (AYO in Royal Cobalt!) */}
        <div
          ref={tier3RowRef}
          className="relative mb-[2px] flex origin-bottom items-end justify-center text-[clamp(1.8rem,6.5vw,5.05rem)] font-black tracking-[-0.028em] will-change-transform md:mb-[3px]"
        >
          {AYOONCHAIN_ITEMS.map((item, idx) => (
            <span
              key={`ayoonchain-${item.ch}-${idx}`}
              ref={(el) => {
                tier3Refs.current[idx] = el;
              }}
              style={HIDDEN_STYLE}
              className={`prelude-glyph prelude-glyph-wide ${
                item.accent
                  ? "text-[var(--prelude-accent)]"
                  : "text-[var(--prelude-ink)]"
              }`}
            >
              {item.ch}
            </span>
          ))}
        </div>

        {/* Tier 2: Upper Floating 1px Dotted Shelf Rigid Beam */}
        <div
          ref={shelfRef}
          style={HIDDEN_STYLE}
          className="relative mb-[2px] h-[11px] w-[90%] origin-center overflow-hidden rounded-full border border-[var(--prelude-border)] bg-[var(--prelude-rail-fill)] will-change-transform md:mb-[3px] md:h-[12px] md:w-[86%]"
        >
          <div
            ref={shelfDotsRef}
            className="conveyor-dot-track absolute inset-y-0 -left-[180px] right-0 will-change-transform"
          />
        </div>

        {/* Tier 1: Heavy Solid PORTFOLIO blocks */}
        <div
          ref={tier1RowRef}
          className="relative flex origin-bottom items-end justify-center text-[clamp(2.75rem,9.6vw,7rem)] font-black tracking-[-0.03em] text-[var(--prelude-ink)] will-change-transform"
        >
          {PORTFOLIO_ITEMS.map((item, idx) => (
            <span
              key={`portfolio-${item.ch}-${idx}`}
              ref={(el) => {
                tier1Refs.current[idx] = el;
              }}
              style={HIDDEN_STYLE}
              className="prelude-glyph prelude-glyph-wide"
            >
              {item.ch}
            </span>
          ))}
        </div>

        {/* Base: 1px Dotted Pill Conveyor Belt with Rotating Cobalt End-Rollers + Spring Recoil */}
        <div
          ref={beltStageRef}
          className="relative mt-[2px] h-[13px] w-full overflow-hidden rounded-full will-change-transform md:mt-[3px] md:h-[15px]"
        >
          <div
            ref={beltBarRef}
            style={{ opacity: 0, transform: "translate3d(-100%, 0, 0)" }}
            className="relative flex size-full items-center justify-between overflow-hidden rounded-full border border-[var(--prelude-border)] bg-[var(--prelude-rail-fill)] px-[2px] will-change-transform"
          >
            <span
              ref={leftRollerRef}
              className="relative z-10 flex size-[9px] shrink-0 items-center justify-center rounded-full border border-[var(--prelude-accent)] bg-[var(--prelude-rail-fill)] will-change-transform md:size-[11px]"
            >
              <span className="block h-[1px] w-[72%] bg-[var(--prelude-accent)]" />
            </span>

            <div className="relative mx-1.5 h-full flex-1 overflow-hidden">
              <div
                ref={beltDotsRef}
                className="conveyor-dot-track absolute inset-y-0 -left-[260px] right-0 will-change-transform"
              />
            </div>

            <span
              ref={rightRollerRef}
              className="relative z-10 flex size-[9px] shrink-0 items-center justify-center rounded-full border border-[var(--prelude-accent)] bg-[var(--prelude-rail-fill)] will-change-transform md:size-[11px]"
            >
              <span className="block h-[1px] w-[72%] bg-[var(--prelude-accent)]" />
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Obsidian Shutter Curtain sweeping left-to-right behind departing stack -> Frame 0 (#040A1E) of Chrome Portrait Eclipse */}
      <div
        ref={curtainRef}
        style={{ transform: "translate3d(-102%, 0, 0)" }}
        className="pointer-events-none absolute inset-y-0 -left-1 z-20 w-[calc(100%+8px)] border-r-[2.5px] border-[#1446F0] bg-[#040A1E] will-change-transform"
      />
    </div>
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
