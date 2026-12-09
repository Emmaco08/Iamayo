"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import Lenis from "lenis";

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.76, 0, 0.24, 1] as const;

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* ------------------------------------------------------------------ */
/* Smooth scroll (native mobile touch inertia preserved, smooth wheel) */
/* ------------------------------------------------------------------ */

let lenisInstance: Lenis | null = null;

const EXPO_OUT_EASING = (t: number) =>
  t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

export function scrollToTarget(target: string | number) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target as never, {
      duration: 1.35,
      offset: -16,
      easing: EXPO_OUT_EASING,
    });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
  } else {
    document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
  }
}

/**
 * Instant, zero-stutter section jump used while an opaque transition curtain
 * covers the viewport so parting curtains unveil the target section cleanly in place.
 */
export function jumpToTargetInstant(target: string | number) {
  if (typeof window === "undefined") return;
  let top = 0;
  if (typeof target === "number") {
    top = target;
  } else {
    const el = document.querySelector(target);
    if (!el) return;
    top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 12);
  }

  const prevHtmlOverflow = document.documentElement.style.overflow;
  const prevBodyOverflow = document.body.style.overflow;
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";

  if (lenisInstance) {
    lenisInstance.start();
    lenisInstance.scrollTo(top, { immediate: true, force: true });
    if (prevHtmlOverflow === "hidden") lenisInstance.stop();
  } else {
    window.scrollTo({ top, behavior: "instant" as ScrollBehavior });
  }

  document.documentElement.style.overflow = prevHtmlOverflow;
  document.body.style.overflow = prevBodyOverflow;
}

export function setScrollLocked(locked: boolean) {
  if (lenisInstance) {
    if (locked) lenisInstance.stop();
    else lenisInstance.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
  document.body.style.overflow = locked ? "hidden" : "";
}

export function SmoothScroll() {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;

    const lenis = new Lenis({
      lerp: 0.075,
      wheelMultiplier: 0.88,
      touchMultiplier: 1.15,
      smoothWheel: true,
      syncTouch: false,
      autoResize: true,
    });
    lenisInstance = lenis;
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisInstance = null;
    };
  }, [reduce]);
  return null;
}

/* ------------------------------------------------------------------ */
/* Top spring reading progress hairline                                */
/* ------------------------------------------------------------------ */

export function ScrollProgressBar() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (reduce) return null;

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#5B87FF] via-[#1446F0] to-[#7AA2FF]"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Living GPU-Composited Cobalt Atmospheric Gradient Stage             */
/* Pure smooth multi-stop radial gradients (paused when offscreen!)    */
/* ------------------------------------------------------------------ */

