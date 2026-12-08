"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import type { PortfolioData } from "@/lib/types";
import { BrandWordmark } from "@/components/SignatureLogo";
import {
  ArrowIcon,
  CountUp,
  EASE_OUT,
  ScrollProgressBar,
  SmoothScroll,
  VelocityMarquee,
} from "@/components/Motion";

const EASE_SUNRISE = [0.68, 0, 0.24, 1] as const;

const LAB_TIMING = {
  slitDelay: 0.08,
  slitDuration: 0.72,
  wireframeDelay: 0.36,
  wireframeDuration: 0.64,
  fillDelay: 0.96,
  fillDuration: 0.72,
  cobaltWaveDelay: 1.52,
  whiteWaveDelay: 1.64,
  waveDuration: 0.86,
  uiRevealDelay: 1.9,
  settledMs: 2660,
} as const;

type AmbientGlyph = {
  label: string;
  x: string;
  y: string;
  gx: string;
  gy: string;
  gr: string;
  gd: string;
  gdelay: string;
  op: number;
  depth: 0 | 1 | 2;
  accent?: boolean;
  hideOnMobile?: boolean;
};

const AMBIENT_GLYPHS: AmbientGlyph[] = [
  { label: "SOLANA", x: "11%", y: "46%", gx: "-46px", gy: "-24px", gr: "-4deg", gd: "15s", gdelay: "-2s", op: 0.38, depth: 2, accent: true },
  { label: "24/7 MOD", x: "77%", y: "44%", gx: "44px", gy: "-26px", gr: "3deg", gd: "16.5s", gdelay: "-5s", op: 0.36, depth: 2, hideOnMobile: true },
  { label: "+40K", x: "14%", y: "66%", gx: "-36px", gy: "22px", gr: "3deg", gd: "13.5s", gdelay: "-8s", op: 0.3, depth: 1, accent: true },
  { label: "DISCORD", x: "76%", y: "63%", gx: "42px", gy: "20px", gr: "-3deg", gd: "17s", gdelay: "-1.5s", op: 0.34, depth: 1 },
  { label: "ONCHAIN", x: "18%", y: "80%", gx: "-32px", gy: "28px", gr: "-2deg", gd: "14.5s", gdelay: "-10s", op: 0.28, depth: 0 },
  { label: "VERIFY", x: "71%", y: "79%", gx: "34px", gy: "26px", gr: "4deg", gd: "15.5s", gdelay: "-6.5s", op: 0.3, depth: 0 },
  { label: "GM", x: "8%", y: "56%", gx: "-38px", gy: "-8px", gr: "-5deg", gd: "12.5s", gdelay: "-4s", op: 0.26, depth: 1 },
  { label: "DAO OPS", x: "82%", y: "54%", gx: "38px", gy: "8px", gr: "5deg", gd: "18s", gdelay: "-11s", op: 0.28, depth: 1, hideOnMobile: true },
  { label: "ZERO FUD", x: "18%", y: "36%", gx: "-28px", gy: "-30px", gr: "-3deg", gd: "16s", gdelay: "-9s", op: 0.24, depth: 0, hideOnMobile: true },
  { label: "SHIP", x: "75%", y: "35%", gx: "30px", gy: "-28px", gr: "3deg", gd: "14s", gdelay: "-3.5s", op: 0.28, depth: 2, accent: true, hideOnMobile: true },
  { label: "ALPHA", x: "66%", y: "88%", gx: "26px", gy: "24px", gr: "-2deg", gd: "15s", gdelay: "-7.2s", op: 0.24, depth: 0 },
  { label: "WEB3", x: "27%", y: "87%", gx: "-24px", gy: "24px", gr: "2deg", gd: "17.5s", gdelay: "-12s", op: 0.26, depth: 0 },
];

