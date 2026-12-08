"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function BrandWordmark({
  label = "iamÅyo",
  inverted = false,
}: {
  label?: string;
  inverted?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <span
      className={`group inline-flex items-center select-none ${
        inverted ? "text-white" : "text-[var(--accent-ink)]"
      }`}
      title={label}
    >
      <svg
        viewBox="0 0 128 48"
        className="h-9 w-auto overflow-visible transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] md:h-10"
        fill="none"
        aria-hidden="true"
      >
        {/* Soft secondary calligraphic ink: expressive entry loop + Nordic Å halo ring */}
        <motion.path
          d="M 4 26.5 C 1.2 35.5, 9.2 43.2, 17.2 36.2 C 24.2 30.0, 29.5 17.2, 35.8 12.4"
          stroke="currentColor"
          strokeOpacity="0.42"
          strokeWidth="2.15"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.75, ease: EASE_OUT, delay: 0.04 }}
        />
        <motion.path
          d="M 35.6 6.8 C 35.3 4.0, 42.0 3.6, 42.4 6.5 C 42.7 9.2, 35.9 9.5, 35.6 6.8 Z"
          stroke="currentColor"
          strokeOpacity="0.5"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.65, ease: EASE_OUT, delay: 0.38 }}
        />

        {/* Primary foreground signature ink: slanted calligraphic A + fluid cursive yo + upward flick */}
        <motion.path
          d="M 13.5 36.5 C 19.5 29.2, 30.2 13.5, 37.2 12.5 C 39.5 12.2, 41.4 22.5, 44.6 32.5"
          stroke="currentColor"
          strokeWidth="2.95"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.72, ease: EASE_OUT, delay: 0.12 }}
        />
        <motion.path
          d="M 22.2 25.8 C 33.2 23.2, 46.0 21.0, 56.5 20.2 C 55.5 26.8, 57.5 30.0, 61.5 30.0 C 65.5 30.0, 69.0 24.5, 70.8 19.8 C 69.0 28.5, 66.8 43.2, 59.8 43.2 C 55.0 43.2, 55.8 36.5, 63.8 32.2 C 71.5 28.0, 79.5 24.8, 86.2 22.6 C 85.0 27.5, 88.2 30.2, 93.5 30.2 C 99.0 30.2, 102.5 25.8, 100.8 21.4 C 99.2 17.8, 92.5 18.0, 89.0 21.8 C 87.2 24.0, 95.5 25.2, 121.0 18.8"
          stroke="currentColor"
          strokeWidth="2.95"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.92, ease: EASE_OUT, delay: 0.22 }}
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function MenuTriggerButton({
  onClick,
  tone = "light",
  expanded = false,
  controlsId = "site-menu-drawer",
}: {
  onClick: () => void;
  tone?: "light" | "dark";
  expanded?: boolean;
  controlsId?: string;
}) {
  const isLight = tone === "light";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={expanded ? "Close navigation menu" : "Open navigation menu"}
      aria-expanded={expanded}
      aria-controls={controlsId}
      className={`group relative inline-flex h-11 items-center gap-2.5 overflow-hidden rounded-full border px-3.5 transition-[background-color,border-color,color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.96] focus-visible:outline-2 sm:px-4 ${
        isLight
          ? "border-white/28 bg-white/10 text-white hover:border-white/55 hover:bg-white/18 focus-visible:outline-white"
          : "border-[var(--line)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white focus-visible:outline-[var(--accent)]"
      }`}
    >
      {/* Rolling kinetic MENU / CLOSE label (pixel-locked h-4 slot prevents subpixel offset) */}
      <span className="relative hidden h-4 overflow-hidden text-[0.75rem] font-bold leading-4 tracking-[0.12em] uppercase sm:inline-block">
        <span
          className={`flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            expanded
              ? "-translate-y-4"
              : "translate-y-0 group-hover:-translate-y-4"
          }`}
        >
          <span className="flex h-4 items-center">
            {expanded ? "Close" : "Menu"}
          </span>
          <span aria-hidden className="flex h-4 items-center">
            {expanded ? "Close" : "Menu"}
          </span>
        </span>
      </span>

      {/* Sculptural 3-bar -> X morphing indicator */}
      <span className="relative flex h-[15px] w-[20px] flex-col items-end justify-between">
        <span
          className={`block h-[2px] origin-center rounded-full bg-current transition-[transform,width] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            expanded
              ? "w-[20px] translate-y-[6.5px] rotate-45"
              : "w-[20px] group-hover:w-[15px]"
          }`}
        />
        <span
          className={`block h-[2px] rounded-full bg-current transition-[transform,opacity,width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            expanded
              ? "w-0 scale-x-0 opacity-0"
              : "w-[14px] group-hover:w-[20px]"
          }`}
        />
        <span
          className={`block h-[2px] origin-center rounded-full bg-current transition-[transform,width] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            expanded
              ? "w-[20px] -translate-y-[6.5px] -rotate-45"
              : "w-[9px] group-hover:w-[13px]"
          }`}
        />
      </span>
    </button>
  );
}

export const SignatureLogo = BrandWordmark;
