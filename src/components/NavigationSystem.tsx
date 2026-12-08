"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import type { PortfolioData, ProjectItem, SiteSettings } from "@/lib/types";
import { BrandWordmark, MenuTriggerButton } from "@/components/SignatureLogo";
import { ECLIPSE_TIMING } from "@/components/IntroPreloader";
import {
  ThemeSegmentedSwitch,
  ThemeToggleButton,
  useTheme,
} from "@/components/ThemeSystem";
import {
  ArrowIcon,
  DiscordIcon,
  EASE_IN_OUT,
  EASE_OUT,
  TelegramIcon,
  XIcon,
  jumpToTargetInstant,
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
/* Specular sheen, rolling links, Theme Toggle, Contact pill & Trigger */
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

        <div className="relative z-10 flex items-center gap-2">
          <ThemeToggleButton tone="light" />

          <button
            type="button"
            onClick={() => scrollToTarget("#contact")}
            className="group relative hidden h-11 items-center gap-2 overflow-hidden rounded-full bg-white px-4 text-[0.8rem] font-bold tracking-[0.06em] text-[#06102A] uppercase shadow-[0_10px_24px_-12px_rgba(6,16,42,0.5)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 active:scale-[0.97] lg:inline-flex"
          >
            <span aria-hidden className="ink-wipe-layer bg-[#06102A]" />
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
/* Floating Scrolled Glassmorphism Menu Bar (Zero progress lines!)     */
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
  const { scrollY } = useScroll();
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
            <span
              aria-hidden
              className="nav-rim-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent_0%,rgba(20,70,240,0.08)_50%,transparent_100%)]"
            />

            <button
              type="button"
              onClick={() => scrollToTarget(0)}
              aria-label={`${settings.signatureText} back to top`}
              className="relative z-10 inline-flex min-h-11 items-center rounded-xl focus-visible:outline-[var(--accent)]"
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
                        : "text-[var(--ink-soft)] hover:text-[var(--accent-ink)]"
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

            <div className="relative z-10 flex items-center gap-2">
              <ThemeToggleButton tone="adaptive" />
              <MenuTriggerButton
                onClick={onMenu}
                tone="dark"
                expanded={menuOpen}
              />
            </div>
          </header>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ================================================================== */
/* Theme-Aware Living Editorial Mesh Gradient Stage (Zero Blur Lag!)   */
/* Light Mode: Luminous Alabaster + Cobalt Watercolor Aurora           */
/* Dark Mode:  Deep Obsidian + Electric Sapphire Aurora Ribbons        */
/* ================================================================== */

function MenuLivingGradientStage({
  isDark,
  hoverIndex,
  totalItems,
}: {
  isDark: boolean;
  hoverIndex: number;
  totalItems: number;
}) {
  const focusYPercent =
    totalItems > 1 ? 16 + (hoverIndex / (totalItems - 1)) * 64 : 45;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Base Theme Canvas Wash */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? "bg-[linear-gradient(140deg,#030816_0%,#061334_52%,#0A1E57_100%)]"
            : "bg-[linear-gradient(145deg,#F7F9FF_0%,#FFFFFF_48%,#EDF3FF_100%)]"
        }`}
      />

      {/* Off-axis Rotating Conic Sapphire Ribbon (center-masked -> zero pinch point) */}
      <div
        className={`menu-conic-sweep absolute left-[86%] top-[18%] h-[82rem] w-[82rem] rounded-full [mask-image:radial-gradient(circle,transparent_0%,transparent_18%,rgba(0,0,0,0.75)_44%,transparent_72%)] [-webkit-mask-image:radial-gradient(circle,transparent_0%,transparent_18%,rgba(0,0,0,0.75)_44%,transparent_72%)] ${
          isDark
            ? "opacity-75 bg-[conic-gradient(from_0deg,rgba(20,70,240,0)_0deg,rgba(56,122,255,0.48)_70deg,rgba(138,192,255,0.34)_130deg,rgba(20,70,240,0)_215deg,rgba(20,70,240,0.42)_295deg,rgba(20,70,240,0)_360deg)]"
            : "opacity-80 bg-[conic-gradient(from_0deg,rgba(20,70,240,0)_0deg,rgba(20,70,240,0.16)_72deg,rgba(92,154,255,0.22)_135deg,rgba(20,70,240,0)_215deg,rgba(45,108,255,0.14)_295deg,rgba(20,70,240,0)_360deg)]"
        }`}
      />

      {/* Living Aurora Ribbon 1 — Top-Right Vivid Royal Cobalt */}
      <div
        className={`menu-aurora-1 absolute -right-[12%] -top-[20%] h-[50rem] w-[50rem] rounded-full ${
          isDark
            ? "bg-[radial-gradient(circle,rgba(44,114,255,0.58)_0%,rgba(20,70,240,0.3)_34%,rgba(12,44,164,0.08)_58%,transparent_74%)]"
            : "bg-[radial-gradient(circle,rgba(20,70,240,0.2)_0%,rgba(84,142,255,0.14)_36%,rgba(148,196,255,0.06)_58%,transparent_76%)]"
        }`}
      />

      {/* Living Aurora Ribbon 2 — Bottom-Left Sky Sapphire Watercolor */}
      <div
        className={`menu-aurora-2 absolute -bottom-[24%] -left-[12%] h-[46rem] w-[46rem] rounded-full ${
          isDark
            ? "bg-[radial-gradient(circle,rgba(122,182,255,0.38)_0%,rgba(34,98,255,0.22)_38%,rgba(16,50,168,0.06)_60%,transparent_76%)]"
            : "bg-[radial-gradient(circle,rgba(116,174,255,0.28)_0%,rgba(20,70,240,0.1)_40%,transparent_74%)]"
        }`}
      />

      {/* Living Aurora Ribbon 3 — Center Ultramarine Breath */}
      <div
        className={`menu-aurora-3 absolute left-[34%] top-[30%] h-[38rem] w-[38rem] rounded-full ${
          isDark
            ? "bg-[radial-gradient(circle,rgba(28,88,255,0.36)_0%,rgba(90,152,255,0.14)_42%,transparent_74%)]"
            : "bg-[radial-gradient(circle,rgba(68,128,255,0.14)_0%,rgba(155,198,255,0.08)_44%,transparent_74%)]"
        }`}
      />

      {/* Hover-Tracking Cobalt Glow Beam */}
      <motion.div
        animate={{ y: `${focusYPercent - 45}%` }}
        transition={{ type: "spring", stiffness: 130, damping: 24, mass: 0.7 }}
        className={`absolute -left-[6%] top-[22%] h-[30rem] w-[38rem] rounded-full will-change-transform ${
          isDark
            ? "bg-[radial-gradient(circle,rgba(104,164,255,0.32)_0%,rgba(20,70,240,0.14)_40%,transparent_70%)]"
            : "bg-[radial-gradient(circle,rgba(20,70,240,0.14)_0%,rgba(96,154,255,0.07)_42%,transparent_70%)]"
        }`}
      />

      {/* Architectural Orbital Compass */}
      <svg
        viewBox="0 0 560 560"
        fill="none"
        className={`menu-orbital-ring absolute -right-28 top-1/2 hidden size-[38rem] -translate-y-1/2 md:block ${
          isDark ? "opacity-[0.16]" : "opacity-[0.14]"
        }`}
      >
        <circle
          cx="280"
          cy="280"
          r="260"
          stroke={isDark ? "#7AA4FF" : "#1446F0"}
          strokeWidth="1"
          strokeDasharray="4 10"
        />
        <circle
          cx="280"
          cy="280"
          r="192"
          stroke={isDark ? "#FFFFFF" : "#06102A"}
          strokeWidth="0.75"
          strokeOpacity="0.45"
        />
        <line
          x1="280"
          y1="8"
          x2="280"
          y2="40"
          stroke={isDark ? "#7AA4FF" : "#1446F0"}
          strokeWidth="1.5"
        />
        <line
          x1="280"
          y1="520"
          x2="280"
          y2="552"
          stroke={isDark ? "#7AA4FF" : "#1446F0"}
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

/* ================================================================== */
/* Redesigned Editorial Gallery Full-Screen Menu Overlay               */
/* - Pure GPU translate3d 5-column wave shutters (no scale stretching) */
/* - Behind-the-curtain silent teleport when clicking any section      */
/* - Borderless sculptural superscript typography + adaptive Light/Dark*/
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
  const { theme, mounted } = useTheme();
  const isDark = mounted ? theme === "dark" : false;

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusedRef = useRef<HTMLElement | null>(null);
  const navigatingTargetRef = useRef<string | null>(null);
  const wasOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const activeIdx = useMemo(() => {
    const idx = items.findIndex((it) => it.href === activeSection);
    return idx >= 0 ? idx : 0;
  }, [items, activeSection]);

  const previewIdx = hoveredIdx !== null ? hoveredIdx : activeIdx;
  const previewItem = items[previewIdx] ?? items[0];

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
          ? `Featuring ${leadProject.name} (${leadProject.category}) & verified Solana servers.`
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
    if (open) {
      wasOpenRef.current = true;
      setScrollLocked(true);
      navigatingTargetRef.current = null;
      prevFocusedRef.current = document.activeElement as HTMLElement | null;
      setHoveredIdx(null);
      const focusTimer = window.setTimeout(() => {
        closeBtnRef.current?.focus({ preventScroll: true });
      }, 260);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onCloseRef.current();
      };
      window.addEventListener("keydown", onKey);
      return () => {
        window.clearTimeout(focusTimer);
        window.removeEventListener("keydown", onKey);
      };
    }

    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;

    // Closing: if a destination section was clicked, teleport silently behind the solid Wave 1 shutter
    // at 115ms (AFTER content fades out at 105ms, BEFORE Wave 1 starts peeling at 145ms) for butter-smooth unveil!
    const dest = navigatingTargetRef.current;
    navigatingTargetRef.current = null;
    if (dest) {
      const jumpTimer = window.setTimeout(() => {
        jumpToTargetInstant(dest);
      }, reduce ? 0 : 115);
      const unlockTimer = window.setTimeout(() => {
        setScrollLocked(false);
      }, reduce ? 40 : 580);
      return () => {
        window.clearTimeout(jumpTimer);
        window.clearTimeout(unlockTimer);
      };
    }

    // Plain Close / Escape: keep scroll locked until curtain finishes lifting so zero layout jump occurs
    const unlockTimer = window.setTimeout(() => {
      setScrollLocked(false);
      if (prevFocusedRef.current) {
        prevFocusedRef.current.focus({ preventScroll: true });
        prevFocusedRef.current = null;
      }
    }, reduce ? 0 : 560);
    return () => window.clearTimeout(unlockTimer);
  }, [open, reduce]);

  const go = (href: string) => {
    navigatingTargetRef.current = href;
    onClose();
  };

  const canvasRibbonBg = isDark ? "bg-[#040A1C]" : "bg-[#F6F9FF]";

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
          exit={{ opacity: 1, transition: { duration: reduce ? 0.16 : 0.62 } }}
          className="fixed inset-0 z-[60] overflow-hidden overscroll-contain"
        >
          {/* WAVE 1: 5 Pure GPU translate3d Electric Cobalt Liquid Shutter Ribbons */}
          <div
            aria-hidden
            className="pointer-events-none fixed inset-0 grid grid-cols-3 md:grid-cols-5"
          >
            {SHUTTER_COLUMNS.map((col) => (
              <motion.span
                key={`cobalt-${col}`}
                initial={reduce ? { opacity: 0 } : { y: "-102%" }}
                animate={
                  reduce
                    ? { opacity: 1, transition: { duration: 0.2 } }
                    : {
                        y: "0%",
                        transition: {
                          duration: 0.54,
                          delay: col * 0.036,
                          ease: EASE_IN_OUT,
                        },
                      }
                }
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0.16 } }
                    : {
                        y: "-102%",
                        transition: {
                          duration: 0.36,
                          delay: 0.145 + (4 - col) * 0.024,
                          ease: EASE_IN_OUT,
                        },
                      }
                }
                className={`h-full w-full bg-gradient-to-b from-[#0C31C2] via-[#1446F0] to-[#4F8CFF] will-change-transform ${
                  col >= 3 ? "hidden md:block" : "block"
                }`}
              />
            ))}
          </div>

          {/* WAVE 2: 5 Pure GPU translate3d Theme-Matched Canvas Shutter Ribbons (trailing Cobalt wave) */}
          <div
            aria-hidden
            className="pointer-events-none fixed inset-0 grid grid-cols-3 md:grid-cols-5"
          >
            {SHUTTER_COLUMNS.map((col) => (
              <motion.span
                key={`canvas-${col}`}
                initial={reduce ? { opacity: 0 } : { y: "-102%" }}
                animate={
                  reduce
                    ? { opacity: 1, transition: { duration: 0.2 } }
                    : {
                        y: "0%",
                        transition: {
                          duration: 0.54,
                          delay: 0.07 + col * 0.036,
                          ease: EASE_IN_OUT,
                        },
                      }
                }
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0.16 } }
                    : {
                        y: "-102%",
                        transition: {
                          duration: 0.34,
                          delay: 0.09 + (4 - col) * 0.024,
                          ease: EASE_IN_OUT,
                        },
                      }
                }
                className={`h-full w-full ${canvasRibbonBg} will-change-transform ${
                  col >= 3 ? "hidden md:block" : "block"
                }`}
              />
            ))}
          </div>

          {/* STAGE 3: Full-Screen Editorial Gallery Stage */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: {
                duration: 0.3,
                delay: reduce ? 0 : 0.28,
                ease: EASE_OUT,
              },
            }}
            exit={{
              opacity: 0,
              transition: { duration: 0.11, ease: "easeIn" },
            }}
            className={`relative z-10 flex h-dvh w-full flex-col overflow-y-auto overscroll-contain ${
              isDark ? "text-white" : "text-[#06102A]"
            }`}
          >
            {/* Living Adaptive Multi-Layer Mesh Gradients */}
            <MenuLivingGradientStage
              isDark={isDark}
              hoverIndex={previewIdx}
              totalItems={items.length}
            />

            {/* Top Editorial Studio Header Bar */}
            <motion.div
              initial={reduce ? false : { opacity: 0, y: -14 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: {
                  duration: 0.38,
                  delay: reduce ? 0 : 0.3,
                  ease: EASE_OUT,
                },
              }}
              exit={{
                opacity: 0,
                y: -8,
                transition: { duration: 0.1, ease: "easeIn" },
              }}
              className={`relative z-10 flex items-center justify-between py-4 md:py-5 ${GUTTER}`}
            >
              <button
                type="button"
                onClick={() => go("#top")}
                aria-label={`${settings.signatureText} home`}
                className={`inline-flex min-h-11 items-center rounded-lg ${
                  isDark
                    ? "focus-visible:outline-white"
                    : "focus-visible:outline-[#1446F0]"
                }`}
              >
                <BrandWordmark
                  label={settings.signatureText}
                  inverted={isDark}
                />
              </button>

              <div className="flex items-center gap-2.5 sm:gap-3.5">
                <div className="hidden sm:block">
                  <ThemeSegmentedSwitch />
                </div>
                <div className="sm:hidden">
                  <ThemeToggleButton tone={isDark ? "light" : "adaptive"} />
                </div>

                {/* Sculptural Close Pill */}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className={`group inline-flex h-11 items-center gap-2.5 rounded-full border px-3.5 transition-[background-color,border-color,color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.95] focus-visible:outline-2 sm:px-4 ${
                    isDark
                      ? "border-white/24 bg-white/8 text-white hover:border-[#4B85FF] hover:bg-[#1446F0] focus-visible:outline-white"
                      : "border-[#06102A]/16 bg-white/85 text-[#06102A] hover:border-[#1446F0] hover:bg-[#1446F0] hover:text-white focus-visible:outline-[#1446F0]"
                  }`}
                >
                  <span className="hidden text-[0.74rem] font-bold tracking-[0.12em] uppercase sm:inline-block">
                    Close
                  </span>
                  <span className="relative flex size-4 items-center justify-center">
                    <span className="absolute h-[2px] w-4 rotate-45 rounded-full bg-current transition-transform duration-300 group-hover:rotate-[135deg]" />
                    <span className="absolute h-[2px] w-4 -rotate-45 rounded-full bg-current transition-transform duration-300 group-hover:rotate-45" />
                  </span>
                </button>
              </div>
            </motion.div>

            {/* Hairline Editorial Rule */}
            <motion.div
              aria-hidden
              initial={reduce ? false : { scaleX: 0 }}
              animate={{
                scaleX: 1,
                transition: {
                  duration: 0.56,
                  delay: reduce ? 0 : 0.28,
                  ease: EASE_OUT,
                },
              }}
              exit={{
                scaleX: 0,
                transition: { duration: 0.11, ease: "easeIn" },
              }}
              className={`relative z-10 h-px w-full origin-left ${
                isDark
                  ? "bg-gradient-to-r from-[#5B8EFF]/55 via-white/15 to-transparent"
                  : "bg-gradient-to-r from-[#1446F0]/45 via-[#06102A]/12 to-transparent"
              }`}
            />

            {/* Main Sculptural Asymmetric Gallery Stage */}
            <div
              className={`relative z-10 mx-auto flex w-full max-w-[84rem] flex-1 flex-col justify-between gap-4 py-4 md:grid md:grid-cols-12 md:items-center md:gap-10 md:py-8 ${GUTTER}`}
            >
              {/* LEFT: Borderless Monumental Superscript-Indexed Display Typography */}
              <nav
                aria-label="Menu navigation"
                onPointerLeave={() => setHoveredIdx(null)}
                className="my-auto md:col-span-7 md:my-0"
              >
                <ul className="flex flex-col gap-2 sm:gap-2.5">
                  {items.map((item, i) => {
                    const isActive = activeSection === item.href;
                    const isHovered = hoveredIdx === i;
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
                          className={`group/nav relative flex w-full items-center py-1 text-left transition-opacity duration-300 md:py-1.5 ${
                            isDimmed ? "opacity-32" : "opacity-100"
                          }`}
                        >
                          {/* Animated Architectural Cobalt Dash expanding smoothly on active/hover */}
                          <span
                            aria-hidden
                            className={`mr-0 block h-[3px] origin-left rounded-full bg-gradient-to-r from-[#1446F0] to-[#6DA4FF] transition-[width,margin,opacity] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                              isHovered || isActive
                                ? "mr-3.5 w-6 opacity-100 sm:mr-4 sm:w-9 md:w-11"
                                : "w-0 opacity-0"
                            }`}
                          />

                          {/* Superscript Coordinate + Monumental Display Word */}
                          <span className="inline-flex items-start gap-2.5 sm:gap-3">
                            <motion.span
                              initial={reduce ? false : { opacity: 0, y: 8 }}
                              animate={{
                                opacity: 1,
                                y: 0,
                                transition: {
                                  duration: 0.36,
                                  delay: reduce ? 0 : 0.34 + i * 0.04,
                                  ease: EASE_OUT,
                                },
                              }}
                              exit={{
                                opacity: 0,
                                transition: { duration: 0.09 },
                              }}
                              className={`mt-1.5 font-mono text-[0.72rem] font-bold tracking-[0.12em] transition-colors duration-300 sm:mt-2 md:text-[0.78rem] ${
                                isActive || isHovered
                                  ? isDark
                                    ? "text-[#7FB3FF]"
                                    : "text-[#1446F0]"
                                  : isDark
                                    ? "text-white/42"
                                    : "text-[#5F6F90]/75"
                              }`}
                            >
                              {indexCode}
                            </motion.span>

                            <span className="inline-block overflow-hidden pr-3 pb-0.5">
                              <motion.span
                                initial={
                                  reduce ? false : { y: "115%", rotate: 2 }
                                }
                                animate={{
                                  y: "0%",
                                  rotate: 0,
                                  transition: {
                                    duration: 0.5,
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
                                          duration: 0.11,
                                          delay:
                                            (items.length - 1 - i) * 0.012,
                                          ease: "easeIn",
                                        },
                                      }
                                }
                                className={`font-display inline-block text-[clamp(2.1rem,5.2vw,4.2rem)] font-black leading-[0.98] tracking-[-0.042em] transition-colors duration-300 ${
                                  isHovered
                                    ? isDark
                                      ? "text-[#7FB3FF]"
                                      : "text-[#1446F0]"
                                    : isActive
                                      ? isDark
                                        ? "text-white"
                                        : "text-[#1446F0]"
                                      : isDark
                                        ? "text-white/92"
                                        : "text-[#06102A]"
                                }`}
                              >
                                {item.label}
                              </motion.span>
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* RIGHT / BOTTOM: Editorial Studio Dossier + Split-Ticket CTA + Socials */}
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: 0.45,
                    delay: reduce ? 0 : 0.42,
                    ease: EASE_OUT,
                  },
                }}
                exit={{
                  opacity: 0,
                  y: 10,
                  transition: { duration: 0.11, ease: "easeIn" },
                }}
                className={`relative flex flex-col gap-4 pb-[max(2.75rem,calc(env(safe-area-inset-bottom)+2rem))] md:col-span-5 md:gap-6 md:border-l md:pl-10 md:pb-0 ${
                  isDark ? "md:border-white/14" : "md:border-[#06102A]/12"
                }`}
              >
                {/* Desktop Live Crosshair Showcase Dossier */}
                <div
                  className={`relative hidden overflow-hidden rounded-2xl border p-6 md:block ${
                    isDark
                      ? "border-white/14 bg-[linear-gradient(155deg,rgba(255,255,255,0.08)_0%,rgba(20,70,240,0.16)_55%,rgba(4,10,28,0.68)_100%)]"
                      : "border-[#06102A]/12 bg-[linear-gradient(155deg,rgba(255,255,255,0.92)_0%,rgba(235,242,255,0.85)_100%)] shadow-[0_22px_50px_-24px_rgba(20,70,240,0.2)]"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute left-3 top-3 h-2.5 w-2.5 border-l border-t ${
                      isDark ? "border-[#8BBCFF]/60" : "border-[#1446F0]/45"
                    }`}
                  />
                  <span
                    aria-hidden
                    className={`absolute right-3 top-3 h-2.5 w-2.5 border-r border-t ${
                      isDark ? "border-[#8BBCFF]/60" : "border-[#1446F0]/45"
                    }`}
                  />
                  <span
                    aria-hidden
                    className={`absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l ${
                      isDark ? "border-[#8BBCFF]/60" : "border-[#1446F0]/45"
                    }`}
                  />
                  <span
                    aria-hidden
                    className={`absolute bottom-3 right-3 h-2.5 w-2.5 border-b border-r ${
                      isDark ? "border-[#8BBCFF]/60" : "border-[#1446F0]/45"
                    }`}
                  />

                  <div
                    className={`flex items-center justify-between font-mono text-[0.72rem] font-semibold tracking-[0.14em] uppercase ${
                      isDark ? "text-[#9AC0FF]" : "text-[#1446F0]"
                    }`}
                  >
                    <span>{previewMeta.eyebrow}</span>
                    <span>
                      {String(previewIdx + 1).padStart(2, "0")} /{" "}
                      {String(items.length).padStart(2, "0")}
                    </span>
                  </div>

                  <motion.div
                    key={previewItem?.href ?? "default"}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                    className="mt-4 space-y-3"
                  >
                    {previewMeta.image && (
                      <div className="overflow-hidden rounded-xl border border-[#1446F0]/20 bg-[#06102A]">
                        <img
                          src={previewMeta.image}
                          alt={previewMeta.title}
                          loading="lazy"
                          className="h-32 w-full object-cover"
                        />
                      </div>
                    )}
                    <p
                      className={`font-display text-[1.45rem] font-extrabold leading-tight tracking-[-0.025em] ${
                        isDark ? "text-white" : "text-[#06102A]"
                      }`}
                    >
                      {previewMeta.title}
                    </p>
                    <p
                      className={`text-[0.92rem] leading-relaxed ${
                        isDark ? "text-white/74" : "text-[#435274]"
                      }`}
                    >
                      {previewMeta.detail}
                    </p>
                  </motion.div>
                </div>

                {/* High-Contrast Split-Ticket Direct CTA */}
                <button
                  type="button"
                  onClick={() => go("#contact")}
                  className={`group relative inline-flex min-h-[3.35rem] w-full items-stretch justify-between overflow-hidden rounded-full text-[0.95rem] font-bold tracking-[-0.01em] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 active:scale-[0.98] ${
                    isDark
                      ? "bg-white text-[#06102A] shadow-[0_20px_44px_-16px_rgba(20,70,240,0.65)]"
                      : "bg-[#1446F0] text-white shadow-[0_18px_40px_-14px_rgba(20,70,240,0.48)]"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`ink-wipe-layer ${
                      isDark
                        ? "bg-gradient-to-r from-[#1446F0] via-[#2B65FF] to-[#5690FF]"
                        : "bg-[#06102A]"
                    }`}
                  />
                  <span
                    className={`relative z-10 flex items-center px-6 py-3 transition-colors duration-300 ${
                      isDark ? "group-hover:text-white" : ""
                    }`}
                  >
                    {settings.heroCtaLabel}
                  </span>
                  <span
                    className={`relative z-10 flex items-center border-l border-dashed px-5 transition-colors duration-300 ${
                      isDark
                        ? "border-[#06102A]/25 group-hover:border-white/40 group-hover:text-white"
                        : "border-white/30"
                    }`}
                  >
                    <ArrowIcon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </button>

                {/* Handle + Tactile Social Chips (safe-area cleared above mobile Chrome bottom bar) */}
                <div
                  className={`border-t pt-4 ${
                    isDark ? "border-white/12" : "border-[#06102A]/12"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p
                      className={`text-[0.92rem] font-semibold ${
                        isDark ? "text-white" : "text-[#06102A]"
                      }`}
                    >
                      {settings.handle}
                    </p>
                    {settings.location && (
                      <span
                        className={`font-mono text-[0.72rem] tracking-[0.08em] uppercase ${
                          isDark ? "text-white/55" : "text-[#5F6F90]"
                        }`}
                      >
                        {settings.location}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.86rem] font-medium">
                    {settings.xUrl && (
                      <a
                        className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 transition-[background-color,border-color,color] duration-200 ${
                          isDark
                            ? "border-white/14 bg-white/[0.06] text-white/86 hover:border-[#6DA0FF] hover:bg-[#1446F0] hover:text-white"
                            : "border-[#06102A]/12 bg-white/85 text-[#06102A] hover:border-[#1446F0] hover:bg-[#1446F0] hover:text-white"
                        }`}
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
                        className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 transition-[background-color,border-color,color] duration-200 ${
                          isDark
                            ? "border-white/14 bg-white/[0.06] text-white/86 hover:border-[#6DA0FF] hover:bg-[#1446F0] hover:text-white"
                            : "border-[#06102A]/12 bg-white/85 text-[#06102A] hover:border-[#1446F0] hover:bg-[#1446F0] hover:text-white"
                        }`}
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
                        className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 transition-[background-color,border-color,color] duration-200 ${
                          isDark
                            ? "border-white/14 bg-white/[0.06] text-white/86 hover:border-[#6DA0FF] hover:bg-[#1446F0] hover:text-white"
                            : "border-[#06102A]/12 bg-white/85 text-[#06102A] hover:border-[#1446F0] hover:bg-[#1446F0] hover:text-white"
                        }`}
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