const HEADLINE_LINE_1 = ["I", "build", "Web3", "communities,"];
const HEADLINE_LINE_2 = ["moderate", "&", "scale", "onchain."];

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mapRange(v: number, inMin: number, inMax: number) {
  return clamp01((v - inMin) / (inMax - inMin));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Ultra-lightweight living stipple shimmer canvas:
 * Samples real portrait ink points once on image load and gently glints ~240 micro-dots
 * at rest (scroll = 0%) before fading cleanly into razor-sharp static ink engraving on scroll.
 */
function StippleShimmerCanvas({
  active,
  opacityRef,
}: {
  active: boolean;
  opacityRef: React.RefObject<HTMLCanvasElement | null>;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = opacityRef.current;
    if (!canvas || reduce || !active) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let cancelled = false;
    let lastTick = 0;

    const img = new Image();
    img.src = "/images/hero-lab/ayo-head-stipple.webp";
    img.onload = () => {
      if (cancelled) return;
      const CW = 288;
      const CH = 384;
      canvas.width = CW;
      canvas.height = CH;

      const off = document.createElement("canvas");
      off.width = CW;
      off.height = CH;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;
      octx.drawImage(img, 0, 0, CW, CH);
      const data = octx.getImageData(0, 0, CW, CH).data;

      type Dot = { x: number; y: number; r: number; phase: number; speed: number; blue: boolean };
      const dots: Dot[] = [];

      // Deterministic grid sampling over real dark/cobalt stipple pixels (face + neck region)
      for (let y = Math.floor(CH * 0.28); y < Math.floor(CH * 0.8); y += 6) {
        for (let x = Math.floor(CW * 0.22); x < Math.floor(CW * 0.78); x += 6) {
          const i = (y * CW + x) * 4;
          const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
          if (a < 130) continue;
          const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
          const frac = hash - Math.floor(hash);
          const isBlue = b > r + 40;
          if (isBlue || frac > 0.78) {
            dots.push({
              x,
              y,
              r: isBlue ? 1.55 : 0.9 + frac * 0.65,
              phase: frac * Math.PI * 2,
              speed: 1.4 + (frac * 1.8),
              blue: isBlue,
            });
          }
        }
      }

      const draw = (now: number) => {
        if (cancelled) return;
        raf = requestAnimationFrame(draw);
        // Throttle micro-glint to ~24fps (ultra-low CPU/battery cost)
        if (now - lastTick < 42) return;
        lastTick = now;

        // Skip drawing entirely when scroll has faded canvas invisible
        if (parseFloat(canvas.style.opacity || "1") <= 0.02) return;

        ctx.clearRect(0, 0, CW, CH);
        const t = now * 0.001;
        for (let k = 0; k < dots.length; k++) {
          const d = dots[k];
          const wave = 0.5 + 0.5 * Math.sin(t * d.speed + d.phase);
          if (wave < 0.45) continue;
          const alpha = ((wave - 0.45) / 0.55) * (d.blue ? 0.55 : 0.34);
          ctx.fillStyle = d.blue
            ? `rgba(20, 70, 240, ${alpha.toFixed(3)})`
            : `rgba(8, 17, 36, ${alpha.toFixed(3)})`;
          ctx.fillRect(d.x, d.y, d.r, d.r);
        }
      };

      raf = requestAnimationFrame(draw);
    };

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
    };
  }, [active, reduce, opacityRef]);

  return (
    <canvas
      ref={opacityRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full will-change-[opacity]"
      style={{ opacity: 0.9 }}
    />
  );
}

/**
 * Intro-only Concept 3 Eclipse backdrop that bursts radially through Royal Cobalt (#1446F0)
 * straight into Pure Studio White (#FFFFFF) — zero blur shaders, ~0.1MB GPU circles!
 */
function LabEclipseBackdrop({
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
      {/* Pitch midnight eclipse ground */}
      <div className="absolute inset-0 bg-[#040A1E]" />

      {/* Pure multi-stop radial cobalt eclipse corona behind Ayo's portrait */}
      <motion.div
        initial={{ opacity: 0, scale: 0.45 }}
        animate={
          armed
            ? { opacity: [0, 1, 1, 0], scale: [0.45, 0.96, 1.15, 1.28] }
            : { opacity: 0, scale: 0.45 }
        }
        transition={{
          duration: 2.35,
          times: [0, 0.2, 0.72, 1],
          ease: EASE_OUT,
        }}
        className="absolute left-1/2 top-[56%] h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(104,162,255,0.9)_0%,rgba(28,84,245,0.48)_28%,rgba(14,44,148,0.16)_54%,rgba(4,10,30,0)_74%)] will-change-transform md:h-[40rem] md:w-[40rem]"
      />

      {/* Monumental sapphire wireframe -> white-fill AYO backdrop during the midnight phase */}
      <div className="absolute inset-x-0 top-[54%] flex -translate-y-1/2 justify-center overflow-hidden px-4">
        <motion.div
          initial={{ opacity: 1 }}
          animate={armed ? { opacity: [1, 1, 0] } : { opacity: 1 }}
          transition={{
            duration: 1.9,
            times: [0, 0.84, 1],
            ease: EASE_OUT,
          }}
          className="wordmark flex select-none items-center justify-center text-[clamp(6.8rem,25vw,21rem)] leading-none"
        >
          {(["A", "Y", "O"] as const).map((char, idx) => {
            const startX = idx === 0 ? "-22%" : idx === 2 ? "22%" : "0%";
            return (
              <motion.span
                key={char}
                initial={{ x: startX, opacity: 0 }}
                animate={armed ? { x: "0%", opacity: 1 } : { x: startX, opacity: 0 }}
                transition={{
                  duration: LAB_TIMING.wireframeDuration,
                  delay: LAB_TIMING.wireframeDelay,
                  ease: EASE_OUT,
                }}
                className="relative inline-block will-change-transform"
              >
                {/* Rising white ink fill via GPU counter-translating mask (zero clip-path!) */}
                <motion.span
                  className="inline-block overflow-hidden align-top will-change-transform"
                  initial={{ y: "102%" }}
                  animate={armed ? { y: "0%" } : { y: "102%" }}
                  transition={{
                    duration: LAB_TIMING.fillDuration,
                    delay: LAB_TIMING.fillDelay,
                    ease: [0.65, 0, 0.35, 1],
                  }}
                >
                  <motion.span
                    className="inline-block text-white/95 will-change-transform"
                    initial={{ y: "-102%" }}
                    animate={armed ? { y: "0%" } : { y: "-102%" }}
                    transition={{
                      duration: LAB_TIMING.fillDuration,
                      delay: LAB_TIMING.fillDelay,
                      ease: [0.65, 0, 0.35, 1],
                    }}
                  >
                    {char}
                  </motion.span>
                </motion.span>
                <span
                  aria-hidden
                  className="wordmark-wireframe pointer-events-none absolute inset-0"
                >
                  {char}
                </span>
              </motion.span>
            );
          })}
        </motion.div>
      </div>

      {/* Wave 1: Royal Cobalt (#1446F0) GPU Sunrise Shockwave (160px circle -> scale 22 = ~0.1MB VRAM) */}
      <motion.div
        initial={{ scale: 0 }}
        animate={armed ? { scale: 22 } : { scale: 0 }}
        transition={{
          duration: LAB_TIMING.waveDuration,
          delay: LAB_TIMING.cobaltWaveDelay,
          ease: EASE_SUNRISE,
        }}
        className="absolute left-1/2 top-[56%] h-[160px] w-[160px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)] will-change-transform"
      />

      {/* Luminous cobalt/ice shockwave ring crest */}
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={
          armed
            ? { scale: 22.8, opacity: [0, 0.95, 0] }
            : { scale: 0.4, opacity: 0 }
        }
        transition={{
          duration: LAB_TIMING.waveDuration + 0.08,
          delay: LAB_TIMING.cobaltWaveDelay,
          times: [0, 0.24, 1],
          ease: EASE_SUNRISE,
        }}
        className="absolute left-1/2 top-[56%] h-[160px] w-[160px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,transparent_60%,rgba(140,192,255,0.92)_68%,rgba(220,238,255,0.98)_71%,rgba(20,70,240,0)_75%)] will-change-transform"
      />

      {/* Wave 2: Pure Studio White (#FFFFFF) Sunrise trailing 120ms behind cobalt -> lands cleanly on pure white hero */}
      <motion.div
        initial={{ scale: 0 }}
        animate={armed ? { scale: 22 } : { scale: 0 }}
        transition={{
          duration: LAB_TIMING.waveDuration,
          delay: LAB_TIMING.whiteWaveDelay,
          ease: EASE_SUNRISE,
        }}
        className="absolute left-1/2 top-[56%] h-[160px] w-[160px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white will-change-transform"
      />
    </div>
  );
}

