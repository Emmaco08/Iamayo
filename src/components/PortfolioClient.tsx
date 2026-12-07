"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { toast } from "sonner";
import type { PortfolioData, ProjectItem } from "@/lib/types";
import { BrandWordmark, MenuTriggerButton } from "@/components/SignatureLogo";
import {
  ArrowIcon,
  CountUp,
  DiscordIcon,
  EASE_IN_OUT,
  EASE_OUT,
  FadeUp,
  Magnetic,
  RevealWords,
  ScrollHighlight,
  SmoothScroll,
  StarGlyph,
  TelegramIcon,
  XIcon,
  scrollToTarget,
  setScrollLocked,
  useFitText,
} from "@/components/Motion";

type Settings = PortfolioData["settings"];

const GUTTER = "px-5 md:px-8 lg:px-12";

function toWordmark(name: string) {
  const base = name
    .replace(/^iam/i, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
  return base || "AYO";
}

function initials(name: string) {
  const parts = name
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "•";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

const pad = (n: number) => String(n).padStart(2, "0");

/* ================================================================== */
/* Root                                                                */
/* ================================================================== */

export function PortfolioClient({ data }: { data: PortfolioData }) {
  const { settings } = data;
  const skills = data.skills.filter((s) => s.visible);
  const projects = data.projects.filter((p) => p.visible);
  const experiences = data.experiences.filter((e) => e.visible);
  const metrics = data.metrics.filter((m) => m.visible);
  const testimonials = data.testimonials.filter((t) => t.visible);
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = useMemo(() => {
    const items: { label: string; href: string }[] = [];
    if (settings.showProjects && projects.length)
      items.push({ label: "Work", href: "#work" });
    items.push({ label: "About", href: "#about" });
    if (skills.length) items.push({ label: "Expertise", href: "#expertise" });
    if (settings.showExperience && experiences.length)
      items.push({ label: "Experience", href: "#experience" });
    if (settings.showReviews && testimonials.length)
      items.push({ label: "Reviews", href: "#reviews" });
    items.push({ label: "Contact", href: "#contact" });
    return items;
  }, [
    settings,
    projects.length,
    skills.length,
    experiences.length,
    testimonials.length,
  ]);

  const style = {
    "--accent": settings.accentLight || "#1446F0",
    "--navy": settings.accentDark || "#06102A",
  } as CSSProperties;

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <div style={style} className="relative bg-white text-[var(--ink)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-[var(--navy)] focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>

        <Hero
          settings={settings}
          navItems={navItems}
          menuOpen={menuOpen}
          onMenu={() => setMenuOpen(true)}
        />

        <DockedHeader
          settings={settings}
          navItems={navItems}
          menuOpen={menuOpen}
          onMenu={() => setMenuOpen(true)}
        />

        <MenuOverlay
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          items={navItems}
          settings={settings}
        />

        <main id="main-content">
          {settings.showMarquee && settings.marqueeWords.length > 0 && (
            <Marquee words={settings.marqueeWords} />
          )}

          <Intro settings={settings} />

          <About
            settings={settings}
            metrics={settings.showMetrics ? metrics : []}
          />

          {settings.showProjects && projects.length > 0 && (
            <Work heading={settings.projectsHeading} projects={projects} />
          )}

          {skills.length > 0 && <Expertise skills={skills} />}

          {settings.showExperience && experiences.length > 0 && (
            <Experience
              heading={settings.experienceHeading}
              experiences={experiences}
            />
          )}

          {settings.showReviews && testimonials.length > 0 && (
            <Reviews
              heading={settings.reviewsHeading}
              testimonials={testimonials}
            />
          )}

          <Contact settings={settings} />
        </main>
      </div>
    </MotionConfig>
  );
}

/* ================================================================== */
/* Shared controls                                                     */
/* ================================================================== */

function PillButton({
  children,
  onClick,
  href,
  variant = "white",
  type = "button",
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "white" | "accent" | "navy";
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const palette = {
    white: "bg-white text-[var(--accent)] shadow-[0_12px_28px_-12px_rgba(6,16,42,0.4)]",
    accent:
      "bg-[var(--accent)] text-white shadow-[0_14px_30px_-12px_rgba(20,70,240,0.5)] hover:bg-[var(--accent-deep)]",
    navy: "bg-[var(--navy)] text-white",
  }[variant];

  const inner = (
    <>
      <span className="relative z-10 overflow-hidden">
        <span className="block transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden
          className="absolute inset-0 block translate-y-full transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0"
        >
          {children}
        </span>
      </span>
      <span className="relative z-10 grid size-8 place-items-center rounded-full bg-current/12">
        <ArrowIcon className="size-4 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:rotate-45" />
      </span>
    </>
  );

  const cls = `group relative inline-flex min-h-12 items-center gap-3 rounded-full py-2 pl-6 pr-2 text-[0.95rem] font-semibold tracking-[-0.01em] transition-[background-color,box-shadow,transform] duration-300 ease-[cubic-bezier(.22,1,.36,1)] active:scale-[0.98] ${palette} disabled:opacity-60`;

  return (
    <Magnetic strength={0.22}>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" className={cls}>
          {inner}
        </a>
      ) : (
        <button type={type} onClick={onClick} className={cls} disabled={disabled}>
          {inner}
        </button>
      )}
    </Magnetic>
  );
}