export function AmbientGradientStage({
  variant = "hero",
}: {
  variant?: "hero" | "midnight" | "twilight" | "menu";
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { margin: "180px 0px 180px 0px" });
  const pauseCls = inView ? "" : "stage-paused";

  if (variant === "hero") {
    return (
      <div
        ref={stageRef}
        aria-hidden
        className={`pointer-events-none absolute inset-0 overflow-hidden ${pauseCls}`}
      >
        {/* Top-left bright sapphire studio sweep */}
        <div className="ambient-orb-a absolute -left-[16%] -top-[22%] h-[46rem] w-[46rem] rounded-full bg-[radial-gradient(circle,rgba(128,178,255,0.4)_0%,rgba(60,118,255,0.18)_34%,rgba(20,70,240,0.04)_62%,transparent_76%)]" />
        {/* Bottom-right deep royal abyss contrast */}
        <div className="ambient-orb-b absolute -bottom-[28%] -right-[18%] h-[50rem] w-[50rem] rounded-full bg-[radial-gradient(circle,rgba(5,18,74,0.62)_0%,rgba(9,32,132,0.28)_38%,rgba(12,42,165,0.06)_64%,transparent_78%)]" />
        {/* Center portrait halo crown */}
        <div className="ambient-orb-c absolute left-1/2 top-[44%] h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.2)_0%,rgba(126,174,255,0.08)_38%,transparent_72%)]" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#06102A]/35 to-transparent" />
      </div>
    );
  }

  if (variant === "midnight") {
    return (
      <div
        ref={stageRef}
        aria-hidden
        className={`pointer-events-none absolute inset-0 overflow-hidden ${pauseCls}`}
      >
        <div className="ambient-orb-a absolute -right-[16%] -top-[22%] h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle,rgba(20,70,240,0.34)_0%,rgba(20,70,240,0.12)_36%,rgba(20,70,240,0.02)_62%,transparent_76%)]" />
        <div className="ambient-orb-b absolute -bottom-[24%] -left-[14%] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgba(91,135,255,0.24)_0%,rgba(20,70,240,0.08)_38%,transparent_74%)]" />
        <div className="ambient-orb-c absolute left-[42%] top-[35%] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(45,105,255,0.14)_0%,rgba(20,70,240,0.04)_44%,transparent_72%)]" />
      </div>
    );
  }

  if (variant === "menu") {
    return (
      <div
        ref={stageRef}
        aria-hidden
        className={`pointer-events-none absolute inset-0 overflow-hidden ${pauseCls}`}
      >
        <div className="ambient-orb-a absolute -right-[20%] -top-[18%] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgba(20,70,240,0.34)_0%,rgba(20,70,240,0.1)_38%,transparent_74%)]" />
        <div className="ambient-orb-b absolute -bottom-[22%] -left-[16%] h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(82,132,255,0.22)_0%,rgba(20,70,240,0.05)_40%,transparent_74%)]" />
      </div>
    );
  }

  // twilight (Contact + Footer)
  return (
    <div
      ref={stageRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${pauseCls}`}
    >
      <div className="ambient-orb-a absolute -left-[16%] -top-[16%] h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle,rgba(120,168,255,0.26)_0%,rgba(20,70,240,0.08)_40%,transparent_74%)]" />
      <div className="ambient-orb-b absolute -right-[14%] top-[24%] h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(circle,rgba(5,16,56,0.48)_0%,rgba(6,16,42,0.14)_44%,transparent_74%)]" />
      <div className="ambient-orb-c absolute inset-x-0 bottom-0 h-[44%] bg-[radial-gradient(65%_58%_at_50%_100%,rgba(91,135,255,0.32)_0%,rgba(6,16,42,0)_76%)]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll-Velocity Reactive Kinetic Marquee (paused when offscreen!)   */
/* ------------------------------------------------------------------ */

export function VelocityMarquee({
  words,
}: {
  words: string[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: "120px 0px 120px 0px" });
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 46,
    stiffness: 320,
  });
  const velocityFactor = useTransform(smoothVelocity, [-2400, 2400], [-3.5, 3.5]);
  const directionRef = useRef(-1);
  const hoveredRef = useRef(false);

  useAnimationFrame((_, delta) => {
    if (reduce || hoveredRef.current || !inView) return;
    const vf = velocityFactor.get();
    if (vf < -0.15) directionRef.current = 1;
    else if (vf > 0.15) directionRef.current = -1;

    // Base speed in % per second across half-track loop (-50% -> 0%)
    const speed = 2.6 + Math.min(Math.abs(vf) * 1.9, 7.5);
    let next = baseX.get() + directionRef.current * speed * (delta / 1000);
    if (next <= -50) next += 50;
    if (next > 0) next -= 50;
    baseX.set(next);
  });

  const x = useTransform(baseX, (v) => `${v}%`);
  const sequence = [...words, ...words, ...words];

  const Row = () => (
    <div className="flex shrink-0 items-center">
      {sequence.map((w, i) => (
        <span key={`${w}-${i}`} className="flex items-center">
          <span className="display-tight px-[0.38em] text-[clamp(2rem,4.6vw,4.25rem)] uppercase">
            {w}
          </span>
          <StarGlyph className="size-[clamp(1rem,1.8vw,1.75rem)] text-[#5B87FF]" />
        </span>
      ))}
    </div>
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Focus areas"
      onPointerEnter={() => {
        hoveredRef.current = true;
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
      }}
      className="relative overflow-hidden border-y border-white/10 bg-[var(--navy)] py-5 text-white md:py-6"
    >
      <motion.div
        style={reduce ? undefined : { x }}
        className="flex w-max will-change-transform"
      >
        <Row />
        <Row />
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Interactive 3D Micro-Tilt & Specular Sheen Showcase Card Wrapper    */
/* ------------------------------------------------------------------ */

export function TiltShowcaseCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 22, mass: 0.5 });
  const sry = useSpring(ry, { stiffness: 180, damping: 22, mass: 0.5 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse" || !outerRef.current) return;
    const rect = outerRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    ry.set((px - 0.5) * 5.5);
    rx.set((0.5 - py) * 5.5);
    if (sheenRef.current) {
      sheenRef.current.style.setProperty("--sx", `${e.clientX - rect.left}px`);
      sheenRef.current.style.setProperty("--sy", `${e.clientY - rect.top}px`);
    }
  }

  function handlePointerLeave() {
    rx.set(0);
    ry.set(0);
  }

  return (
    <div
      ref={outerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: "1100px" }}
      className={`group/tilt relative ${className}`}
    >
      <motion.div
        style={
          reduce
            ? undefined
            : {
                rotateX: srx,
                rotateY: sry,
                transformStyle: "preserve-3d",
              }
        }
        className="relative h-full will-change-transform"
      >
        {children}
        <div
          ref={sheenRef}
          aria-hidden
          className="card-sheen pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
        />
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editorial Shutter Clip Reveal (variety beyond plain opacity fades)  */
/* ------------------------------------------------------------------ */

export function ClipReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={
        reduce
          ? false
          : {
              opacity: 0,
              y: 34,
              clipPath: "inset(10% 0% 0% 0%)",
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
        clipPath: "inset(0% 0% 0% 0%)",
      }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.86, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Fit text: sizes a single line to exactly fill its container width   */
/* ------------------------------------------------------------------ */

export function useFitText<T extends HTMLElement, C extends HTMLElement>(
  deps: unknown[] = []
) {
  const containerRef = useRef<C>(null);
  const textRef = useRef<T>(null);
  const [fontSize, setFontSize] = useState<number | null>(null);

  const fit = useCallback(() => {
    const container = containerRef.current;
    const text = textRef.current;
    if (!container || !text) return;
    text.style.fontSize = "100px";
    const natural = text.scrollWidth;
    const available = container.clientWidth;
    if (natural > 0) {
      const size = (available / natural) * 100;
      text.style.fontSize = `${size}px`;
      setFontSize(size);
    }
  }, []);

  useIsoLayoutEffect(() => {
    fit();
    const ro = new ResizeObserver(() => fit());
    if (containerRef.current) ro.observe(containerRef.current);
    document.fonts?.ready.then(fit).catch(() => undefined);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useIsoLayoutEffect(() => {
    if (textRef.current && fontSize) {
      textRef.current.style.fontSize = `${fontSize}px`;
    }
  }, [fontSize]);

  return { containerRef, textRef, ready: fontSize !== null, fontSize };
}

/* ------------------------------------------------------------------ */
/* Line / word reveal (masked slide up)                                */
/* ------------------------------------------------------------------ */

export function RevealWords({
  text,
  className,
  delay = 0,
  stagger = 0.04,
  as = "span",
  once = true,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  once?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, margin: "0px 0px -8% 0px" });
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const Tag = motion[as] as typeof motion.span;
  return (
    <Tag ref={ref as never} className={className} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden
          className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom"
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={reduce ? false : { y: "108%" }}
            animate={inView || reduce ? { y: "0%" } : { y: "108%" }}
            transition={{
              duration: 0.78,
              ease: EASE_OUT,
              delay: delay + i * stagger,
            }}
          >
            {word}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Fade-up block                                                       */
/* ------------------------------------------------------------------ */

export function FadeUp({
  children,
  className,
  delay = 0,
  y = 26,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.82, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll-linked parallax media frame (for Work showcase artwork)      */
/* ------------------------------------------------------------------ */

export function ParallaxMedia({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={reduce ? undefined : { y }}
        className="size-full will-change-transform"
      >
        <img
          src={src}
          alt={alt}
          decoding="async"
          className="size-full scale-[1.14] object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.2]"
        />
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll-linked word highlight (paragraph lights up as you scroll)    */
/* ------------------------------------------------------------------ */

function ScrollWord({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <span className="relative inline-block">
      <motion.span style={{ opacity }}>{word}</motion.span>
      {"\u00A0"}
    </span>
  );
}

export function ScrollHighlight({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.45"],
  });
  const words = text.split(" ");
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className} aria-label={text}>
      <span aria-hidden>
        {words.map((word, i) => {
          const start = i / words.length;
          const end = start + 1 / words.length;
          return (
            <ScrollWord
              key={`${word}-${i}`}
              word={word}
              progress={scrollYProgress}
              range={[start, end]}
            />
          );
        })}
      </span>
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Magnetic hover wrapper                                              */
/* ------------------------------------------------------------------ */

export function Magnetic({
  children,
  strength = 0.3,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 240, damping: 20, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 240, damping: 20, mass: 0.4 });
  const reduce = useReducedMotion();

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x: sx, y: sy, display: "inline-block" }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Count-up for metric values like "50K+", "24/7", "98%"               */
/* ------------------------------------------------------------------ */

export function CountUp({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const match = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!match || !inView || reduce) {
      setDisplay(value);
      return;
    }
    const target = parseFloat(match[2]);
    const decimals = match[2].includes(".") ? match[2].split(".")[1].length : 0;
    const isYear = target >= 1990 && target <= 2100 && decimals === 0;
    const startVal = isYear ? Math.max(0, target - 8) : 0;
    const controls = animate(startVal, target, {
      duration: 0.9,
      ease: EASE_OUT,
      onUpdate: (v) =>
        setDisplay(`${match[1]}${v.toFixed(decimals)}${match[3]}`),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value]);

  return (
    <span ref={ref} className={className} aria-label={value}>
      {display}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

export function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M7 17L17 7M17 7H8.5M17 7V15.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
      fill="currentColor"
    >
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" />
    </svg>
  );
}

export function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
      fill="currentColor"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

export function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
      fill="currentColor"
    >
      <path d="M21.94 4.3 18.7 19.6c-.24 1.08-.88 1.34-1.79.84l-4.94-3.64-2.38 2.3c-.26.26-.49.49-1 .49l.36-5.04 9.17-8.28c.4-.36-.09-.55-.62-.2L6.16 13.2 1.28 11.68c-1.06-.33-1.08-1.06.22-1.57L20.6 2.75c.88-.33 1.65.2 1.34 1.55Z" />
    </svg>
  );
}

export function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
      fill="currentColor"
    >
      <path d="M20.32 4.37A19.8 19.8 0 0 0 15.4 2.8a13.8 13.8 0 0 0-.63 1.3 18.4 18.4 0 0 0-5.53 0 13 13 0 0 0-.64-1.3 19.7 19.7 0 0 0-4.93 1.53C.54 9.04-.32 13.58.1 18.06a19.9 19.9 0 0 0 6.04 3.05c.49-.66.92-1.36 1.3-2.1a12.9 12.9 0 0 1-2.05-.98l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4c-.65.39-1.34.72-2.05.98.38.74.81 1.44 1.3 2.1a19.8 19.8 0 0 0 6.05-3.05c.5-5.2-.84-9.7-3.57-13.69ZM8.02 15.33c-1.18 0-2.15-1.08-2.15-2.42s.95-2.42 2.15-2.42c1.2 0 2.17 1.09 2.15 2.42 0 1.34-.95 2.42-2.15 2.42Zm7.96 0c-1.18 0-2.15-1.08-2.15-2.42s.95-2.42 2.15-2.42c1.2 0 2.17 1.09 2.15 2.42 0 1.34-.95 2.42-2.15 2.42Z" />
    </svg>
  );
}
