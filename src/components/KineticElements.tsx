"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Cursor-attracted magnetic wrapper for primary Awwwards CTAs.
 */
export function Magnetic({
  children,
  strength = 0.28,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.5 });

  function handleMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  }

  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Kinetic vertical slot-roll text reveal on hover (Awwwards nav & link micro-interaction).
 */
export function SlotRollText({
  text,
  className = "",
  hoverColorClass = "text-[var(--accent)]",
}: {
  text: string;
  className?: string;
  hoverColorClass?: string;
}) {
  return (
    <span className={cn("group/roll relative inline-block overflow-hidden align-top", className)}>
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/roll:-translate-y-full">
        {text}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 block translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/roll:translate-y-0",
          hoverColorClass
        )}
      >
        {text}
      </span>
    </span>
  );
}

/**
 * Word-by-word scroll-scrubbed editorial illumination on the Cobalt Statement Band.
 */
function ScrubWord({
  word,
  progress,
  range,
}: {
  word: string;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.24, 1]);
  return (
    <motion.span style={{ opacity }} className="mr-[0.26em] inline-block">
      {word}
    </motion.span>
  );
}

export function ScrollScrubQuote({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 88%", "end 52%"],
  });

  const words = text.split(/\s+/).filter(Boolean);

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, idx) => {
        const start = idx / words.length;
        const end = Math.min(1, start + 1 / Math.max(4, words.length * 0.45));
        return (
          <ScrubWord
            key={`${word}-${idx}`}
            word={word}
            progress={scrollYProgress}
            range={[start * 0.85, end]}
          />
        );
      })}
    </p>
  );
}

/**
 * Scroll-velocity responsive kinetic marquee ribbon (WCAG 2.2.2 pauseable).
 */
export function VelocityRibbon({
  words,
  baseVelocity = -36,
  paused = false,
  className = "",
  itemClassName = "",
  dotClassName = "",
}: {
  words: string[];
  baseVelocity?: number;
  paused?: boolean;
  className?: string;
  itemClassName?: string;
  dotClassName?: string;
}) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 320,
  });
  const velocityFactor = useTransform(smoothVelocity, [-1800, 0, 1800], [-3.2, 0, 3.2], {
    clamp: true,
  });

  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useAnimationFrame((_, delta) => {
    if (paused || reduced) return;
    const dt = Math.min(delta, 50) / 1000;
    const boost = Math.abs(velocityFactor.get());
    let moveBy = (baseVelocity * (1 + boost) * dt) / 14;
    let next = baseX.get() + moveBy;
    if (next <= -50) next += 50;
    if (next >= 0) next -= 50;
    baseX.set(next);
  });

  const x = useTransform(baseX, (v) => `${v}%`);
  const items = [...words, ...words, ...words, ...words];

  return (
    <div className={cn("overflow-hidden select-none", className)}>
      <motion.div style={{ x }} className="flex w-max items-center gap-8 will-change-transform">
        {items.map((word, idx) => (
          <React.Fragment key={`${word}-${idx}`}>
            <span className={itemClassName}>{word}</span>
            <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", dotClassName)} aria-hidden="true" />
          </React.Fragment>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Crisp live UTC+1 / WAT clock showing Ayo's active operational timezone.
 */
export function LiveStatusClock() {
  const [timeStr, setTimeStr] = useState<string>("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Africa/Lagos",
          hour12: false,
        }).format(now) + " WAT"
      );
    };
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);

  if (!timeStr) return null;

  return (
    <span className="hidden items-center gap-2 text-xs font-medium text-[var(--ink-secondary)] lg:inline-flex">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
      <span className="tabular-nums">{timeStr}</span>
    </span>
  );
}
