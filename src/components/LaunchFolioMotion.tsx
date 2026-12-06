"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import type { ExperienceItem, ProjectItem } from "@/lib/types";

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 340,
  damping: 30,
  mass: 0.8,
};

export const EASE_EXPO = [0.22, 1, 0.36, 1] as const;

export function BlurReveal({
  children,
  delay = 0,
  y = 18,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.62, delay, ease: EASE_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Signature LaunchFolio hero fanned 3D card deck.
 * Displays Ayo's visible CMS projects stacked at crisp editorial angles,
 * expands gently on hover, glides subtly with scroll, and cycles cards on click.
 */
export function HeroFannedDeck({
  projects,
  onSelectProject,
}: {
  projects: ProjectItem[];
  onSelectProject?: (project: ProjectItem) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  // Order cards so bright cobalt/white sculptural card leads on top (like LaunchFolio's light front card)
  const deck = projects.length > 0 ? projects.slice(0, 4) : [];
  const orderedDeck =
    deck.length >= 2
      ? [deck[1], deck[0], ...deck.slice(2)]
      : deck;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  useEffect(() => {
    if (orderedDeck.length <= 1 || hovered) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % orderedDeck.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [orderedDeck.length, hovered]);

  if (orderedDeck.length === 0) return null;

  const fanSpecs = [
    {
      rotate: -3,
      x: 0,
      y: 0,
      scale: 1,
      hoverRotate: -1,
      hoverX: -6,
      hoverY: -8,
    },
    {
      rotate: 8.5,
      x: 22,
      y: 6,
      scale: 0.96,
      hoverRotate: 12.5,
      hoverX: 40,
      hoverY: 8,
    },
    {
      rotate: -9.5,
      x: -22,
      y: 8,
      scale: 0.93,
      hoverRotate: -13.5,
      hoverX: -40,
      hoverY: 10,
    },
    {
      rotate: 13.5,
      x: 30,
      y: 12,
      scale: 0.9,
      hoverRotate: 17.5,
      hoverX: 52,
      hoverY: 14,
    },
  ];

  const frontProject = orderedDeck[activeIndex % orderedDeck.length];

  return (
    <motion.div
      ref={containerRef}
      style={{ y: parallaxY }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative mx-auto w-full max-w-[430px] pt-4 pb-4 sm:pt-6"
    >
      {/* Subtle cool ice-blue ambient halo behind fanned deck */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-6 bottom-12 rounded-full bg-[radial-gradient(circle_at_center,rgba(22,82,240,0.12)_0%,rgba(22,82,240,0)_72%)] blur-2xl"
      />

      <div
        className="relative mx-auto aspect-[4/3] w-[86%] sm:w-[88%]"
        style={{ perspective: 1200 }}
      >
        {orderedDeck.map((project, idx) => {
          const stackPos =
            (idx - activeIndex + orderedDeck.length) % orderedDeck.length;
          const spec = fanSpecs[Math.min(stackPos, fanSpecs.length - 1)];
          const isFront = stackPos === 0;

          return (
            <motion.button
              key={project.id}
              type="button"
              onClick={() => {
                if (isFront) {
                  setActiveIndex((prev) => (prev + 1) % orderedDeck.length);
                } else {
                  setActiveIndex(idx);
                }
              }}
              aria-label={`Preview ${project.name} community showcase`}
              initial={false}
              animate={{
                rotate: hovered ? spec.hoverRotate : spec.rotate,
                x: hovered ? spec.hoverX : spec.x,
                y: hovered ? spec.hoverY : spec.y,
                scale: spec.scale,
                zIndex: orderedDeck.length - stackPos,
                opacity: stackPos === 3 ? 0.88 : 1,
              }}
              transition={{
                type: "spring",
                stiffness: 230,
                damping: 24,
                mass: 0.9,
              }}
              className="group absolute inset-0 cursor-pointer overflow-hidden rounded-[20px] border border-white/80 bg-[#F3F7FF] text-left shadow-[0_24px_48px_-20px_rgba(11,20,38,0.28),0_4px_12px_rgba(11,20,38,0.08)] ring-1 ring-[#DCE5F4] focus-visible:ring-2 focus-visible:ring-[#1652F0]"
            >
              <img
                src={project.imageUrl}
                alt={project.name}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />

              {/* Subtle bottom gradient + crisp floating badge on active card */}
              <div
                className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07122B]/80 via-[#07122B]/25 to-transparent p-4 pt-12 transition-opacity duration-300 ${
                  isFront ? "opacity-100" : "opacity-0"
                }`}
              >
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-semibold tracking-[-0.01em] text-white">
                      {project.name}
                    </p>
                    <p className="text-[11px] font-medium text-white/75">
                      {project.role} · {project.category}
                    </p>
                  </div>
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#0B1426] shadow-sm">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Crisp minimal switcher bar cleanly spaced below the fanned deck */}
      <div className="relative z-20 mt-14 flex items-center justify-between px-6 sm:mt-16">
        <div className="flex items-center gap-1.5">
          {orderedDeck.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show ${item.name}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  active
                    ? "w-6 bg-[#1652F0]"
                    : "w-1.5 bg-[#CBD7EC] hover:bg-[#94A9D1]"
                }`}
              />
            );
          })}
        </div>
        {onSelectProject && frontProject && (
          <button
            type="button"
            onClick={() => onSelectProject(frontProject)}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#5B6D8C] transition-colors hover:text-[#1652F0]"
          >
            Inspect case
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

/**
 * Signature LaunchFolio "My work history" stacked card deck with smooth Show all / Hide reveal.
 */
export function WorkHistoryDeck({
  experiences,
  heading = "My work history",
}: {
  experiences: ExperienceItem[];
  heading?: string;
}) {
  const [expanded, setExpanded] = useState(false);

  if (experiences.length === 0) return null;

  const topItem = experiences[0];
  const hasMore = experiences.length > 1;

  return (
    <div className="mt-8">
      <div className="mb-3.5 flex items-center justify-between">
        <h3 className="font-display text-[15px] font-semibold tracking-[-0.02em] text-[#0B1426]">
          {heading}
        </h3>
        <span className="text-[12px] font-medium text-[#7A8AA6] tabular-nums">
          {experiences.length} {experiences.length === 1 ? "role" : "roles"}
        </span>
      </div>

      <div className="relative">
        {!expanded ? (
          <div className="relative pb-4">
            {/* Peeking stacked back cards (signature LaunchFolio deck geometry) */}
            {experiences.length >= 3 && (
              <div
                aria-hidden="true"
                className="absolute inset-x-4 bottom-0 h-10 rounded-2xl border border-[#E4EBF7] bg-[#F7FAFF] shadow-xs"
              />
            )}
            {experiences.length >= 2 && (
              <div
                aria-hidden="true"
                className="absolute inset-x-2 bottom-2 h-12 rounded-2xl border border-[#DCE5F4] bg-white shadow-xs"
              />
            )}

            {/* Front active experience card (clean LaunchFolio summary — expands to full descriptions on click) */}
            <motion.div
              layout
              onClick={() => hasMore && setExpanded(true)}
              className={`relative z-10 rounded-2xl border border-[#DCE5F4] bg-white px-4 py-4 shadow-[0_6px_20px_-10px_rgba(11,20,38,0.12)] transition-colors ${
                hasMore ? "cursor-pointer hover:border-[#B6CBF2]" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-display text-[15px] font-semibold tracking-[-0.02em] text-[#0B1426]">
                    {topItem.company}
                  </p>
                  <p className="mt-0.5 text-[13px] font-medium text-[#586A89]">
                    {topItem.role}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[11px] font-semibold text-[#1652F0] tabular-nums">
                  {topItem.period}
                </span>
              </div>
            </motion.div>
          </div>
        ) : (
          <motion.div
            layout
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            <AnimatePresence initial={false}>
              {experiences.map((exp, idx) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{
                    duration: 0.32,
                    delay: idx * 0.045,
                    ease: EASE_EXPO,
                  }}
                  className="rounded-2xl border border-[#DCE5F4] bg-white p-4 shadow-[0_4px_16px_-10px_rgba(11,20,38,0.08)] transition-colors hover:border-[#B6CBF2]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-display text-[15px] font-semibold tracking-[-0.02em] text-[#0B1426]">
                          {exp.company}
                        </p>
                        {exp.companyUrl && (
                          <a
                            href={exp.companyUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Visit ${exp.company}`}
                            className="text-[#7A8AA6] transition-colors hover:text-[#1652F0]"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                      <p className="mt-0.5 text-[13px] font-medium text-[#1652F0]">
                        {exp.role}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#F2F6FD] px-2.5 py-1 text-[11px] font-semibold text-[#4C5D7A] tabular-nums">
                      {exp.period}
                    </span>
                  </div>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-[#586A89]">
                    {exp.description}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {hasMore && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DCE5F4] bg-white px-4 py-1.5 text-[12px] font-semibold text-[#0B1426] shadow-[0_2px_8px_rgba(11,20,38,0.05)] transition-all hover:border-[#1652F0] hover:text-[#1652F0]"
            >
              {expanded ? (
                <>
                  Hide
                  <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Show all
                  <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Signature LaunchFolio rotating footer display verb ("Let's [build / protect / scale / grow]").
 */
export function RotatingFooterWord({
  words = ["build", "protect", "scale", "grow"],
}: {
  words?: string[];
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 2600);
    return () => clearInterval(id);
  }, [words.length]);

  return (
    <span className="relative inline-block align-baseline text-[#60A5FA]">
      <AnimatePresence mode="wait">
        <motion.span
          key={words[index]}
          initial={{ y: "35%", opacity: 0, filter: "blur(4px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-35%", opacity: 0, filter: "blur(4px)" }}
          transition={{ duration: 0.42, ease: EASE_EXPO }}
          className="inline-block"
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Handwritten cursive SVG signature ("iamAyo") echoing LaunchFolio's bio sign-off.
 */
export function HandwrittenSignature({
  label = "iamÅyo",
}: {
  label?: string;
}) {
  return (
    <div className="mt-7 inline-flex flex-col items-start">
      <svg
        width="162"
        height="54"
        viewBox="0 0 180 60"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={`Signature of ${label}`}
        className="text-[#0B1426]"
      >
        <motion.path
          d="M12 40 C15 31, 18 23, 20 19 M18 12.5 C19 12, 20 12.5, 20 13.5 M27 38 C29 27, 36 22, 41 25 C45 28, 39 39, 32 39 C38 38, 44 30, 49 25 C48 31, 47 36, 48 38 C51 31, 56 24, 60 25 C61 29, 59 35, 60 38 C64 31, 69 24, 73 26 C74 30, 72 37, 76 37 C85 37, 94 14, 102 10 C106 8, 104 26, 102 42 M90 31 C98 29, 108 27, 116 26 M119 25 C121 31, 124 36, 128 36 C133 35, 138 26, 141 22 C138 35, 133 50, 124 53 C118 55, 118 46, 127 40 C136 35, 147 26, 154 27 C161 28, 161 38, 152 39 C145 40, 144 31, 151 28 C158 25, 166 25, 172 23"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.2 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.4, ease: EASE_EXPO }}
        />
        <motion.circle
          cx="102"
          cy="5.5"
          r="2.1"
          stroke="#1652F0"
          strokeWidth="1.6"
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, delay: 1.0 }}
        />
      </svg>
    </div>
  );
}

export function XLogoIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function TelegramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M21.93 4.65c.26-1.08-.4-1.52-1.12-1.26L2.88 10.3c-1.22.48-1.2 1.18-.22 1.48l4.59 1.43 10.66-6.72c.5-.33.96-.15.58.18l-8.63 7.79-.32 4.74c.47 0 .68-.22.95-.48l2.28-2.21 4.73 3.49c.87.48 1.5.23 1.72-.81z" />
    </svg>
  );
}

export function DiscordIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}