/* ================================================================== */
/* Hero                                                                */
/* ================================================================== */

function WordmarkLetter({
  char,
  factor,
  progress,
  delay,
  spread,
}: {
  char: string;
  factor: number;
  progress: MotionValue<number>;
  delay: number;
  spread: number;
}) {
  const x = useTransform(progress, [0, 1], ["0%", `${factor * spread}%`]);
  return (
    <motion.span style={{ x }} className="inline-block">
      <motion.span
        className="inline-block will-change-transform"
        initial={{ y: "105%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1.15, ease: EASE_IN_OUT, delay }}
      >
        {char}
      </motion.span>
    </motion.span>
  );
}

function Wordmark({
  text,
  progress,
  spread = 0,
  delay = 0.18,
  className = "",
}: {
  text: string;
  progress: MotionValue<number>;
  spread?: number;
  delay?: number;
  className?: string;
}) {
  const { containerRef, textRef, ready } = useFitText<
    HTMLSpanElement,
    HTMLDivElement
  >([text]);
  const letters = text.split("");
  const mid = (letters.length - 1) / 2 || 1;
  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden ${className}`}
      aria-hidden
    >
      <span
        ref={textRef}
        className="wordmark inline-block whitespace-nowrap text-[30vw]"
        style={{ visibility: ready ? "visible" : "hidden" }}
      >
        {letters.map((char, i) => (
          <WordmarkLetter
            key={`${char}-${i}`}
            char={char}
            factor={(i - (letters.length - 1) / 2) / mid}
            progress={progress}
            delay={delay + i * 0.08}
            spread={spread}
          />
        ))}
      </span>
    </div>
  );
}

function Hero({
  settings,
  navItems,
  menuOpen,
  onMenu,
}: {
  settings: Settings;
  navItems: { label: string; href: string }[];
  menuOpen: boolean;
  onMenu: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const metaY = useTransform(scrollYProgress, [0, 1], ["0%", "-32%"]);
  const metaOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const wordmark = toWordmark(settings.displayName);
  const cleanLocation =
    settings.location.replace(/ blockchain$/i, "") || "Solana";

  return (
    <section
      ref={ref}
      id="top"
      data-hero-section
      className="relative flex flex-col overflow-hidden bg-[var(--accent)] text-white"
    >
      {/* Subtle architectural radial illumination behind portrait */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(52%_56%_at_50%_68%,rgba(255,255,255,0.18)_0%,rgba(20,70,240,0)_72%)]"
      />

      {/* Top Navigation */}
      <motion.header
        initial={reduce ? false : { opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: EASE_OUT, delay: 0.08 }}
        className={`relative z-20 flex items-center justify-between py-4 md:py-6 ${GUTTER}`}
      >
        <button
          type="button"
          onClick={() => scrollToTarget(0)}
          aria-label={`${settings.signatureText} home`}
          className="inline-flex min-h-11 items-center rounded-xl focus-visible:outline-white"
        >
          <BrandWordmark label={settings.signatureText} inverted />
        </button>

        {/* Inline quick links on wide screens */}
        <nav
          aria-label="Hero quick navigation"
          className="hidden items-center gap-1 rounded-full bg-white/10 px-2 py-1 ring-1 ring-white/18 backdrop-blur-md lg:flex"
        >
          {navItems.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => scrollToTarget(item.href)}
              className="rounded-full px-3.5 py-1.5 text-[0.875rem] font-medium text-white/85 transition-colors duration-200 hover:bg-white/16 hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <MenuTriggerButton
          onClick={onMenu}
          tone="light"
          expanded={menuOpen}
        />
      </motion.header>

      {/* Swiss Architectural Info Strip */}
      <motion.div
        style={reduce ? undefined : { y: metaY, opacity: metaOpacity }}
        className={`relative z-20 mt-1 md:mt-2 ${GUTTER}`}
      >
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/22 pt-4 md:grid-cols-12 md:items-start md:pt-5">
          {[
            {
              k: "Role",
              v: settings.roleTitle,
              cls: "col-span-2 md:col-span-4",
            },
            {
              k: "Ecosystem",
              v: `Based on ${cleanLocation}`,
              cls: "col-span-1 md:col-span-2 md:col-start-5",
            },
            {
              k: "Track record",
              v: `Since ${settings.sinceYear}`,
              cls: "col-span-1 md:col-span-2",
            },
          ].map((item, i) => (
            <motion.div
              key={item.k}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.75,
                ease: EASE_OUT,
                delay: 0.32 + i * 0.07,
              }}
              className={item.cls}
            >
              <p className="text-[0.8125rem] font-medium text-white/75">
                {item.k}
              </p>
              <p className="mt-1 text-[0.98rem] font-semibold leading-snug tracking-[-0.01em] text-white md:text-[1.02rem]">
                {item.v}
              </p>
            </motion.div>
          ))}

          {settings.availabilityText && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: EASE_OUT, delay: 0.54 }}
              className="col-span-2 md:col-span-4 md:justify-self-end"
            >
              <p className="text-[0.8125rem] font-medium text-white/75 md:text-right">
                Availability
              </p>
              <div className="mt-1.5 flex md:justify-end">
                <span className="inline-flex items-center gap-2.5 rounded-full bg-white/14 py-1.5 pl-3 pr-4 text-[0.875rem] font-semibold text-white ring-1 ring-white/24 backdrop-blur-sm">
                  <span className="dot-ping relative size-2 shrink-0 rounded-full bg-[#5BE49B] text-[#5BE49B]" />
                  <span>{settings.availabilityText}</span>
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Monumental Wordmark + Overlapping Sculptural Portrait Stage */}
      <div
        className={`relative z-10 mt-5 pb-3 pt-[clamp(6.75rem,27vw,9.5rem)] md:mt-4 md:pb-5 md:pt-[clamp(8.5rem,13.5vw,12rem)] ${GUTTER}`}
      >
        <Wordmark
          text={wordmark}
          progress={scrollYProgress}
          spread={reduce ? 0 : 12}
        />

        <motion.div
          style={reduce ? undefined : { y: portraitY, scale: portraitScale }}
          className="pointer-events-none absolute bottom-[7%] left-1/2 z-10 w-[clamp(8.75rem,36vw,11.25rem)] -translate-x-1/2 md:bottom-[8%] md:w-[clamp(14rem,22vw,20.5rem)]"
        >
          <motion.div
            initial={reduce ? false : { y: "28%", opacity: 0, scale: 0.9 }}
            animate={{ y: "0%", opacity: 1, scale: 1 }}
            transition={{ duration: 1.15, ease: EASE_OUT, delay: 0.38 }}
            className="relative aspect-[0.76] w-full overflow-hidden rounded-[999px] bg-[var(--navy)] shadow-[0_36px_80px_-24px_rgba(6,16,42,0.72)] ring-[6px] ring-[var(--accent)]"
          >
            <motion.img
              src={settings.portraitUrl}
              alt={`Portrait of ${settings.displayName}`}
              initial={reduce ? false : { scale: 1.24 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.5, ease: EASE_OUT, delay: 0.38 }}
              className="absolute inset-0 size-full object-cover"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[999px] ring-1 ring-inset ring-white/18"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ================================================================== */
/* Intro statement (white)                                             */
/* ================================================================== */

function Intro({ settings }: { settings: Settings }) {
  return (
    <section
      className={`bg-white py-[clamp(4.5rem,9vw,7.5rem)] ${GUTTER}`}
      aria-label="Introduction"
    >
      <div className="grid items-end gap-10 md:grid-cols-12 md:gap-8">
        <h1 className="display-tight text-[clamp(2.65rem,5.8vw,5.5rem)] md:col-span-7">
          <span className="sr-only">
            {settings.displayName}, {settings.roleTitle}.{" "}
          </span>
          <RevealWords text={settings.heroLine1} className="block" />
          <RevealWords
            text={settings.heroLine2}
            className="block text-[var(--accent)]"
            delay={0.1}
          />
        </h1>
        <FadeUp className="md:col-span-5 lg:col-span-4 lg:col-start-9" delay={0.16}>
          <p className="max-w-[42ch] text-[1.0625rem] leading-relaxed text-[var(--ink-soft)]">
            {settings.heroIntro}
          </p>
          <div className="mt-7">
            <PillButton
              variant="accent"
              onClick={() => scrollToTarget("#contact")}
            >
              {settings.heroCtaLabel}
            </PillButton>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

/* ================================================================== */
/* Docked Frosted Header (after hero) + Full-screen Menu Drawer        */
/* ================================================================== */

function DockedHeader({
  settings,
  navItems,
  menuOpen,
  onMenu,
}: {
  settings: Settings;
  navItems: { label: string; href: string }[];
  menuOpen: boolean;
  onMenu: () => void;
}) {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollY, "change", (v) => {
    if (typeof window === "undefined") return;
    const heroEl = document.querySelector("[data-hero-section]");
    const threshold = heroEl
      ? heroEl.getBoundingClientRect().height - 72
      : window.innerHeight * 0.72;
    setVisible(v > Math.max(260, threshold));
  });

  const showBar = visible && !menuOpen;

  return (
    <AnimatePresence>
      {showBar && (
        <motion.header
          initial={{ y: -76, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -76, opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className={`fixed inset-x-0 top-0 z-40 flex h-[4.25rem] items-center justify-between border-b border-[var(--line)] bg-white/90 shadow-[0_10px_30px_-20px_rgba(6,16,42,0.22)] backdrop-blur-xl ${GUTTER}`}
        >
          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            aria-label={`${settings.signatureText} back to top`}
            className="inline-flex min-h-11 items-center rounded-xl"
          >
            <BrandWordmark label={settings.signatureText} />
          </button>

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-1 lg:flex"
          >
            {navItems.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => scrollToTarget(item.href)}
                className="rounded-full px-3.5 py-2 text-[0.9rem] font-medium text-[var(--ink-soft)] transition-colors duration-200 hover:bg-[var(--paper)] hover:text-[var(--accent)]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <MenuTriggerButton
            onClick={onMenu}
            tone="dark"
            expanded={menuOpen}
          />
        </motion.header>
      )}
    </AnimatePresence>
  );
}

function MenuOverlay({
  open,
  onClose,
  items,
  settings,
}: {
  open: boolean;
  onClose: () => void;
  items: { label: string; href: string }[];
  settings: Settings;
}) {
  useEffect(() => {
    setScrollLocked(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const go = (href: string) => {
    onClose();
    setTimeout(() => scrollToTarget(href), 420);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="site-menu-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation menu"
          initial={{ clipPath: "circle(0% at calc(100% - 3.5rem) 2.4rem)" }}
          animate={{ clipPath: "circle(150% at calc(100% - 3.5rem) 2.4rem)" }}
          exit={{ clipPath: "circle(0% at calc(100% - 3.5rem) 2.4rem)" }}
          transition={{ duration: 0.75, ease: EASE_IN_OUT }}
          className="fixed inset-0 z-[60] flex flex-col bg-[var(--navy)] text-white"
        >
          <div className={`flex items-center justify-between py-4 md:py-6 ${GUTTER}`}>
            <BrandWordmark label={settings.signatureText} inverted />

            <button
              type="button"
              onClick={onClose}
              autoFocus
              aria-label="Close navigation menu"
              className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-white/12 pl-4 pr-1.5 text-[0.9375rem] font-semibold text-white ring-1 ring-white/22 transition-[background-color,color] duration-300 hover:bg-white hover:text-[var(--navy)]"
            >
              <span>Close</span>
              <span className="relative grid size-8 place-items-center rounded-full bg-white text-[var(--navy)] transition-[transform,background-color,color] duration-300 group-hover:rotate-90 group-hover:bg-[var(--accent)] group-hover:text-white">
                <span className="absolute h-[1.75px] w-3.5 rotate-45 rounded-full bg-current" />
                <span className="absolute h-[1.75px] w-3.5 -rotate-45 rounded-full bg-current" />
              </span>
            </button>
          </div>

          <nav
            aria-label="Full screen navigation"
            className={`flex flex-1 flex-col justify-center ${GUTTER}`}
          >
            <ul>
              {items.map((item, i) => (
                <li
                  key={item.href}
                  className="overflow-hidden border-b border-white/12"
                >
                  <motion.button
                    type="button"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "100%" }}
                    transition={{
                      duration: 0.68,
                      ease: EASE_OUT,
                      delay: 0.18 + i * 0.05,
                    }}
                    onClick={() => go(item.href)}
                    className="group flex w-full items-baseline justify-between gap-5 py-2.5 text-left md:py-3"
                  >
                    <span className="display-tight text-[clamp(2.25rem,5.5vw,4.75rem)] transition-[transform,color] duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-3 group-hover:text-[#7FA0FF]">
                      {item.label}
                    </span>
                    <ArrowIcon className="size-6 shrink-0 text-white/45 transition-[transform,color] duration-300 group-hover:rotate-45 group-hover:text-white" />
                  </motion.button>
                </li>
              ))}
            </ul>
          </nav>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.45 }}
            className={`flex flex-wrap items-center justify-between gap-4 py-5 text-[0.95rem] text-white/75 ${GUTTER}`}
          >
            <span>{settings.handle}</span>
            <div className="flex gap-6">
              {settings.xUrl && (
                <a
                  className="link-sweep py-2 hover:text-white"
                  href={settings.xUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  X (Twitter)
                </a>
              )}
              {settings.telegramUrl && (
                <a
                  className="link-sweep py-2 hover:text-white"
                  href={settings.telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Telegram
                </a>
              )}
              {settings.discordUrl && (
                <a
                  className="link-sweep py-2 hover:text-white"
                  href={settings.discordUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Discord
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ================================================================== */
/* Marquee                                                             */
/* ================================================================== */

function Marquee({ words }: { words: string[] }) {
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
      aria-label="Focus areas"
      className="overflow-hidden bg-[var(--navy)] py-5 text-white md:py-6"
    >
      <div className="marquee-track flex w-max">
        <Row />
        <Row />
      </div>
    </section>
  );
}

/* ================================================================== */
/* About + metrics                                                     */
/* ================================================================== */

function About({
  settings,
  metrics,
}: {
  settings: Settings;
  metrics: PortfolioData["metrics"];
}) {
  return (
    <section
      id="about"
      className={`border-t border-[var(--line)] bg-white py-[clamp(5rem,11vw,9rem)] ${GUTTER}`}
    >
      <div className="grid gap-8 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-3">
          <FadeUp y={16}>
            <h2 className="font-display text-[clamp(1.65rem,2.4vw,2.25rem)] font-extrabold tracking-[-0.035em] text-[var(--ink)]">
              {settings.aboutHeading}
            </h2>
          </FadeUp>
        </div>

        <div className="md:col-span-9">
          <ScrollHighlight
            text={settings.aboutPullQuote}
            className="font-display text-[clamp(1.85rem,3.6vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.035em] text-[var(--ink)]"
          />

          <div className="mt-12 grid gap-10 md:grid-cols-9">
            <FadeUp className="md:col-span-5">
              <p className="max-w-[62ch] text-[1.0625rem] leading-relaxed text-[var(--ink-soft)]">
                {settings.aboutBio}
              </p>
            </FadeUp>

            <FadeUp className="md:col-span-3 md:col-start-7" delay={0.1}>
              <div className="flex flex-col gap-2.5 text-[0.95rem]">
                <span className="label text-[var(--ink-mute)]">
                  Direct channels
                </span>
                {settings.xUrl && (
                  <a
                    href={settings.xUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="link-sweep inline-flex min-h-10 w-fit items-center font-semibold text-[var(--ink)]"
                  >
                    {settings.handle} on X
                  </a>
                )}
                {settings.contactEmail && (
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="link-sweep inline-flex min-h-10 w-fit items-center font-semibold text-[var(--ink)]"
                  >
                    {settings.contactEmail}
                  </a>
                )}
              </div>
            </FadeUp>
          </div>
        </div>
      </div>

      {metrics.length > 0 && (
        <div
          className={`mt-[clamp(4rem,8vw,6.5rem)] grid grid-cols-2 border-t border-[var(--line)] ${
            metrics.length === 3
              ? "md:grid-cols-3"
              : metrics.length === 2
                ? "md:grid-cols-2"
                : "md:grid-cols-4"
          }`}
        >
          {metrics.map((m, i) => {
            const cols = metrics.length === 3 ? 3 : metrics.length === 2 ? 2 : 4;
            const isLastOddMobile =
              metrics.length % 2 === 1 && i === metrics.length - 1;
            return (
              <FadeUp
                key={m.id}
                delay={i * 0.07}
                className={`border-b border-[var(--line)] py-7 pr-4 md:border-b-0 md:py-9 ${
                  isLastOddMobile ? "col-span-2 md:col-span-1" : ""
                } ${i % cols !== 0 ? "md:border-l md:pl-8" : ""} ${
                  i % 2 === 1 ? "border-l pl-4 md:pl-8" : ""
                }`}
              >
                <CountUp
                  value={m.value}
                  className="display-tight num block whitespace-nowrap text-[clamp(2.1rem,4vw,4rem)] text-[var(--accent)]"
                />
                <p className="mt-2.5 max-w-[24ch] text-[0.95rem] text-[var(--ink-soft)]">
                  {m.label}
                </p>
              </FadeUp>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ================================================================== */
/* Work list with cursor-follow preview                                */
/* ================================================================== */

function Work({
  heading,
  projects,
}: {
  heading: string;
  projects: ProjectItem[];
}) {
  const [active, setActive] = useState<number | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 190, damping: 24, mass: 0.45 });
  const y = useSpring(my, { stiffness: 190, damping: 24, mass: 0.45 });
  const reduce = useReducedMotion();

  return (
    <section
      id="work"
      className={`bg-white pb-[clamp(5rem,11vw,9rem)] ${GUTTER}`}
    >
      <div className="mb-10 flex items-end justify-between gap-6 md:mb-12">
        <RevealWords
          as="h2"
          text={heading}
          className="display-tight text-[clamp(2.5rem,5.5vw,5.25rem)]"
        />
        <span className="num label mb-2 shrink-0 text-[var(--ink-mute)]">
          ({pad(projects.length)})
        </span>
      </div>

      <ul
        className="border-t border-[var(--ink)]"
        onPointerMove={(e) => {
          mx.set(e.clientX);
          my.set(e.clientY);
        }}
        onPointerLeave={() => setActive(null)}
      >
        {projects.map((p, i) => {
          const Tag = p.url ? "a" : "div";
          return (
            <li key={p.id} className="border-b border-[var(--line)]">
              <Tag
                {...(p.url
                  ? { href: p.url, target: "_blank", rel: "noreferrer" }
                  : {})}
                onPointerEnter={(e: React.PointerEvent) =>
                  e.pointerType === "mouse" && setActive(i)
                }
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="group relative block overflow-hidden"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 origin-bottom scale-y-0 bg-[var(--accent)] transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-y-100 group-focus-visible:scale-y-100"
                />
                <div className="relative grid grid-cols-[2.25rem_1fr_auto] items-center gap-x-4 gap-y-4 px-2 py-6 transition-colors duration-300 group-hover:text-white group-focus-visible:text-white md:grid-cols-[4rem_1.5fr_1fr_1fr_3rem] md:px-4 md:py-7">
                  <span className="num label text-[var(--ink-mute)] transition-colors duration-300 group-hover:text-white/75">
                    {pad(i + 1)}
                  </span>
                  <span className="font-display text-[clamp(1.5rem,2.9vw,2.75rem)] font-bold leading-[1.04] tracking-[-0.035em] transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] md:group-hover:translate-x-3">
                    {p.name}
                  </span>
                  <span className="hidden text-[0.98rem] md:block">
                    {p.category}
                  </span>
                  <span className="hidden text-[0.98rem] md:block">
                    {p.role}
                  </span>
                  <span className="grid size-11 place-items-center justify-self-end rounded-full border border-current/25">
                    <ArrowIcon className="size-5 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:rotate-45" />
                  </span>
                  {/* Mobile meta + image */}
                  <span className="col-span-3 col-start-2 -mt-2 text-[0.9rem] text-[var(--ink-soft)] transition-colors duration-300 group-hover:text-white/80 md:hidden">
                    {p.category} · {p.role}
                  </span>
                  <span className="col-span-3 block overflow-hidden rounded-2xl md:hidden">
                    <img
                      src={p.imageUrl}
                      alt={`${p.name} preview`}
                      className="aspect-[16/10] w-full object-cover"
                      loading="lazy"
                    />
                  </span>
                </div>
              </Tag>
            </li>
          );
        })}
      </ul>

      {/* Cursor-follow preview (desktop pointer only) */}
      {!reduce && (
        <motion.div
          aria-hidden
          style={{ x, y }}
          className="pointer-events-none fixed left-0 top-0 z-30 hidden [@media(hover:hover)_and_(pointer:fine)]:md:block"
        >
          <motion.div
            animate={{
              scale: active === null ? 0 : 1,
              opacity: active === null ? 0 : 1,
            }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="relative -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1.25rem] shadow-[0_30px_60px_-20px_rgba(6,16,42,0.55)]"
            style={{ width: "clamp(16rem, 23vw, 22rem)", aspectRatio: "4 / 3" }}
          >
            {projects.map((p, i) => (
              <motion.img
                key={p.id}
                src={p.imageUrl}
                alt=""
                initial={false}
                animate={{
                  opacity: active === i ? 1 : 0,
                  scale: active === i ? 1 : 1.1,
                }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
                className="absolute inset-0 size-full object-cover"
              />
            ))}
          </motion.div>
        </motion.div>
      )}
    </section>
  );
}

/* ================================================================== */
/* Expertise (cobalt)                                                  */
/* ================================================================== */

function Expertise({ skills }: { skills: PortfolioData["skills"] }) {
  return (
    <section
      id="expertise"
      className={`relative overflow-hidden bg-[var(--accent)] py-[clamp(5rem,11vw,9rem)] text-white ${GUTTER}`}
    >
      <div className="mb-12 md:mb-14">
        <RevealWords
          as="h2"
          text="What I bring to every server"
          className="display-tight max-w-[15ch] text-[clamp(2.5rem,5.5vw,5.25rem)]"
        />
      </div>
      <ul className="border-t border-white/28">
        {skills.map((s, i) => (
          <li key={s.id} className="border-b border-white/20">
            <FadeUp
              className="grid items-start gap-4 py-8 md:grid-cols-12 md:gap-6 md:py-10"
              delay={i * 0.05}
            >
              <span className="num label text-white/75 md:col-span-1 md:pt-2">
                {pad(i + 1)}
              </span>
              <h3 className="font-display text-[clamp(1.65rem,3vw,2.75rem)] font-bold leading-[1.05] tracking-[-0.035em] md:col-span-5">
                {s.title}
              </h3>
              <div className="md:col-span-4 md:pt-1.5">
                <p className="max-w-[54ch] text-[1.02rem] leading-relaxed text-white/85">
                  {s.description}
                </p>
                <div className="mt-5 h-px w-full bg-white/22">
                  <motion.div
                    className="h-px origin-left bg-white"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: s.percentage / 100 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.4, ease: EASE_OUT, delay: 0.15 }}
                  />
                </div>
              </div>
              <CountUp
                value={`${s.percentage}%`}
                className="display-tight num text-[clamp(2.25rem,3.6vw,3.5rem)] md:col-span-2 md:justify-self-end"
              />
            </FadeUp>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ================================================================== */
/* Experience                                                          */
/* ================================================================== */

function Experience({
  heading,
  experiences,
}: {
  heading: string;
  experiences: PortfolioData["experiences"];
}) {
  return (
    <section
      id="experience"
      className={`bg-white py-[clamp(5rem,11vw,9rem)] ${GUTTER}`}
    >
      <div className="mb-12 md:mb-14">
        <RevealWords
          as="h2"
          text={heading}
          className="display-tight text-[clamp(2.5rem,5.5vw,5.25rem)]"
        />
      </div>
      <ul className="border-t border-[var(--ink)]">
        {experiences.map((e, i) => (
          <li key={e.id} className="group border-b border-[var(--line)]">
            <FadeUp
              className="grid gap-4 py-8 md:grid-cols-12 md:gap-6 md:py-11"
              delay={i * 0.05}
            >
              <p className="num text-[0.98rem] font-medium text-[var(--ink-soft)] md:col-span-3 md:pt-1.5">
                {e.period}
              </p>
              <div className="md:col-span-5">
                <h3 className="font-display text-[clamp(1.5rem,2.5vw,2.35rem)] font-bold leading-[1.08] tracking-[-0.03em] transition-colors duration-300 group-hover:text-[var(--accent)]">
                  {e.role}
                </h3>
                {e.companyUrl ? (
                  <a
                    href={e.companyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="link-sweep mt-2 inline-block text-[1rem] font-semibold text-[var(--accent)]"
                  >
                    {e.company}
                  </a>
                ) : (
                  <p className="mt-2 text-[1rem] font-semibold text-[var(--accent)]">
                    {e.company}
                  </p>
                )}
              </div>
              <p className="max-w-[56ch] text-[1.02rem] leading-relaxed text-[var(--ink-soft)] md:col-span-4 md:pt-1.5">
                {e.description}
              </p>
            </FadeUp>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ================================================================== */
/* Reviews                                                             */
/* ================================================================== */

const REVIEW_MS = 8000;

function Reviews({
  heading,
  testimonials,
}: {
  heading: string;
  testimonials: PortfolioData["testimonials"];
}) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = testimonials.length;
  const t = testimonials[current];

  useEffect(() => {
    if (count < 2 || paused) return;
    const id = setTimeout(() => setCurrent((c) => (c + 1) % count), REVIEW_MS);
    return () => clearTimeout(id);
  }, [current, count, paused]);

  const go = (dir: number) => setCurrent((c) => (c + dir + count) % count);

  return (
    <section
      id="reviews"
      className={`bg-[var(--paper)] py-[clamp(5rem,11vw,9rem)] ${GUTTER}`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-14">
        <RevealWords
          as="h2"
          text={heading}
          className="display-tight text-[clamp(2.5rem,5.5vw,5.25rem)]"
        />
        {count > 1 && (
          <div className="flex items-center gap-3">
            <span className="num label mr-1 text-[var(--ink-soft)]">
              {pad(current + 1)} / {pad(count)}
            </span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume review rotation" : "Pause review rotation"}
              aria-pressed={paused}
              className="inline-flex h-11 items-center rounded-full border border-[var(--ink)]/20 px-4 text-[0.875rem] font-semibold text-[var(--ink)] transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {paused ? "Play" : "Pause"}
            </button>
            {[-1, 1].map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => go(dir)}
                aria-label={dir < 0 ? "Previous review" : "Next review"}
                className="grid size-11 place-items-center rounded-full border border-[var(--ink)]/20 transition-colors duration-200 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
              >
                <ArrowIcon
                  className={`size-5 ${dir < 0 ? "-rotate-[135deg]" : "rotate-45"}`}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-8 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-1">
          <span
            aria-hidden
            className="font-display block text-[4.5rem] font-black leading-[0.65] text-[var(--accent)]"
          >
            “
          </span>
        </div>
        <div className="min-h-[16rem] md:col-span-10" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.figure
              key={t.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
            >
              <blockquote className="font-display max-w-[34ch] text-[clamp(1.5rem,2.8vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--ink)]">
                {t.quote}
              </blockquote>
              <figcaption className="mt-9 flex items-center gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-[0.95rem] font-bold text-white">
                  {initials(t.authorName)}
                </span>
                <span>
                  {t.authorUrl ? (
                    <a
                      href={t.authorUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="link-sweep block font-semibold text-[var(--ink)]"
                    >
                      {t.authorName}
                    </a>
                  ) : (
                    <span className="block font-semibold text-[var(--ink)]">
                      {t.authorName}
                    </span>
                  )}
                  <span className="text-[0.95rem] text-[var(--ink-soft)]">
                    {t.authorRole}
                  </span>
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>

          {count > 1 && (
            <div className="mt-10 flex gap-2">
              {testimonials.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={`Show review ${i + 1}`}
                  className="group flex flex-1 items-center py-3"
                >
                  <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-[var(--ink)]/12">
                    {i === current && (
                      <motion.span
                        key={`${current}-${paused}`}
                        className="absolute inset-0 origin-left bg-[var(--accent)]"
                        initial={{ scaleX: paused ? 1 : 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: paused ? 0 : REVIEW_MS / 1000,
                          ease: "linear",
                        }}
                      />
                    )}
                    {i < current && (
                      <span className="absolute inset-0 bg-[var(--accent)]/45" />
                    )}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ================================================================== */
/* Contact + footer                                                    */
/* ================================================================== */

function Contact({ settings }: { settings: Settings }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const year = new Date().getFullYear();

  const socials = [
    settings.xUrl && { label: "X (Twitter)", href: settings.xUrl, Icon: XIcon },
    settings.telegramUrl && {
      label: "Telegram",
      href: settings.telegramUrl,
      Icon: TelegramIcon,
    },
    settings.discordUrl && {
      label: "Discord",
      href: settings.discordUrl,
      Icon: DiscordIcon,
    },
  ].filter(Boolean) as { label: string; href: string; Icon: typeof XIcon }[];

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(settings.contactEmail);
      toast.success("Email copied to clipboard");
    } catch {
      window.location.href = `mailto:${settings.contactEmail}`;
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const body = {
      name: String(fd.get("name") || ""),
      contact: String(fd.get("contact") || ""),
      projectName: String(fd.get("projectName") || ""),
      message: String(fd.get("message") || ""),
    };
    setSending(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(json?.error || "Please check all fields and try again.");
        return;
      }
      form.reset();
      setSent(true);
      toast.success("Brief sent. Ayo will follow up shortly.");
    } catch {
      toast.error("Network error sending brief. Try Telegram or X directly.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[var(--accent)] text-white"
    >
      <div className={`pt-[clamp(5rem,11vw,9rem)] ${GUTTER}`}>
        <RevealWords
          as="h2"
          text={settings.contactHeading}
          className="display-tight block text-[clamp(2.75rem,6vw,5.75rem)]"
        />

        <div className="mt-12 grid gap-14 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <FadeUp>
              <p className="max-w-[36ch] text-[1.125rem] leading-relaxed text-white/90">
                {settings.contactPrompt}
              </p>
            </FadeUp>
            {settings.contactEmail && (
              <FadeUp delay={0.08} className="mt-9">
                <span className="label text-white/75">Direct email</span>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="link-sweep font-display mt-1.5 block min-h-11 text-left text-[clamp(1.3rem,2.2vw,2rem)] font-bold tracking-[-0.03em]"
                >
                  {settings.contactEmail}
                </button>
              </FadeUp>
            )}
            {socials.length > 0 && (
              <FadeUp delay={0.14} className="mt-9">
                <ul className="border-t border-white/25">
                  {socials.map(({ label, href, Icon }) => (
                    <li key={label} className="border-b border-white/25">
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex min-h-13 items-center justify-between py-3.5 text-[1.02rem] font-semibold"
                      >
                        <span className="flex items-center gap-3 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-2">
                          <Icon className="size-[1.1rem]" />
                          {label}
                        </span>
                        <ArrowIcon className="size-5 transition-transform duration-300 group-hover:rotate-45" />
                      </a>
                    </li>
                  ))}
                </ul>
              </FadeUp>
            )}
          </div>

          {settings.showContactForm && (
            <FadeUp className="md:col-span-6 md:col-start-7" delay={0.1}>
              {sent ? (
                <div className="flex min-h-[22rem] flex-col items-start justify-center gap-5 rounded-[1.5rem] bg-white/12 p-8 ring-1 ring-white/24">
                  <span className="font-display text-[2.25rem] font-bold leading-none tracking-[-0.03em]">
                    Brief received
                  </span>
                  <p className="max-w-[36ch] text-white/85">
                    Thanks for reaching out. Ayo will get back to you shortly on
                    the contact you shared.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="link-sweep min-h-11 font-semibold"
                  >
                    Send another brief
                  </button>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="grid gap-4">
                  <div className="grid gap-4 md:grid-cols-2 md:gap-8">
                    <label className="block">
                      <span className="text-[0.8125rem] font-medium text-white/80">
                        Your name
                      </span>
                      <input
                        name="name"
                        required
                        minLength={2}
                        maxLength={100}
                        autoComplete="name"
                        placeholder="Alex Rivera"
                        className="field"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[0.8125rem] font-medium text-white/80">
                        Email, X, or Telegram
                      </span>
                      <input
                        name="contact"
                        required
                        minLength={3}
                        maxLength={160}
                        placeholder="@handle or you@team.xyz"
                        className="field"
                      />
                    </label>
                  </div>
                  <label className="block">
                    <span className="text-[0.8125rem] font-medium text-white/80">
                      Project or community
                    </span>
                    <input
                      name="projectName"
                      maxLength={120}
                      placeholder="Protocol / community name"
                      className="field"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[0.8125rem] font-medium text-white/80">
                      Project brief
                    </span>
                    <textarea
                      name="message"
                      required
                      minLength={10}
                      maxLength={2000}
                      rows={4}
                      placeholder="Share your community size, platforms, and moderation goals"
                      className="field resize-none"
                    />
                  </label>
                  <div className="mt-4">
                    <PillButton type="submit" disabled={sending}>
                      {sending ? "Sending brief…" : "Send brief"}
                    </PillButton>
                  </div>
                </form>
              )}
            </FadeUp>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer ref={footerRef} className="mt-[clamp(5rem,10vw,8.5rem)]">
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-t border-white/25 py-5 text-[0.92rem] text-white/80 ${GUTTER}`}
        >
          <div className="flex items-center gap-4">
            <BrandWordmark label={settings.signatureText} inverted />
            <span className="hidden sm:inline text-white/70">
              © {year} All rights reserved
            </span>
          </div>
          <span className="hidden lg:inline">{settings.roleTitle}</span>
          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            className="group inline-flex min-h-11 items-center gap-2 font-semibold text-white"
          >
            Back to top
            <ArrowIcon className="size-4 -rotate-45 transition-transform duration-300 group-hover:-translate-y-1" />
          </button>
        </div>
        <div className={`pb-3 ${GUTTER}`}>
          <FooterWordmark
            text={toWordmark(settings.displayName)}
            progress={scrollYProgress}
          />
        </div>
      </footer>
    </section>
  );
}

function FooterWordmark({
  text,
  progress,
}: {
  text: string;
  progress: MotionValue<number>;
}) {
  const y = useTransform(progress, [0, 1], ["30%", "0%"]);
  const reduce = useReducedMotion();
  const { containerRef, textRef, ready } = useFitText<
    HTMLSpanElement,
    HTMLDivElement
  >([text]);
  return (
    <div ref={containerRef} className="overflow-hidden" aria-hidden>
      <motion.span
        ref={textRef}
        style={{
          y: reduce ? 0 : y,
          visibility: ready ? "visible" : "hidden",
        }}
        className="wordmark inline-block whitespace-nowrap text-[30vw]"
      >
        {text}
      </motion.span>
    </div>
  );
}
