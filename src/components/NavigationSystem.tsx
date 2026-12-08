"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import type { PortfolioData, ProjectItem, SiteSettings } from "@/lib/types";
import { BrandWordmark, MenuTriggerButton } from "@/components/SignatureLogo";
import { ECLIPSE_TIMING } from "@/components/IntroPreloader";
import {
  ArrowIcon,
  DiscordIcon,
  EASE_IN_OUT,
  EASE_OUT,
  TelegramIcon,
  XIcon,
  scrollToTarget,
  setScrollLocked,
} from "@/components/Motion";

const GUTTER = "px-5 md:px-10 lg:px-14";
const SHUTTER_COLUMNS = [0, 1, 2, 3, 4] as const;

export type NavItem = { label: string; href: string };

/* ================================================================== */
/* Kinetic Dual-Slot Rolling Link (120fps pure GPU translateY)         */
/* ================================================================== */

function KineticRollLabel({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  return (
    <span
      className={`relative inline-block h-[1.22em] overflow-hidden align-middle ${className}`}
    >
      <span className="flex flex-col transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1/2">
        <span className="flex h-[1.22em] items-center">{label}</span>
        <span aria-hidden className="flex h-[1.22em] items-center">
          {label}
        </span>
      </span>
    </span>
  );
}

/* ================================================================== */
/* Hero Top Glassmorphism Menu Bar                                     */
/* Animated rim sheen, kinetic rolling links, Contact pill & trigger   */
/* ================================================================== */

export function HeroNavBar({
  settings,
  navItems,
  activeSection,
  menuOpen,
  onMenu,
  armed,
  settled,
  instant,
}: {
  settings: SiteSettings;
  navItems: NavItem[];
  activeSection: string;
  menuOpen: boolean;
  onMenu: () => void;
  armed: boolean;
  settled: boolean;
  instant: boolean;
}) {
  const inlineItems = navItems.filter((item) => item.href !== "#contact");

  return (
    <motion.header
      initial={instant ? false : { opacity: 0 }}
      animate={armed || instant ? { opacity: 1 } : { opacity: 0 }}
      transition={
        instant
          ? { duration: 0 }
          : {
              duration: 0.6,
              delay: ECLIPSE_TIMING.uiRevealDelay,
              ease: EASE_OUT,
            }
      }
      className="relative z-20 px-3 pt-3 md:px-8 md:pt-5 lg:px-12"
    >
      <div
        style={
          !settled && !instant
            ? { backdropFilter: "none", WebkitBackdropFilter: "none" }
            : undefined
        }
        className="glass-nav-hero relative mx-auto flex h-[3.95rem] max-w-[84rem] items-center justify-between overflow-hidden rounded-2xl px-4 md:h-[4.35rem] md:rounded-full md:px-6"
      >
        {/* Subtle GPU specular light ribbon gliding along the top rim once settled */}
        {settled && (
          <span
            aria-hidden
            className="nav-rim-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.16)_50%,transparent_100%)]"
          />
        )}

        <button
          type="button"
          onClick={() => scrollToTarget(0)}
          aria-label={`${settings.signatureText} home`}
          className="relative z-10 inline-flex min-h-11 items-center rounded-lg focus-visible:outline-white"
        >
          <BrandWordmark label={settings.signatureText} inverted />
        </button>

        <nav
          aria-label="Hero quick navigation"
          className="relative z-10 hidden items-center gap-6 lg:flex"
        >
          {inlineItems.map((item) => {
            const isActive = activeSection === item.href;
            return (
              <button
                key={item.href}
                type="button"
                onClick={() => scrollToTarget(item.href)}
                aria-current={isActive ? "location" : undefined}
                className="group relative py-1.5 text-[0.9rem] font-medium text-white/88 transition-colors duration-200 hover:text-white"
              >
                <KineticRollLabel label={item.label} />
                <span
                  aria-hidden
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left rounded-full bg-white transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isActive
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="relative z-10 flex items-center gap-2.5">
          {/* D.A.D-inspired crisp contrast Contact action pill (desktop) */}
          <button
            type="button"
            onClick={() => scrollToTarget("#contact")}
            className="group relative hidden h-10 items-center gap-2 overflow-hidden rounded-full bg-white px-4 text-[0.8rem] font-bold tracking-[0.06em] text-[#06102A] uppercase shadow-[0_10px_24px_-12px_rgba(6,16,42,0.5)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 active:scale-[0.97] lg:inline-flex"
          >
            <span
              aria-hidden
              className="ink-wipe-layer bg-[#06102A]"
            />
            <span className="relative z-10 transition-colors duration-300 group-hover:text-white">
              Contact
            </span>
            <ArrowIcon className="relative z-10 size-3.5 text-[#1446F0] transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#7AA4FF]" />
          </button>

          <MenuTriggerButton
            onClick={onMenu}
            tone="light"
            expanded={menuOpen}
          />
        </div>
      </div>
    </motion.header>
  );
}

/* ================================================================== */
/* Floating Scrolled Glassmorphism Menu Bar                            */
/* Animated gradient pill, scroll-progress hairline & morphing trigger */
/* ================================================================== */

export function DockedNavBar({
  settings,
  navItems,
  activeSection,
  menuOpen,
  onMenu,
}: {
  settings: SiteSettings;
  navItems: NavItem[];
  activeSection: string;
  menuOpen: boolean;
  onMenu: () => void;
}) {
  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const barProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollY, "change", (v) => {
    if (typeof window === "undefined") return;
    const heroEl = document.querySelector("[data-hero-section]");
    const threshold = heroEl
      ? heroEl.getBoundingClientRect().height - 84
      : window.innerHeight * 0.72;
    setVisible(v > Math.max(260, threshold));
  });

  const showBar = visible && !menuOpen;

  return (
    <AnimatePresence>
      {showBar && (
        <motion.div
          initial={reduce ? { opacity: 0 } : { y: -88, opacity: 0, scale: 0.97 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { y: -88, opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
          className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-8 md:pt-4 lg:px-12"
        >
          <header className="glass-nav-floating pointer-events-auto relative mx-auto flex h-[3.95rem] max-w-[84rem] items-center justify-between overflow-hidden rounded-2xl px-4 md:h-[4.35rem] md:rounded-full md:px-6">
            {/* Soft translating sapphire specular sheen along docked pill */}
            <span
              aria-hidden
              className="nav-rim-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent_0%,rgba(20,70,240,0.08)_50%,transparent_100%)]"
            />

            <button
              type="button"
              onClick={() => scrollToTarget(0)}
              aria-label={`${settings.signatureText} back to top`}
              className="relative z-10 inline-flex min-h-11 items-center rounded-xl focus-visible:outline-[#1446F0]"
            >
              <BrandWordmark label={settings.signatureText} />
            </button>

            <nav
              aria-label="Primary sections"
              className="relative z-10 hidden items-center gap-1 lg:flex"
            >
              {navItems.map((item) => {
                const isActive = activeSection === item.href;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => scrollToTarget(item.href)}
                    aria-current={isActive ? "location" : undefined}
                    className={`group relative rounded-full px-3.5 py-2 text-[0.88rem] font-semibold transition-colors duration-200 ${
                      isActive
                        ? "text-white"
                        : "text-[var(--ink-soft)] hover:text-[var(--accent)]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="active-nav-pill"
                        transition={{
                          type: "spring",
                          stiffness: 360,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0E38D6] via-[#1446F0] to-[#3A74FF] shadow-[0_8px_20px_-6px_rgba(20,70,240,0.62)]"
                      />
                    )}
                    <span className="relative z-10">
                      <KineticRollLabel label={item.label} />
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="relative z-10 flex items-center gap-2.5">
              <MenuTriggerButton
                onClick={onMenu}
                tone="dark"
                expanded={menuOpen}
              />
            </div>

            {/* Live spring reading-progress cobalt hairline docked inside bottom edge */}
            {!reduce && (
              <motion.span
                aria-hidden
                style={{ scaleX: barProgress }}
                className="pointer-events-none absolute inset-x-4 bottom-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-[#1446F0] via-[#4C84FF] to-[#8BBCFF] md:inset-x-8"
              />
            )}
          </header>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ================================================================== */
/* Living Multi-Layer Mesh Gradient & Architectural Orbital Stage      */
/* Pure GPU transforms & multi-stop gradients — ZERO blur shaders!     */
/* ================================================================== */

function MenuLivingGradientStage({
  hoverIndex,
  totalItems,
}: {
  hoverIndex: number;
  totalItems: number;
}) {
  const focusYPercent =
    totalItems > 1 ? 18 + (hoverIndex / (totalItems - 1)) * 62 : 45;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Base midnight-to-ultramarine gradient wash */}
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#030818_0%,#061336_48%,#081C54_100%)]" />

      {/* Rotating conic sapphire light ribbon (center-masked so zero pinch point is visible) */}
      <div className="menu-conic-sweep absolute left-[84%] top-[22%] h-[78rem] w-[78rem] rounded-full opacity-60 bg-[conic-gradient(from_0deg,rgba(20,70,240,0.0)_0deg,rgba(48,112,255,0.42)_75deg,rgba(126,180,255,0.28)_135deg,rgba(20,70,240,0.0)_215deg,rgba(15,58,218,0.34)_295deg,rgba(20,70,240,0.0)_360deg)] [mask-image:radial-gradient(circle,transparent_0%,transparent_16%,rgba(0,0,0,0.7)_42%,transparent_72%)] [-webkit-mask-image:radial-gradient(circle,transparent_0%,transparent_16%,rgba(0,0,0,0.7)_42%,transparent_72%)]" />

      {/* Living Aurora Orb 1 — Electric Royal Cobalt */}
      <div className="menu-aurora-1 absolute -right-[14%] -top-[20%] h-[48rem] w-[48rem] rounded-full bg-[radial-gradient(circle,rgba(36,102,255,0.52)_0%,rgba(20,70,240,0.26)_32%,rgba(12,42,158,0.08)_56%,transparent_74%)]" />

      {/* Living Aurora Orb 2 — Luminous Ice-Sapphire Ribbon */}
      <div className="menu-aurora-2 absolute -bottom-[24%] -left-[12%] h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle,rgba(116,174,255,0.34)_0%,rgba(34,96,255,0.18)_36%,rgba(16,48,164,0.05)_58%,transparent_76%)]" />

      {/* Living Aurora Orb 3 — Deep Ultramarine Pulse */}
      <div className="menu-aurora-3 absolute left-[34%] top-[28%] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(20,70,240,0.32)_0%,rgba(74,134,255,0.12)_42%,transparent_74%)]" />

      {/* Interactive Hover-Tracking Sapphire Spotlight following active/hovered nav row */}
      <motion.div
        animate={{ y: `${focusYPercent - 45}%` }}
        transition={{ type: "spring", stiffness: 130, damping: 24, mass: 0.7 }}
        className="absolute -left-[8%] top-[20%] h-[34rem] w-[42rem] rounded-full bg-[radial-gradient(circle,rgba(92,152,255,0.34)_0%,rgba(20,70,240,0.16)_38%,transparent_70%)] will-change-transform"
      />

      {/* Architectural Subtle Orbital Compass Motion Graphic (top-right depth) */}
      <svg
        viewBox="0 0 560 560"
        fill="none"
        className="menu-orbital-ring absolute -right-24 top-1/2 hidden size-[36rem] -translate-y-1/2 opacity-[0.14] md:block"
      >
        <circle
          cx="280"
          cy="280"
          r="260"
          stroke="#7AA4FF"
          strokeWidth="1"
          strokeDasharray="4 10"
        />
        <circle
          cx="280"
          cy="280"
          r="196"
          stroke="#FFFFFF"
          strokeWidth="0.75"
          strokeOpacity="0.6"
        />
        <line
          x1="280"
          y1="8"
          x2="280"
          y2="40"
          stroke="#7AA4FF"
          strokeWidth="1.5"
        />
        <line
          x1="280"
          y1="520"
          x2="280"
          y2="552"
          stroke="#7AA4FF"
          strokeWidth="1.5"
        />
        <line
          x1="8"
          y1="280"
          x2="40"
          y2="280"
          stroke="#7AA4FF"
          strokeWidth="1.5"
        />
        <line
          x1="520"
          y1="280"
          x2="552"
          y2="280"
          stroke="#7AA4FF"
          strokeWidth="1.5"
        />
      </svg>

      {/* Architectural Corner Registration Crosshairs (D.A.D editorial nod) */}
      <div className="pointer-events-none absolute inset-4 hidden md:block">
        <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-white/25" />
        <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-white/25" />
        <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-white/25" />
        <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-white/25" />
      </div>
    </div>
  );
}

/* ================================================================== */
/* Cinema Multi-Column Staggered Shutter Full-Screen Menu Overlay      */
/* 5-column Cobalt -> Midnight wave open, snappy reverse-wave close    */
/* ================================================================== */

export function CinemaMenuOverlay({
  open,
  onClose,
  items,
  activeSection,
  settings,
  projects,
  metrics,
}: {
  open: boolean;
  onClose: () => void;
  items: NavItem[];
  activeSection: string;
  settings: SiteSettings;
  projects: ProjectItem[];
  metrics: PortfolioData["metrics"];
}) {
  const reduce = useReducedMotion();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusedRef = useRef<HTMLElement | null>(null);

  const activeIdx = useMemo(() => {
    const idx = items.findIndex((it) => it.href === activeSection);
    return idx >= 0 ? idx : 0;
  }, [items, activeSection]);

  const previewIdx = hoveredIdx !== null ? hoveredIdx : activeIdx;
  const previewItem = items[previewIdx] ?? items[0];

  // Contextual rich preview metadata for the Desktop right-hand stage card
  const previewMeta = useMemo(() => {
    const href = previewItem?.href ?? "#work";
    const leadProject = projects[0];
    const leadMetric = metrics[0];
    const map: Record<
      string,
      { eyebrow: string; title: string; detail: string; image?: string }
    > = {
      "#work": {
        eyebrow: "Latest Communities",
        title: leadProject
          ? `${projects.length}+ Active Web3 Servers`
          : "Selected Onchain Work",
        detail: leadProject
          ? `Featuring ${leadProject.name} (${leadProject.category}) & verified Solana communities.`
          : "High-trust Solana & Web3 community moderation, raids, and server architecture.",
        image: leadProject?.imageUrl,
      },
      "#about": {
        eyebrow: "Community Architect",
        title: settings.roleTitle,
        detail: settings.heroIntro,
      },
      "#expertise": {
        eyebrow: "Server Playbook",
        title: "What I bring to every server",
        detail:
          "24/7 Discord moderation, anti-scam defense, onboarding flows, and organic member retention.",
      },
      "#experience": {
        eyebrow: "Track Record",
        title: leadMetric
          ? `${leadMetric.value} · ${leadMetric.label}`
          : `Onchain Since ${settings.sinceYear || "2022"}`,
        detail:
          "Hands-on leadership across DeFi protocols, NFT ecosystems, and creator DAOs.",
      },
      "#reviews": {
        eyebrow: "Founder & Team Proof",
        title: "Trusted by Web3 Founders",
        detail:
          "Verified testimonials from teams scaling active, loyal onchain communities.",
      },
      "#contact": {
        eyebrow: "Direct Line",
        title: settings.heroCtaLabel || "Book a chat with Ayo",
        detail:
          settings.availabilityText ||
          "Available for community management, Discord builds, and 24/7 moderation roles.",
      },
    };
    return (
      map[href] ?? {
        eyebrow: "Navigation",
        title: previewItem?.label ?? "Explore",
        detail: settings.heroIntro,
      }
    );
  }, [previewItem, projects, metrics, settings]);

  useEffect(() => {
    setScrollLocked(open);
    if (open) {
      prevFocusedRef.current = document.activeElement as HTMLElement | null;
      setHoveredIdx(null);
      const focusTimer = window.setTimeout(() => {
        closeBtnRef.current?.focus({ preventScroll: true });
      }, 240);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", onKey);
      return () => {
        window.clearTimeout(focusTimer);
        window.removeEventListener("keydown", onKey);
      };
    } else if (prevFocusedRef.current) {
      prevFocusedRef.current.focus({ preventScroll: true });
      prevFocusedRef.current = null;
    }
  }, [open, onClose]);

  const go = (href: string) => {
    onClose();
    window.setTimeout(() => scrollToTarget(href), 460);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cinema-menu-dialog"
          id="site-menu-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation menu"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 1, transition: { duration: reduce ? 0.16 : 0.48 } }}
          className="fixed inset-0 z-[60] overflow-hidden overscroll-contain"
        >
          {/* WAVE 1: 5 Staggered Electric Cobalt Liquid Shutter Columns */}
          <div
            aria-hidden
            className="pointer-events-none fixed inset-0 grid grid-cols-3 md:grid-cols-5"
          >
            {SHUTTER_COLUMNS.map((col) => (
              <motion.span
                key={`cobalt-${col}`}
                initial={reduce ? { opacity: 0 } : { scaleY: 0 }}
                animate={
                  reduce
                    ? { opacity: 1, transition: { duration: 0.2 } }
                    : {
                        scaleY: 1,
                        transition: {
                          duration: 0.52,
                          delay: col * 0.042,
                          ease: EASE_IN_OUT,
                        },
                      }
                }
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0.16 } }
                    : {
                        scaleY: 0,
                        transition: {
                          duration: 0.34,
                          delay: 0.14 + (4 - col) * 0.028,
                          ease: EASE_IN_OUT,
                        },
                      }
                }
                className={`h-full w-full origin-top bg-gradient-to-b from-[#0C31C2] via-[#1446F0] to-[#4E8BFF] will-change-transform ${
                  col >= 3 ? "hidden md:block" : "block"
                }`}
              />
            ))}
          </div>

          {/* WAVE 2: 5 Staggered Deep Midnight Canvas Shutter Columns (78ms behind Cobalt wave) */}
          <div
            aria-hidden
            className="pointer-events-none fixed inset-0 grid grid-cols-3 md:grid-cols-5"
          >
            {SHUTTER_COLUMNS.map((col) => (
              <motion.span
                key={`midnight-${col}`}
                initial={reduce ? { opacity: 0 } : { scaleY: 0 }}
                animate={
                  reduce
                    ? { opacity: 1, transition: { duration: 0.2 } }
                    : {
                        scaleY: 1,
                        transition: {
                          duration: 0.52,
                          delay: 0.078 + col * 0.042,
                          ease: EASE_IN_OUT,
                        },
                      }
                }
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0.16 } }
                    : {
                        scaleY: 0,
                        transition: {
                          duration: 0.32,
                          delay: 0.07 + (4 - col) * 0.028,
                          ease: EASE_IN_OUT,
                        },
                      }
                }
                className={`h-full w-full origin-top bg-[#040B22] will-change-transform ${
                  col >= 3 ? "hidden md:block" : "block"
                }`}
              />
            ))}
          </div>

          {/* STAGE 3: Full-Screen Interactive Content + Living Mesh Gradient Canvas */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: 0.32, delay: reduce ? 0 : 0.3, ease: EASE_OUT },
            }}
            exit={{
              opacity: 0,
              transition: { duration: 0.14, ease: "easeIn" },
            }}
            className="relative z-10 flex h-dvh w-full flex-col overflow-y-auto overscroll-contain text-white"
          >
            {/* Living 4-Layer Cobalt Mesh Gradient + Hover-Tracking Spotlight + Orbital Rings */}
            <MenuLivingGradientStage
              hoverIndex={previewIdx}
              totalItems={items.length}
            />

            {/* Top Menu Header Bar */}
            <motion.div
              initial={reduce ? false : { opacity: 0, y: -14 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.38, delay: reduce ? 0 : 0.26, ease: EASE_OUT },
              }}
              exit={{
                opacity: 0,
                y: -10,
                transition: { duration: 0.13, ease: "easeIn" },
              }}
              className={`relative z-10 flex items-center justify-between py-4 md:py-5 ${GUTTER}`}
            >
              <button
                type="button"
                onClick={() => go("#top")}
                aria-label={`${settings.signatureText} home`}
                className="inline-flex min-h-11 items-center rounded-lg focus-visible:outline-white"
              >
                <BrandWordmark label={settings.signatureText} inverted />
              </button>

              <div className="flex items-center gap-3">
                <span className="hidden font-mono text-[0.72rem] tracking-[0.14em] text-[#9AC0FF]/78 uppercase sm:inline-block">
                  Solana · Onchain Ops
                </span>

                {/* Sculptural Morphing Close Capsule */}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="group relative inline-flex h-11 items-center gap-2.5 overflow-hidden rounded-full border border-white/26 bg-white/8 px-3.5 text-white transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#4B85FF] hover:bg-[#1446F0] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-white sm:px-4"
                >
                  <span className="hidden text-[0.75rem] font-bold tracking-[0.12em] uppercase sm:inline-block">
                    Close
                  </span>
                  <span className="relative flex size-4 items-center justify-center">
                    <span className="absolute h-[2px] w-4 rotate-45 rounded-full bg-current transition-transform duration-300 group-hover:rotate-[135deg]" />
                    <span className="absolute h-[2px] w-4 -rotate-45 rounded-full bg-current transition-transform duration-300 group-hover:rotate-45" />
                  </span>
                </button>
              </div>
            </motion.div>

            {/* Architectural Animated Header Hairline */}
            <motion.div
              aria-hidden
              initial={reduce ? false : { scaleX: 0 }}
              animate={{
                scaleX: 1,
                transition: { duration: 0.56, delay: reduce ? 0 : 0.24, ease: EASE_OUT },
              }}
              exit={{
                scaleX: 0,
                transition: { duration: 0.16, ease: "easeIn" },
              }}
              className="relative z-10 h-px w-full origin-left bg-gradient-to-r from-[#5B8EFF]/55 via-white/18 to-transparent"
            />

            {/* Main Split Editorial Navigation Grid */}
            <div
              className={`relative z-10 mx-auto flex w-full max-w-[84rem] flex-1 flex-col justify-between gap-4 py-4 md:grid md:grid-cols-12 md:items-center md:gap-12 md:py-8 ${GUTTER}`}
            >
              {/* LEFT: Monumental Index-Coded Navigation List with Feathered Cobalt Ink Sweep */}
              <nav
                aria-label="Menu navigation"
                onPointerLeave={() => setHoveredIdx(null)}
                className="md:col-span-7"
              >
                <ul className="divide-y divide-white/10 border-b border-white/10">
                  {items.map((item, i) => {
                    const isActive = activeSection === item.href;
                    const isDimmed = hoveredIdx !== null && hoveredIdx !== i;
                    const indexCode = String(i + 1).padStart(2, "0");

                    return (
                      <li key={item.href}>
                        <button
                          type="button"
                          onClick={() => go(item.href)}
                          onPointerEnter={() => setHoveredIdx(i)}
                          onFocus={() => setHoveredIdx(i)}
                          aria-current={isActive ? "location" : undefined}
                          className={`group/row relative flex w-full items-center justify-between overflow-hidden rounded-xl px-2 py-2.5 text-left transition-opacity duration-300 sm:px-3 sm:py-3.5 md:py-4 ${
                            isActive ? "menu-row-active" : ""
                          } ${isDimmed ? "opacity-45" : "opacity-100"}`}
                        >
                          {/* Feathered Cobalt-Sapphire Gradient Ink-Brush Wipe */}
                          <span aria-hidden className="menu-row-ink-sweep" />

                          <span className="relative z-10 inline-flex items-baseline gap-3.5 sm:gap-5">
                            {/* Architectural 01..06 Monospace Coordinate */}
                            <motion.span
                              initial={reduce ? false : { opacity: 0, y: 12 }}
                              animate={{
                                opacity: 1,
                                y: 0,
                                transition: {
                                  duration: 0.4,
                                  delay: reduce ? 0 : 0.34 + i * 0.042,
                                  ease: EASE_OUT,
                                },
                              }}
                              exit={{
                                opacity: 0,
                                transition: { duration: 0.12 },
                              }}
                              className={`font-mono text-[0.75rem] font-semibold tracking-[0.1em] transition-colors duration-300 md:text-[0.82rem] ${
                                isActive
                                  ? "text-[#8BBCFF]"
                                  : "text-white/48 group-hover/row:text-[#A4CAFF]"
                              }`}
                            >
                              {indexCode}
                            </motion.span>

                            {/* Masked Monumental Display Label (hover slide on OUTER wrapper so trailing letters NEVER clip!) */}
                            <span className="inline-block overflow-hidden pr-2 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/row:translate-x-3">
                              <motion.span
                                initial={
                                  reduce ? false : { y: "115%", rotate: 2 }
                                }
                                animate={{
                                  y: "0%",
                                  rotate: 0,
                                  transition: {
                                    duration: 0.52,
                                    delay: reduce ? 0 : 0.31 + i * 0.045,
                                    ease: EASE_OUT,
                                  },
                                }}
                                exit={
                                  reduce
                                    ? { opacity: 0 }
                                    : {
                                        y: "-115%",
                                        transition: {
                                          duration: 0.16,
                                          delay: (items.length - 1 - i) * 0.015,
                                          ease: "easeIn",
                                        },
                                      }
                                }
                                className={`font-display inline-flex items-center gap-3 text-[clamp(1.55rem,4.3vw,3.45rem)] font-extrabold leading-[1.06] tracking-[-0.036em] transition-colors duration-300 ${
                                  isActive
                                    ? "text-white"
                                    : "text-white/92 group-hover/row:text-white"
                                }`}
                              >
                                {item.label}
                                {isActive && (
                                  <span
                                    aria-hidden
                                    className="inline-block h-[3px] w-5 rounded-full bg-gradient-to-r from-[#7AA4FF] to-white md:w-7"
                                  />
                                )}
                              </motion.span>
                            </span>
                          </span>

                          {/* Directional Arrow Orb */}
                          <motion.span
                            initial={reduce ? false : { opacity: 0, x: -12 }}
                            animate={{
                              opacity: 1,
                              x: 0,
                              transition: {
                                duration: 0.36,
                                delay: reduce ? 0 : 0.38 + i * 0.042,
                                ease: EASE_OUT,
                              },
                            }}
                            exit={{
                              opacity: 0,
                              transition: { duration: 0.12 },
                            }}
                            className={`relative z-10 grid size-9 shrink-0 place-items-center rounded-full border transition-[background-color,border-color,color,transform] duration-300 sm:size-10 ${
                              isActive
                                ? "border-[#7AA4FF] bg-[#1446F0] text-white"
                                : "border-white/16 bg-white/5 text-white/70 group-hover/row:border-[#8BBCFF] group-hover/row:bg-white group-hover/row:text-[#06102A]"
                            }`}
                          >
                            <ArrowIcon className="size-4 transition-transform duration-300 group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5" />
                          </motion.span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* RIGHT / BOTTOM: Interactive Section Preview Card (Desktop) + Direct CTA + Socials */}
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.48, delay: reduce ? 0 : 0.42, ease: EASE_OUT },
                }}
                exit={{
                  opacity: 0,
                  y: 12,
                  transition: { duration: 0.15, ease: "easeIn" },
                }}
                className="flex flex-col gap-4 pb-[max(2.75rem,calc(env(safe-area-inset-bottom)+2rem))] md:col-span-5 md:gap-6 md:pb-0"
              >
                {/* Desktop Live Crosshair Preview Stage — keyed motion.div updates instantaneously on every hover */}
                <div className="relative hidden overflow-hidden rounded-2xl border border-white/15 bg-[linear-gradient(155deg,rgba(255,255,255,0.09)_0%,rgba(20,70,240,0.14)_52%,rgba(4,11,34,0.65)_100%)] p-6 md:block">
                  {/* Architectural corner ticks */}
                  <span aria-hidden className="absolute left-3 top-3 h-2.5 w-2.5 border-l border-t border-[#8BBCFF]/60" />
                  <span aria-hidden className="absolute right-3 top-3 h-2.5 w-2.5 border-r border-t border-[#8BBCFF]/60" />
                  <span aria-hidden className="absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-[#8BBCFF]/60" />
                  <span aria-hidden className="absolute bottom-3 right-3 h-2.5 w-2.5 border-b border-r border-[#8BBCFF]/60" />

                  <div className="flex items-center justify-between font-mono text-[0.72rem] tracking-[0.14em] text-[#9AC0FF] uppercase">
                    <span>{previewMeta.eyebrow}</span>
                    <span>
                      {String(previewIdx + 1).padStart(2, "0")} /{" "}
                      {String(items.length).padStart(2, "0")}
                    </span>
                  </div>

                  <motion.div
                    key={previewItem?.href ?? "default"}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.26, ease: EASE_OUT }}
                    className="mt-4 space-y-3"
                  >
                    {previewMeta.image && (
                      <div className="overflow-hidden rounded-xl border border-white/14 bg-[#06102A]">
                        <img
                          src={previewMeta.image}
                          alt={previewMeta.title}
                          loading="lazy"
                          className="h-32 w-full object-cover"
                        />
                      </div>
                    )}
                    <p className="font-display text-[1.45rem] font-extrabold leading-tight tracking-[-0.025em] text-white">
                      {previewMeta.title}
                    </p>
                    <p className="text-[0.92rem] leading-relaxed text-white/74">
                      {previewMeta.detail}
                    </p>
                  </motion.div>
                </div>

                {/* High-Contrast Split-Ticket Direct CTA */}
                <button
                  type="button"
                  onClick={() => go("#contact")}
                  className="group relative inline-flex min-h-[3.35rem] w-full items-stretch justify-between overflow-hidden rounded-full bg-white text-[0.95rem] font-bold tracking-[-0.01em] text-[#06102A] shadow-[0_20px_44px_-16px_rgba(20,70,240,0.65)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <span
                    aria-hidden
                    className="ink-wipe-layer bg-gradient-to-r from-[#1446F0] via-[#2B65FF] to-[#5690FF]"
                  />
                  <span className="relative z-10 flex items-center px-6 py-3 transition-colors duration-300 group-hover:text-white">
                    {settings.heroCtaLabel}
                  </span>
                  <span className="relative z-10 flex items-center border-l border-dashed border-[#06102A]/25 px-5 transition-colors duration-300 group-hover:border-white/40 group-hover:text-white">
                    <ArrowIcon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </button>

                {/* Handle + Tactile Social Chips (guaranteed visible above mobile Chrome bottom bar) */}
                <div className="border-t border-white/12 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[0.92rem] font-semibold text-white">
                      {settings.handle}
                    </p>
                    {settings.location && (
                      <span className="font-mono text-[0.72rem] tracking-[0.08em] text-white/55 uppercase">
                        {settings.location}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.86rem] font-medium text-white/86">
                    {settings.xUrl && (
                      <a
                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/14 bg-white/[0.06] px-3.5 py-1.5 transition-[background-color,border-color,color] duration-200 hover:border-[#6DA0FF] hover:bg-[#1446F0] hover:text-white"
                        href={settings.xUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <XIcon className="size-3.5" />
                        <span>X (Twitter)</span>
                      </a>
                    )}
                    {settings.telegramUrl && (
                      <a
                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/14 bg-white/[0.06] px-3.5 py-1.5 transition-[background-color,border-color,color] duration-200 hover:border-[#6DA0FF] hover:bg-[#1446F0] hover:text-white"
                        href={settings.telegramUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <TelegramIcon className="size-3.5" />
                        <span>Telegram</span>
                      </a>
                    )}
                    {settings.discordUrl && (
                      <a
                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/14 bg-white/[0.06] px-3.5 py-1.5 transition-[background-color,border-color,color] duration-200 hover:border-[#6DA0FF] hover:bg-[#1446F0] hover:text-white"
                        href={settings.discordUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <DiscordIcon className="size-3.5" />
                        <span>Discord</span>
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