function HeroLabStage({
  data,
  onReplay,
}: {
  data: PortfolioData;
  onReplay: () => void;
}) {
  const reduce = useReducedMotion();
  const [armed, setArmed] = useState(false);
  const [settled, setSettled] = useState(false);
  const [beanieTipped, setBeanieTipped] = useState(false);

  const heroSectionRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const copyARef = useRef<HTMLDivElement>(null);
  const copyBRef = useRef<HTMLDivElement>(null);
  const glyphsRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  const headWrapRef = useRef<HTMLDivElement>(null);
  const shimmerCanvasRef = useRef<HTMLCanvasElement>(null);
  const eraserRef = useRef<HTMLDivElement>(null);
  const bandanaWrapRef = useRef<HTMLDivElement>(null);
  const bandanaShadowRef = useRef<HTMLImageElement>(null);
  const beanieWrapRef = useRef<HTMLDivElement>(null);
  const beanieShadowRef = useRef<HTMLImageElement>(null);
  const beanieBtnRef = useRef<HTMLButtonElement>(null);

  // Arm declarative intro after 2 animation frames (zero cold-load frame-1 stutter)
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

    let rafId = 0;
    let timerId = 0;

    rafId = requestAnimationFrame(() => {
      rafId = requestAnimationFrame(() => {
        setArmed(true);
        timerId = window.setTimeout(() => {
          setSettled(true);
          document.documentElement.style.overflow = prevHtmlOverflow;
          document.body.style.overflow = prevBodyOverflow;
        }, LAB_TIMING.settledMs);
      });
    });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [reduce]);

  // 120fps Damped Scroll & Pointer Parallax Engine (ZERO React re-renders, 100% GPU transforms!)
  useEffect(() => {
    if (reduce) return;

    let rafId = 0;
    let currentP = 0;
    let targetP = 0;
    let mx = 0;
    let my = 0;
    let smx = 0;
    let smy = 0;

    const updateTargetScroll = () => {
      const section = heroSectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      targetP = clamp01(-rect.top / scrollable);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const handlePointerLeave = () => {
      mx = 0;
      my = 0;
    };

    window.addEventListener("scroll", updateTargetScroll, { passive: true });
    window.addEventListener("resize", updateTargetScroll, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    updateTargetScroll();

    const tick = () => {
      rafId = requestAnimationFrame(tick);

      // Silky damped interpolation (same buttery feel as deckerj.com's rAF lerp)
      currentP += (targetP - currentP) * 0.14;
      if (Math.abs(targetP - currentP) < 0.00025) currentP = targetP;

      smx += (mx - smx) * 0.08;
      smy += (my - smy) * 0.08;

      const p = currentP;
      const vh = window.innerHeight;
      // Fade pointer parallax cleanly to 0 as soon as scrolling begins
      const hoverWeight = 1 - mapRange(p, 0, 0.12);
      const px = smx * hoverWeight;
      const py = smy * hoverWeight;

      // 1. Top Nav glides smoothly away (p: 0.02 -> 0.14)
      if (navRef.current) {
        const nt = easeOutCubic(mapRange(p, 0.02, 0.14));
        navRef.current.style.transform = `translate3d(0, ${(-28 * nt).toFixed(2)}px, 0)`;
        navRef.current.style.opacity = `${(1 - nt).toFixed(3)}`;
        navRef.current.style.pointerEvents = nt > 0.65 ? "none" : "auto";
      }

      // 2. Hero Headline (.copy-a) lifts & dissolves (p: 0.00 -> 0.16)
      if (copyARef.current) {
        const ct = easeOutCubic(mapRange(p, 0.0, 0.16));
        copyARef.current.style.transform = `translate3d(0, ${(-38 * ct).toFixed(2)}px, 0) scale(${(1 - 0.03 * ct).toFixed(4)})`;
        copyARef.current.style.opacity = `${(1 - ct).toFixed(3)}`;
      }

      // 3. Scroll cue fades immediately on first scroll (p: 0.00 -> 0.06)
      if (scrollCueRef.current) {
        const sc = 1 - mapRange(p, 0.0, 0.06);
        scrollCueRef.current.style.opacity = `${sc.toFixed(3)}`;
        scrollCueRef.current.style.transform = `translate3d(0, ${(-12 * (1 - sc)).toFixed(2)}px, 0)`;
      }

      // 4. Ambient Web3 Glyphs drift gently out (p: 0.00 -> 0.18)
      if (glyphsRef.current) {
        const gt = mapRange(p, 0.0, 0.18);
        glyphsRef.current.style.opacity = `${(1 - gt).toFixed(3)}`;
        glyphsRef.current.style.transform = `translate3d(${(-px * 16).toFixed(2)}px, ${(-py * 10 - 24 * gt).toFixed(2)}px, 0)`;
      }

      // 5. Live shimmer canvas locks cleanly into crisp static stipple engraving (p: 0.00 -> 0.15)
      if (shimmerCanvasRef.current) {
        const m = mapRange(p, 0.0, 0.15);
        shimmerCanvasRef.current.style.opacity = `${Math.max(0, 0.92 * (1 - m * m)).toFixed(3)}`;
      }

      // 6. COBALT BEANIE + HAIR ERASER LIFT UP & TILT (p: 0.08 -> 0.37)
      const beanieLift = easeInOutCubic(mapRange(p, 0.08, 0.36));
      const beanieFade = 1 - mapRange(p, 0.29, 0.38);
      const beanieDx = 34 * beanieLift + px * 11;
      const beanieDy = -vh * 0.56 * beanieLift + py * 7;
      const beanieRot = -11.5 * beanieLift;
      const beanieScale = 1 + 0.065 * beanieLift;
      const beanieTransform = `translate3d(${beanieDx.toFixed(2)}px, ${beanieDy.toFixed(2)}px, 0) rotate(${beanieRot.toFixed(2)}deg) scale(${beanieScale.toFixed(4)})`;

      if (beanieWrapRef.current) {
        beanieWrapRef.current.style.transform = beanieTransform;
        beanieWrapRef.current.style.opacity = `${beanieFade.toFixed(3)}`;
      }
      if (eraserRef.current) {
        // Eraser moves in 1:1 lockstep with the beanie so stippled fade hair reveals cleanly right under the rising knit cuff!
        eraserRef.current.style.transform = beanieTransform;
        eraserRef.current.style.opacity = `${beanieFade.toFixed(3)}`;
      }
      if (beanieShadowRef.current) {
        // Softening contact shadow fades smoothly via opacity ONLY (0 filter repaints!)
        const shOp = 0.28 * (1 - easeOutCubic(mapRange(p, 0.08, 0.22)));
        const shY = 4 + 10 * beanieLift;
        beanieShadowRef.current.style.opacity = `${shOp.toFixed(3)}`;
        beanieShadowRef.current.style.transform = `translate3d(0, ${shY.toFixed(1)}px, 0) scale(${(1 + 0.03 * beanieLift).toFixed(4)})`;
      }
      if (beanieBtnRef.current) {
        beanieBtnRef.current.style.pointerEvents = p > 0.07 ? "none" : "auto";
      }

      // 7. GEOMETRIC BANDANA MASK PEELS DOWN & TILTS (staggered slightly after beanie: p: 0.12 -> 0.42)
      const bandanaPeel = easeInOutCubic(mapRange(p, 0.12, 0.41));
      const bandanaFade = 1 - mapRange(p, 0.33, 0.42);
      const bandanaDx = -22 * bandanaPeel + px * 8;
      const bandanaDy = vh * 0.52 * bandanaPeel + py * 6;
      const bandanaRot = 7.8 * bandanaPeel;
      const bandanaScale = 1 + 0.085 * bandanaPeel;

      if (bandanaWrapRef.current) {
        bandanaWrapRef.current.style.transform = `translate3d(${bandanaDx.toFixed(2)}px, ${bandanaDy.toFixed(2)}px, 0) rotate(${bandanaRot.toFixed(2)}deg) scale(${bandanaScale.toFixed(4)})`;
        bandanaWrapRef.current.style.opacity = `${bandanaFade.toFixed(3)}`;
      }
      if (bandanaShadowRef.current) {
        const shOp = 0.26 * (1 - easeOutCubic(mapRange(p, 0.12, 0.28)));
        const shY = 4 + 14 * bandanaPeel;
        bandanaShadowRef.current.style.opacity = `${shOp.toFixed(3)}`;
        bandanaShadowRef.current.style.transform = `translate3d(0, ${shY.toFixed(1)}px, 0) scale(${(1 + 0.03 * bandanaPeel).toFixed(4)})`;
      }

      // 8. BEAT 2 HEADLINE ("Behind the mask. Here's how I build communities.")
      // Enters p: 0.36 -> 0.45, holds cleanly on 100% pure white 0.45 -> 0.57, exits 0.57 -> 0.67
      if (copyBRef.current) {
        const bIn = easeOutCubic(mapRange(p, 0.36, 0.45));
        const bOut = easeInOutCubic(mapRange(p, 0.57, 0.67));
        const bOp = bIn * (1 - bOut);
        const bY = 26 * (1 - bIn) - 34 * bOut;
        copyBRef.current.style.opacity = `${bOp.toFixed(3)}`;
        copyBRef.current.style.transform = `translate3d(0, ${bY.toFixed(2)}px, 0)`;
      }

      // 9. UNMASKED STIPPLE PORTRAIT GENTLY RECEDES AS NEXT SHEET RISES (p: 0.56 -> 0.80)
      if (headWrapRef.current) {
        const rec = easeInOutCubic(mapRange(p, 0.56, 0.80));
        const headX = px * 4;
        const headY = py * 3 - vh * 0.17 * rec;
        const headScale = 1 - 0.085 * rec;
        const headOp = 1 - Math.pow(rec, 1.15);
        headWrapRef.current.style.transform = `translate3d(${headX.toFixed(2)}px, ${headY.toFixed(2)}px, 0) scale(${headScale.toFixed(4)})`;
        headWrapRef.current.style.opacity = `${headOp.toFixed(3)}`;
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateTargetScroll);
      window.removeEventListener("resize", updateTargetScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [reduce]);

  const instant = Boolean(reduce);
  const wordIndexOffset = HEADLINE_LINE_1.length;

  return (
    <>
      {/* 350svh Sticky Hero Track — holds the unmasked beat cleanly on pure white before the Midnight Navy sheet rises */}
      <section
        ref={heroSectionRef}
        id="lab-hero"
        className={`relative h-[350svh] w-full ${settled ? "bg-white" : "bg-[#040A1E]"}`}
      >
        <div
          className={`sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden ${
            settled ? "bg-white" : "bg-[#040A1E]"
          }`}
        >
          {/* Concept 3 Eclipse -> Cobalt Shockwave -> Pure White Studio Sunrise */}
          <LabEclipseBackdrop armed={armed} settled={settled} />

          {/* Ambient Floating Web3 Monospace Telemetry Glyphs (masked cleanly clear of Ayo's head) */}
          {settled && (
            <div
              ref={glyphsRef}
              aria-hidden
              className="lab-glyph-mask pointer-events-none absolute inset-0 z-[5] overflow-hidden will-change-transform"
            >
              {AMBIENT_GLYPHS.map((g) => (
                <span
                  key={g.label}
                  className={`lab-glyph absolute select-none font-mono text-[0.72rem] font-medium tracking-[0.06em] md:text-[0.8rem] ${
                    g.accent ? "text-[#1446F0]" : "text-[#6D7C9A]"
                  } ${g.hideOnMobile ? "hidden md:inline-block" : ""}`}
                  style={
                    {
                      left: g.x,
                      top: g.y,
                      "--gx": g.gx,
                      "--gy": g.gy,
                      "--gr": g.gr,
                      "--gd": g.gd,
                      "--gdelay": g.gdelay,
                      "--g-op": g.op,
                    } as CSSProperties
                  }
                >
                  {g.label}
                </span>
              ))}
            </div>
          )}

          {/* Clean Top Header Bar (Testing Mode controls kept discreet) */}
          <motion.header
            ref={navRef}
            initial={instant ? false : { opacity: 0 }}
            animate={armed || instant ? { opacity: 1 } : { opacity: 0 }}
            transition={
              instant
                ? { duration: 0 }
                : { duration: 0.55, delay: LAB_TIMING.uiRevealDelay, ease: EASE_OUT }
            }
            className="relative z-30 mx-auto flex w-full max-w-[82rem] items-center justify-between px-4 pt-4 will-change-transform md:px-10 md:pt-6"
          >
            <Link
              href="/"
              aria-label="Back to main iamÅyo site"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg text-[#06102A] focus-visible:outline-[#1446F0]"
            >
              <BrandWordmark label={data.settings.signatureText} />
            </Link>

            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-1.5 rounded-full border border-[#1446F0]/20 bg-[#F3F6FE] px-3 py-1 text-[0.72rem] font-semibold tracking-wide text-[#1446F0] sm:inline-flex">
                Hero Lab Preview
              </span>
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#06102A]/15 bg-white px-3.5 py-1.5 text-[0.8125rem] font-semibold text-[#06102A] shadow-xs transition-colors hover:border-[#1446F0] hover:text-[#1446F0]"
              >
                Replay Intro
              </button>
              <Link
                href="/"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#1446F0] px-4 py-1.5 text-[0.8125rem] font-semibold text-white transition-colors hover:bg-[#0B2FB8]"
              >
                <span>Live Site</span>
                <ArrowIcon className="size-3.5" />
              </Link>
            </div>
          </motion.header>

          {/* Upper Typography Stage: Beat 1 (.copy-a) & Beat 2 (.copy-b) */}
          <div className="relative z-20 mx-auto w-full max-w-[54rem] px-5 pt-2 text-center md:pt-3">
            {/* Beat 1: Initial Hero Headline (word-by-word GPU entrance) */}
            <div ref={copyARef} className="will-change-transform">
              <motion.p
                initial={instant ? false : { opacity: 0, y: 10 }}
                animate={armed || instant ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={
                  instant
                    ? { duration: 0 }
                    : { duration: 0.55, delay: LAB_TIMING.uiRevealDelay, ease: EASE_OUT }
                }
                className="text-[0.8125rem] font-semibold tracking-[0.02em] text-[#1446F0] md:text-[0.875rem]"
              >
                {data.settings.roleTitle}
                {data.settings.sinceYear ? ` · Since ${data.settings.sinceYear}` : ""}
              </motion.p>

              <h1 className="display-tight mx-auto mt-2 text-[clamp(2rem,4.5vw,3.95rem)] leading-[1.02] tracking-[-0.04em]">
                <span className="block text-[#06102A]">
                  {HEADLINE_LINE_1.map((word, idx) => (
                    <motion.span
                      key={word}
                      initial={instant ? false : { opacity: 0, y: 18, rotate: 1.5 }}
                      animate={
                        armed || instant
                          ? { opacity: 1, y: 0, rotate: 0 }
                          : { opacity: 0, y: 18, rotate: 1.5 }
                      }
                      transition={
                        instant
                          ? { duration: 0 }
                          : {
                              duration: 0.72,
                              delay: LAB_TIMING.uiRevealDelay + 0.05 + idx * 0.045,
                              ease: EASE_OUT,
                            }
                      }
                      className="mr-[0.22em] inline-block will-change-transform last:mr-0"
                    >
                      {word}
                    </motion.span>
                  ))}
                </span>
                <span className="block text-[#8390AA]">
                  {HEADLINE_LINE_2.map((word, idx) => (
                    <motion.span
                      key={word}
                      initial={instant ? false : { opacity: 0, y: 18, rotate: 1.5 }}
                      animate={
                        armed || instant
                          ? { opacity: 1, y: 0, rotate: 0 }
                          : { opacity: 0, y: 18, rotate: 1.5 }
                      }
                      transition={
                        instant
                          ? { duration: 0 }
                          : {
                              duration: 0.72,
                              delay:
                                LAB_TIMING.uiRevealDelay +
                                0.05 +
                                (wordIndexOffset + idx) * 0.045,
                              ease: EASE_OUT,
                            }
                      }
                      className="mr-[0.22em] inline-block will-change-transform last:mr-0"
                    >
                      {word}
                    </motion.span>
                  ))}
                </span>
              </h1>

              <motion.p
                initial={instant ? false : { opacity: 0, y: 12 }}
                animate={armed || instant ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={
                  instant
                    ? { duration: 0 }
                    : {
                        duration: 0.65,
                        delay: LAB_TIMING.uiRevealDelay + 0.34,
                        ease: EASE_OUT,
                      }
                }
                className="mx-auto mt-3 max-w-[46ch] text-[0.875rem] leading-relaxed text-[#5F6F90] md:mt-3.5 md:text-[0.98rem]"
              >
                {data.settings.heroIntro}
              </motion.p>
            </div>

            {/* Beat 2: Unmasked Reveal Headline (appears cleanly at p = 0.44 -> 0.72) */}
            <div
              ref={copyBRef}
              aria-hidden
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-0 top-4 px-5 text-center will-change-transform md:top-6"
            >
              <p className="display-tight text-[clamp(2.1rem,4.6vw,4rem)] leading-[1.03] tracking-[-0.04em]">
                <span className="block text-[#06102A]">Behind the mask.</span>
                <span className="block text-[#8390AA]">
                  Here&apos;s how I build communities.
                </span>
              </p>
            </div>
          </div>

          {/* Centerpiece Unboxed Multi-Layer Stipple Portrait Stage (#stage) */}
          <div className="relative z-10 flex flex-1 items-center justify-center px-4 pb-6 pt-1 md:pb-8">
            <motion.div
              initial={instant ? false : { scale: 0.94 }}
              animate={armed || instant ? { scale: 1 } : { scale: 0.94 }}
              transition={
                instant
                  ? { duration: 0 }
                  : { duration: 0.78, delay: LAB_TIMING.slitDelay, ease: EASE_OUT }
              }
              className="relative aspect-[3/4] h-[min(54svh,27rem)] select-none will-change-transform sm:h-[min(58svh,31rem)] md:h-[min(64svh,38rem)]"
            >
              {/* Intro-only crisp pure-white studio oval spotlight matching the white hair-eraser 1:1 inside the midnight slit */}
              {!settled && !instant && (
                <motion.div
                  aria-hidden
                  initial={{ opacity: 1 }}
                  animate={armed ? { opacity: [1, 1, 0] } : { opacity: 1 }}
                  transition={{
                    duration: 2.45,
                    times: [0, 0.88, 1],
                    ease: EASE_OUT,
                  }}
                  className="pointer-events-none absolute inset-x-[6%] inset-y-[5%] z-0 overflow-hidden rounded-[999px] bg-white ring-[3px] ring-[#7BB2FF]/90"
                />
              )}

              {/* Layer 1: Base Unmasked Stipple Head + Live Kinetic Shimmer Canvas */}
              <div
                ref={headWrapRef}
                className="absolute inset-0 z-10 origin-[50%_56%] will-change-transform"
              >
                <img
                  src="/images/hero-lab/ayo-head-stipple.webp"
                  alt={`Stippled editorial portrait of ${data.settings.displayName}`}
                  width={864}
                  height={1152}
                  fetchPriority="high"
                  decoding="async"
                  draggable={false}
                  className="pointer-events-none size-full object-contain"
                />
                <StippleShimmerCanvas
                  active={settled}
                  opacityRef={shimmerCanvasRef}
                />
              </div>

              {/* Layer 2: Hair-Eraser Cutout Mask (moves in 1:1 lockstep with Beanie so coils stay hidden until beanie lifts!) */}
              <div
                ref={eraserRef}
                aria-hidden
                className="pointer-events-none absolute inset-0 z-20 origin-[50%_40%] will-change-transform"
              >
                <div
                  className="size-full bg-white"
                  style={{
                    WebkitMaskImage: "url(/images/hero-lab/ayo-beanie-eraser.webp)",
                    maskImage: "url(/images/hero-lab/ayo-beanie-eraser.webp)",
                    WebkitMaskSize: "100% 100%",
                    maskSize: "100% 100%",
                    WebkitMaskRepeat: "no-repeat",
                    maskRepeat: "no-repeat",
                  }}
                />
              </div>

              {/* Layer 3: Obsidian Geometric Bandana Mask (peels smoothly DOWN on scroll to unmask Ayo!) */}
              <div
                ref={bandanaWrapRef}
                className="pointer-events-none absolute inset-0 z-30 origin-[50%_62%] will-change-transform"
              >
                {/* Static pre-blurred shadow proxy animated via opacity ONLY (zero filter repaints!) */}
                <img
                  ref={bandanaShadowRef}
                  src="/images/hero-lab/ayo-bandana.webp"
                  alt=""
                  aria-hidden
                  width={864}
                  height={1152}
                  decoding="async"
                  draggable={false}
                  style={{
                    opacity: 0.28,
                    transform: "translate3d(0, 5px, 0)",
                    filter: "brightness(0) blur(6px)",
                  }}
                  className="pointer-events-none absolute inset-0 size-full object-contain will-change-transform"
                />
                <img
                  src="/images/hero-lab/ayo-bandana.webp"
                  alt=""
                  aria-hidden
                  width={864}
                  height={1152}
                  fetchPriority="high"
                  decoding="async"
                  draggable={false}
                  className="relative size-full object-contain"
                />
              </div>

              {/* Layer 4: Royal Cobalt Knit Beanie + Woven ÅYO Tag (lifts UP & tilts on scroll + interactive tip!) */}
              <div
                ref={beanieWrapRef}
                className="pointer-events-none absolute inset-0 z-40 origin-[50%_40%] will-change-transform"
              >
                <div
                  className="lab-beanie-tip relative size-full"
                  style={{
                    transform: beanieTipped
                      ? "translate3d(0, -2.4%, 0) rotate(-3deg)"
                      : "translate3d(0, 0, 0) rotate(0deg)",
                  }}
                >
                  <img
                    ref={beanieShadowRef}
                    src="/images/hero-lab/ayo-beanie.webp"
                    alt=""
                    aria-hidden
                    width={864}
                    height={1152}
                    decoding="async"
                    draggable={false}
                    style={{
                      opacity: 0.34,
                      transform: "translate3d(0, 6px, 0)",
                      filter: "brightness(0) blur(8px)",
                    }}
                    className="pointer-events-none absolute inset-0 size-full object-contain will-change-transform"
                  />
                  <img
                    src="/images/hero-lab/ayo-beanie.webp"
                    alt=""
                    aria-hidden
                    width={864}
                    height={1152}
                    fetchPriority="high"
                    decoding="async"
                    draggable={false}
                    className="relative size-full object-contain"
                  />
                </div>
              </div>

              {/* Interactive Beanie Tip Hit Area (hover/tap micro-delight at scroll 0%) */}
              <button
                ref={beanieBtnRef}
                type="button"
                aria-label="Tip Ayo's cobalt beanie"
                onPointerEnter={() => setBeanieTipped(true)}
                onPointerLeave={() => setBeanieTipped(false)}
                onClick={() => {
                  setBeanieTipped(true);
                  window.setTimeout(() => setBeanieTipped(false), 520);
                }}
                className="absolute left-[22%] top-[10%] z-50 h-[28%] w-[56%] cursor-pointer rounded-t-full bg-transparent focus-visible:outline-[#1446F0]"
              />

              {/* Intro-only Dual Vertical GPU Eclipse Aperture Shutters opening over the portrait */}
              {!settled && !instant && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-[6%] inset-y-[5%] z-50 overflow-hidden rounded-[999px]"
                >
                  <motion.span
                    initial={{ x: "0%" }}
                    animate={armed ? { x: "-104%" } : { x: "0%" }}
                    transition={{
                      duration: LAB_TIMING.slitDuration,
                      delay: LAB_TIMING.slitDelay,
                      ease: EASE_OUT,
                    }}
                    className="absolute inset-y-0 left-0 w-1/2 border-r-[1.5px] border-[#82B6FF] bg-[#040A1E] will-change-transform"
                  />
                  <motion.span
                    initial={{ x: "0%" }}
                    animate={armed ? { x: "104%" } : { x: "0%" }}
                    transition={{
                      duration: LAB_TIMING.slitDuration,
                      delay: LAB_TIMING.slitDelay,
                      ease: EASE_OUT,
                    }}
                    className="absolute inset-y-0 right-0 w-1/2 border-l-[1.5px] border-[#82B6FF] bg-[#040A1E] will-change-transform"
                  />
                </div>
              )}
            </motion.div>
          </div>

          {/* Discreet Bottom Scroll Prompt (fades out on first 6% scroll) */}
          <motion.div
            ref={scrollCueRef}
            initial={instant ? false : { opacity: 0, y: 10 }}
            animate={armed || instant ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={
              instant
                ? { duration: 0 }
                : { duration: 0.55, delay: LAB_TIMING.uiRevealDelay + 0.45, ease: EASE_OUT }
            }
            className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex justify-center will-change-transform"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#06102A]/10 bg-white/90 px-4 py-1.5 text-[0.75rem] font-semibold tracking-[0.04em] text-[#435274] shadow-xs">
              <span>Scroll to unmask</span>
              <span aria-hidden className="text-[#1446F0]">↓</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Next Portfolio Sheet gliding seamlessly UP over the sticky hero pin (-mt-[100svh]) */}
      <div className="relative z-10 -mt-[100svh] rounded-t-[2rem] bg-[#06102A] text-white shadow-[0_-28px_80px_rgba(6,16,42,0.34)] md:rounded-t-[2.75rem]">
        {/* Sheet Top Cobalt Hairline Grip */}
        <div className="flex justify-center pt-4">
          <div className="h-1 w-12 rounded-full bg-white/20" />
        </div>

        <div className="mx-auto max-w-[82rem] px-6 py-16 md:px-10 md:py-24">
          <p className="text-[0.8125rem] font-semibold tracking-[0.08em] text-[#7AA2FF] uppercase">
            Live Sheet Transition Preview
          </p>
          <h2 className="display-tight mt-3 max-w-[20ch] text-[clamp(2rem,4.5vw,3.75rem)] leading-[0.98] text-white">
            Ready to pair with the rest of your portfolio.
          </h2>
          <p className="mt-4 max-w-[54ch] text-[1rem] leading-relaxed text-white/75">
            This sheet glides directly over the sticky portrait stage once Ayo
            unmasks and recedes. Below are your live portfolio metrics and
            marquee to test real scroll momentum end-to-end.
          </p>

          {/* Live Metrics Strip */}
          {data.metrics.length > 0 && (
            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/12 pt-10 md:grid-cols-4">
              {data.metrics.map((m) => (
                <div key={m.id}>
                  <div className="display-tight num text-[clamp(2.2rem,4vw,3.4rem)] text-white">
                    <CountUp value={m.value} />
                  </div>
                  <p className="mt-1.5 text-[0.875rem] text-white/68">
                    {m.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Featured Communities Teaser */}
          {data.projects.length > 0 && (
            <div className="mt-14 grid gap-6 md:grid-cols-2">
              {data.projects.slice(0, 2).map((p) => (
                <article
                  key={p.id}
                  className="flex items-center gap-5 overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04] p-5 transition-colors hover:border-[#5B87FF]/50"
                >
                  {p.imageUrl && (
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      loading="lazy"
                      className="size-16 shrink-0 rounded-xl object-cover ring-1 ring-white/15"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[0.8125rem]">
                      <span className="font-semibold text-[#7AA2FF]">
                        {p.category}
                      </span>
                      <span className="text-white/35">·</span>
                      <span className="text-white/62">{p.role}</span>
                    </div>
                    <h3 className="display-tight mt-1.5 truncate text-[1.5rem] text-white">
                      {p.name}
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-14 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#1446F0] px-6 py-2.5 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-[#2C5CFF]"
            >
              <span>Scroll Back to Top</span>
              <span aria-hidden>↑</span>
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/22 px-6 py-2.5 text-[0.9375rem] font-semibold text-white/90 transition-colors hover:border-white/55 hover:text-white"
            >
              Replay Eclipse Intro
            </button>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 px-6 py-2.5 text-[0.9375rem] font-semibold text-white/75 transition-colors hover:text-white"
            >
              Return to Main Portfolio
            </Link>
          </div>
        </div>

        <VelocityMarquee
          words={[
            "Community Building",
            "24/7 Moderation",
            "Solana Ecosystem",
            "Discord Architecture",
            "Raid Coordination",
          ]}
        />
      </div>
    </>
  );
}

export function HeroLabClient({ data }: { data: PortfolioData }) {
  const [runKey, setRunKey] = useState(0);

  const handleReplay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setRunKey((k) => k + 1);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <ScrollProgressBar />
      <main className="min-h-screen bg-white text-[#06102A]">
        <HeroLabStage key={runKey} data={data} onReplay={handleReplay} />
      </main>
    </MotionConfig>
  );
}
