"use client";

import {
  useCallback,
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
import { isVideoMediaUrl } from "@/lib/image-upload";
import { BrandWordmark, MenuTriggerButton } from "@/components/SignatureLogo";
import { IntroPreloader } from "@/components/IntroPreloader";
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
  const [introDone, setIntroDone] = useState(false);

  const handleIntroFinish = useCallback(() => {
    setIntroDone(true);
  }, []);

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
      <IntroPreloader onFinish={handleIntroFinish} />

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
          introDone={introDone}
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
/* Split-Ticket Ink-Wipe CTA Button (D.A.D-inspired in Blue & White)   */
/* ================================================================== */

function TicketButton({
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
    white: {
      base: "bg-white text-[var(--ink)] shadow-[0_14px_34px_-12px_rgba(6,16,42,0.45)] hover:text-white",
      wipe: "bg-[var(--navy)]",
      divider: "border-[var(--ink)]/20 group-hover:border-white/25",
    },
    accent: {
      base: "bg-[var(--accent)] text-white shadow-[0_14px_32px_-12px_rgba(20,70,240,0.48)]",
      wipe: "bg-[var(--navy)]",
      divider: "border-white/25",
    },
    navy: {
      base: "bg-[var(--navy)] text-white",
      wipe: "bg-[var(--accent)]",
      divider: "border-white/25",
    },
  }[variant];

  const inner = (
    <>
      <span aria-hidden className={`ink-wipe-layer ${palette.wipe}`} />
      <span className="relative z-10 px-6 py-3.5">{children}</span>
      <span
        className={`relative z-10 grid size-12 shrink-0 place-items-center border-l border-dashed transition-colors duration-300 ${palette.divider}`}
      >
        <ArrowIcon className="size-4 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </>
  );

  const cls = `group relative inline-flex min-h-12 items-center overflow-hidden rounded-full text-[0.9375rem] font-semibold tracking-[-0.01em] transition-[color,box-shadow,transform] duration-300 ease-[cubic-bezier(.22,1,.36,1)] active:scale-[0.98] ${palette.base} disabled:opacity-60`;

  return (
    <Magnetic strength={0.2}>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" className={cls}>
          {inner}
        </a>
      ) : (
        <button
          type={type}
          onClick={onClick}
          className={cls}
          disabled={disabled}
        >
          {inner}
        </button>
      )}
    </Magnetic>
  );
}

/* ================================================================== */
/* Hero Portrait Video / Image with Head-Down -> Gradual Head-Raise    */
/* ================================================================== */

function HeroPortraitMedia({
  src,
  alt,
  introDone,
}: {
  src: string;
  alt: string;
  introDone: boolean;
}) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPlayed, setHasPlayed] = useState(false);

  const isVideo = isVideoMediaUrl(src);
  const isDefaultReveal =
    src === "/videos/ayo-hero-reveal.mp4" ||
    src === "/videos/ayo-hero-reveal.webm";

  useEffect(() => {
    if (!isVideo || !introDone || reduce) return;
    const vid = videoRef.current;
    if (!vid) return;

    const startPlayback = () => {
      vid.currentTime = 0;
      const promise = vid.play();
      if (promise) {
        promise
          .then(() => setHasPlayed(true))
          .catch(() => {
            // Autoplay fallback: if blocked, keep poster/last frame clean
          });
      }
    };

    if (vid.readyState >= 2) {
      startPlayback();
    } else {
      vid.addEventListener("canplay", startPlayback, { once: true });
      return () => vid.removeEventListener("canplay", startPlayback);
    }
  }, [isVideo, introDone, reduce, src]);

  const handleReplay = () => {
    const vid = videoRef.current;
    if (!vid || reduce) return;
    vid.currentTime = 0;
    vid.play().catch(() => {});
  };

  if (isVideo && !reduce) {
    return (
      <video
        ref={videoRef}
        muted
        playsInline
        preload="auto"
        poster={isDefaultReveal ? "/images/ayo-portrait-bowed.jpg" : undefined}
        onClick={handleReplay}
        title={hasPlayed ? "Click to replay head raise" : undefined}
        aria-label={alt}
        className="absolute inset-0 size-full cursor-pointer object-cover"
      >
        {isDefaultReveal ? (
          <>
            <source src="/videos/ayo-hero-reveal.webm" type="video/webm" />
            <source src="/videos/ayo-hero-reveal.mp4" type="video/mp4" />
          </>
        ) : (
          <source src={src} />
        )}
      </video>
    );
  }

  // Fallback for reduced motion or custom static image / GIF uploads
  const fallbackSrc =
    isVideo && isDefaultReveal ? "/images/ayo-portrait.jpg" : src;

  return (
    <motion.img
      src={fallbackSrc}
      alt={alt}
      initial={reduce ? false : { scale: 1.16 }}
      animate={{ scale: 1 }}
      transition={{ duration: 1.3, ease: EASE_OUT, delay: 0.15 }}
      className="absolute inset-0 size-full object-cover"
    />
  );
}

/* ================================================================== */
/* Hero (Multi-Plane Parallax + Glass Navbar + Monumental AYO Stage)   */
/* ================================================================== */

function WordmarkLetter({
  char,
  factor,
  progress,
  delay,
  spread,
  introDone,
}: {
  char: string;
  factor: number;
  progress: MotionValue<number>;
  delay: number;
  spread: number;
  introDone: boolean;
}) {
  const x = useTransform(progress, [0, 1], ["0%", `${factor * spread}%`]);
  return (
    <motion.span style={{ x }} className="inline-block">
      <motion.span
        className="inline-block will-change-transform"
        initial={{ y: "105%" }}
        animate={introDone ? { y: "0%" } : { y: "105%" }}
        transition={{ duration: 1.05, ease: EASE_IN_OUT, delay }}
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
  delay = 0.08,
  introDone = true,
  className = "",
}: {
  text: string;
  progress: MotionValue<number>;
  spread?: number;
  delay?: number;
  introDone?: boolean;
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
            delay={delay + i * 0.075}
            spread={spread}
            introDone={introDone}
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
  introDone,
  onMenu,
}: {
  settings: Settings;
  navItems: { label: string; href: string }[];
  menuOpen: boolean;
  introDone: boolean;
  onMenu: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // Scroll-linked transforms
  const portraitScrollY = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);

  // Multi-plane pointer parallax (D.A.D-inspired depth planes)
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spx = useSpring(px, { stiffness: 110, damping: 24, mass: 0.6 });
  const spy = useSpring(py, { stiffness: 110, damping: 24, mass: 0.6 });
  const planeBackX = useTransform(spx, [-1, 1], [-12, 12]);
  const planeBackY = useTransform(spy, [-1, 1], [-8, 8]);
  const planeMidX = useTransform(spx, [-1, 1], [-18, 18]);
  const planeMidY = useTransform(spy, [-1, 1], [-10, 10]);
  const planeFrontX = useTransform(spx, [-1, 1], [22, -22]);
  const planeFrontY = useTransform(spy, [-1, 1], [12, -12]);

  const wordmark = toWordmark(settings.displayName);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    px.set(nx);
    py.set(ny);
  }

  function handlePointerLeave() {
    px.set(0);
    py.set(0);
  }

  return (
    <section
      ref={ref}
      id="top"
      data-hero-section
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[min(100svh,58rem)] flex-col justify-between overflow-hidden bg-[var(--accent)] text-white"
    >
      {/* Plane 1: Atmospheric Studio Radial Halo & Subtle Drafting Crosshairs */}
      <motion.div
        aria-hidden
        style={reduce ? undefined : { x: planeBackX, y: planeBackY }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute inset-0 bg-[radial-gradient(52%_50%_at_50%_48%,rgba(255,255,255,0.22)_0%,rgba(20,70,240,0)_72%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#06102A]/28 to-transparent" />
      </motion.div>

      {/* Liquid Glassmorphism Top Navigation (Elevated on Mobile & Desktop) */}
      <motion.header
        initial={reduce ? false : { opacity: 0, y: -14 }}
        animate={introDone || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }}
        transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.04 }}
        className="relative z-20 px-3 pt-3 md:px-8 md:pt-5 lg:px-12"
      >
        <div className="glass-nav-hero mx-auto flex h-[3.85rem] items-center justify-between rounded-2xl px-4 md:h-[4.25rem] md:rounded-full md:px-6">
          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            aria-label={`${settings.signatureText} home`}
            className="inline-flex min-h-11 items-center rounded-lg focus-visible:outline-white"
          >
            <BrandWordmark label={settings.signatureText} inverted />
          </button>

          <nav
            aria-label="Hero quick navigation"
            className="hidden items-center gap-6 lg:flex"
          >
            {navItems.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => scrollToTarget(item.href)}
                className="link-sweep py-1.5 text-[0.9rem] font-medium text-white/90 transition-colors duration-200 hover:text-white"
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
        </div>
      </motion.header>

      {/* Centerpiece Stage: Quiet Role Line + Multi-Plane AYO + Head-Raise 3D Portrait Video */}
      <div className={`relative z-10 my-auto pt-5 md:pt-2 ${GUTTER}`}>
        <h1 className="sr-only">
          {settings.displayName} — {settings.roleTitle}
        </h1>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={introDone || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.14 }}
          className="mx-auto text-center text-[0.875rem] font-medium text-white/82 md:text-[0.9375rem]"
        >
          {settings.roleTitle}
          {settings.sinceYear ? ` · Since ${settings.sinceYear}` : ""}
        </motion.p>

        <div className="relative mx-auto mt-5 w-full max-w-[66rem] pb-2 pt-[clamp(4.75rem,20vw,6.25rem)] md:mt-4 md:pt-[clamp(4.5rem,7.5vw,6.5rem)]">
          {/* Plane 2: Monumental Edge-to-Edge Wordmark */}
          <motion.div
            style={reduce ? undefined : { x: planeMidX, y: planeMidY }}
          >
            <Wordmark
              text={wordmark}
              progress={scrollYProgress}
              spread={reduce ? 0 : 10}
              introDone={introDone || Boolean(reduce)}
            />
          </motion.div>

          {/* Plane 3: Foreground 3D Portrait Video (Head Bowed -> Raises Up Smoothly) */}
          <motion.div
            style={
              reduce
                ? undefined
                : {
                    y: portraitScrollY,
                    scale: portraitScale,
                    x: planeFrontX,
                  }
            }
            className="absolute bottom-[4%] left-1/2 z-10 w-[clamp(8.5rem,35vw,10.75rem)] -translate-x-1/2 md:bottom-[5%] md:w-[clamp(12rem,17.5vw,16.5rem)]"
          >
            <motion.div
              style={reduce ? undefined : { y: planeFrontY }}
              initial={reduce ? false : { y: "18%", opacity: 0, scale: 0.92 }}
              animate={
                introDone || reduce
                  ? { y: "0%", opacity: 1, scale: 1 }
                  : { y: "18%", opacity: 0, scale: 0.92 }
              }
              transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.12 }}
              className="relative aspect-[0.76] w-full overflow-hidden rounded-[999px] bg-[#0B1221] shadow-[0_38px_82px_-20px_rgba(6,16,42,0.78)] ring-[5px] ring-[var(--accent)]"
            >
              <HeroPortraitMedia
                src={settings.portraitUrl}
                alt={`Portrait of ${settings.displayName}`}
                introDone={introDone}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-[999px] ring-1 ring-inset ring-white/22"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Centered Intro Copy + Split-Ticket Ink-Wipe CTA */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={introDone || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.35 }}
        className={`relative z-20 mx-auto flex flex-col items-center pb-9 pt-6 text-center md:pb-11 md:pt-5 ${GUTTER}`}
      >
        <p className="max-w-[44ch] text-[0.98rem] leading-relaxed text-white/90 md:text-[1.0625rem]">
          {settings.heroIntro}
        </p>
        <div className="mt-6">
          <TicketButton
            variant="white"
            onClick={() => scrollToTarget("#contact")}
          >
            {settings.heroCtaLabel}
          </TicketButton>
        </div>
      </motion.div>
    </section>
  );
}

/* ================================================================== */
/* Floating Liquid Glassmorphism Header (after hero) + Menu Drawer     */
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
      ? heroEl.getBoundingClientRect().height - 84
      : window.innerHeight * 0.72;
    setVisible(v > Math.max(260, threshold));
  });

  const showBar = visible && !menuOpen;

  return (
    <AnimatePresence>
      {showBar && (
        <motion.div
          initial={{ y: -88, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -88, opacity: 0 }}
          transition={{ duration: 0.38, ease: EASE_OUT }}
          className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-8 md:pt-4 lg:px-12"
        >
          <header className="glass-nav-floating pointer-events-auto mx-auto flex h-[3.85rem] max-w-[82rem] items-center justify-between rounded-2xl px-4 md:h-[4.25rem] md:rounded-full md:px-6">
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
                  className="rounded-full px-3.5 py-2 text-[0.9rem] font-medium text-[var(--ink-soft)] transition-colors duration-200 hover:bg-white/75 hover:text-[var(--accent)]"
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
          </header>
        </motion.div>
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
          initial={{ clipPath: "circle(0% at calc(100% - 3.5rem) 2.6rem)" }}
          animate={{ clipPath: "circle(150% at calc(100% - 3.5rem) 2.6rem)" }}
          exit={{ clipPath: "circle(0% at calc(100% - 3.5rem) 2.6rem)" }}
          transition={{ duration: 0.72, ease: EASE_IN_OUT }}
          className="fixed inset-0 z-[60] flex flex-col bg-[#06102A]/96 text-white backdrop-blur-2xl"
        >
          <div className="px-3 pt-3 md:px-8 md:pt-5 lg:px-12">
            <div className="flex h-[3.85rem] items-center justify-between px-4 md:h-[4.25rem] md:px-6">
              <BrandWordmark label={settings.signatureText} inverted />

              <button
                type="button"
                onClick={onClose}
                autoFocus
                aria-label="Close navigation menu"
                className="group inline-flex size-11 items-center justify-center rounded-full text-white transition-colors duration-200 hover:bg-white/14"
              >
                <span className="relative grid size-6 place-items-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90">
                  <span className="absolute h-[2px] w-5 rotate-45 rounded-full bg-current" />
                  <span className="absolute h-[2px] w-5 -rotate-45 rounded-full bg-current" />
                </span>
              </button>
            </div>
          </div>

          <nav
            aria-label="Full screen navigation"
            className={`flex flex-1 flex-col justify-center py-6 ${GUTTER}`}
          >
            <ul className="space-y-3 md:space-y-4">
              {items.map((item, i) => (
                <li
                  key={item.href}
                  className="overflow-hidden border-b border-white/12 pb-3 md:pb-4"
                >
                  <motion.button
                    type="button"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "100%" }}
                    transition={{
                      duration: 0.65,
                      ease: EASE_OUT,
                      delay: 0.16 + i * 0.05,
                    }}
                    onClick={() => go(item.href)}
                    className="group flex w-full items-center justify-between gap-6 py-2 text-left md:py-2.5"
                  >
                    <span className="display-tight text-[clamp(2.25rem,5.2vw,4.5rem)] transition-[transform,color] duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-3 group-hover:text-[#7FA0FF]">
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
            transition={{ delay: 0.4 }}
            className={`flex flex-wrap items-center justify-between gap-4 py-6 text-[0.95rem] text-white/75 ${GUTTER}`}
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
/* About + Metrics                                                     */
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
      className={`bg-white py-[clamp(5rem,11vw,9rem)] ${GUTTER}`}
    >
      <div className="mb-14 md:mb-16">
        <h2 className="display-tight text-[clamp(2.5rem,5.4vw,5.25rem)]">
          <RevealWords text={settings.heroLine1} className="block" />
          <RevealWords
            text={settings.heroLine2}
            className="block text-[var(--accent)]"
            delay={0.1}
          />
        </h2>
      </div>

      <div className="grid gap-8 border-t border-[var(--line)] pt-12 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-3">
          <FadeUp y={16} className="md:sticky md:top-28">
            <h3 className="font-display text-[clamp(1.35rem,2vw,1.85rem)] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
              {settings.aboutHeading}
            </h3>
            {settings.location && (
              <p className="mt-2 text-[0.95rem] text-[var(--ink-soft)]">
                Based on {settings.location.replace(/ blockchain$/i, "")}
              </p>
            )}
          </FadeUp>
        </div>

        <div className="md:col-span-9">
          <ScrollHighlight
            text={settings.aboutPullQuote}
            className="font-display text-[clamp(1.75rem,3.4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.035em] text-[var(--ink)]"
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
/* Work: Architectural Crosshair Cards + Reflection + Ink-Brush Hover  */
/* ================================================================== */

function Work({
  heading,
  projects,
}: {
  heading: string;
  projects: ProjectItem[];
}) {
  return (
    <section
      id="work"
      className={`bg-[var(--paper)] py-[clamp(5rem,11vw,9rem)] ${GUTTER}`}
    >
      {/* D.A.D-inspired mirrored water-reflection section header */}
      <div className="mb-14 md:mb-18">
        <div className="relative inline-block">
          <RevealWords
            as="h2"
            text={heading}
            className="display-tight relative z-10 block text-[clamp(2.5rem,5.5vw,5.25rem)] text-[var(--ink)]"
          />
          <span
            aria-hidden
            className="display-tight water-reflection -mt-1.5 block text-[clamp(2.5rem,5.5vw,5.25rem)] text-[var(--accent)]"
          >
            {heading}
          </span>
        </div>
      </div>

      {/* Staggered Editorial Crosshair-Framed Cards (D.A.D-inspired in Blue & White) */}
      <div className="grid grid-cols-1 gap-10 px-2 md:grid-cols-2 md:gap-12 lg:gap-16">
        {projects.map((p, i) => {
          const Tag = p.url ? "a" : "div";
          return (
            <FadeUp
              key={p.id}
              delay={i * 0.08}
              className={i % 2 === 1 ? "md:mt-14" : ""}
            >
              <Tag
                {...(p.url
                  ? { href: p.url, target: "_blank", rel: "noreferrer" }
                  : {})}
                className="crosshair-frame group flex h-full flex-col bg-white transition-shadow duration-300 hover:shadow-[0_28px_60px_-30px_rgba(20,70,240,0.28)]"
              >
                {/* Visual showcase frame */}
                <div className="p-5 pb-0 sm:p-6 sm:pb-0">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--navy)]">
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      decoding="async"
                      className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--navy)]/25 via-transparent to-transparent"
                    />
                  </div>
                </div>

                {/* Editorial metadata */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-4 text-[0.8125rem] font-medium text-[var(--ink-mute)]">
                    <span className="num">{pad(i + 1)}</span>
                    <span>{p.category}</span>
                  </div>

                  <h3 className="font-display mt-3 text-[clamp(1.5rem,2.4vw,2.15rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] transition-colors duration-300 group-hover:text-[var(--accent)]">
                    {p.name}
                  </h3>

                  <p className="mt-2 text-[0.95rem] text-[var(--ink-soft)]">
                    {p.role}
                  </p>
                </div>

                {/* Full-width bottom action strip with D.A.D feathered ink-brush hover sweep */}
                <div className="relative overflow-hidden border-t border-[var(--line)]">
                  <span
                    aria-hidden
                    className="ink-wipe-layer bg-[var(--accent)]"
                  />
                  <div className="relative z-10 flex items-center justify-between px-5 py-4 text-[0.875rem] font-semibold text-[var(--ink)] transition-colors duration-300 group-hover:text-white sm:px-6">
                    <span>Explore community</span>
                    <ArrowIcon className="size-4 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </Tag>
            </FadeUp>
          );
        })}
      </div>
    </section>
  );
}

/* ================================================================== */
/* Expertise (Cobalt Editorial Sticky Layout inspired by D.A.D)        */
/* ================================================================== */

function Expertise({ skills }: { skills: PortfolioData["skills"] }) {
  return (
    <section
      id="expertise"
      className={`relative overflow-hidden bg-[var(--accent)] py-[clamp(5rem,11vw,9rem)] text-white ${GUTTER}`}
    >
      <div className="grid gap-12 md:grid-cols-12 md:gap-10">
        {/* Sticky left editorial lead */}
        <div className="md:col-span-5">
          <div className="md:sticky md:top-28">
            <RevealWords
              as="h2"
              text="What I bring to every server"
              className="display-tight max-w-[12ch] text-[clamp(2.5rem,5vw,4.75rem)]"
            />
            <FadeUp delay={0.14}>
              <p className="mt-6 max-w-[38ch] text-[1.02rem] leading-relaxed text-white/84">
                Structured moderation systems, proactive security tooling, and
                human community leadership built for high-velocity Web3 teams.
              </p>
            </FadeUp>
          </div>
        </div>

        {/* Right stacked capability rows separated by crisp hairlines */}
        <ul className="border-t border-white/28 md:col-span-7">
          {skills.map((s, i) => (
            <li key={s.id} className="border-b border-white/22">
              <FadeUp className="py-8 md:py-10" delay={i * 0.06}>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-[clamp(1.6rem,2.6vw,2.4rem)] font-bold leading-[1.08] tracking-[-0.03em]">
                    {s.title}
                  </h3>
                  <CountUp
                    value={`${s.percentage}%`}
                    className="display-tight num shrink-0 text-[clamp(1.65rem,2.5vw,2.35rem)] text-white/95"
                  />
                </div>
                <p className="mt-3 max-w-[54ch] text-[1rem] leading-relaxed text-white/82">
                  {s.description}
                </p>
                <div className="mt-5 h-[2px] w-full overflow-hidden rounded-full bg-white/20">
                  <motion.div
                    className="h-full origin-left rounded-full bg-white"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: s.percentage / 100 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.12 }}
                  />
                </div>
              </FadeUp>
            </li>
          ))}
        </ul>
      </div>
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
/* Reviews (Continuous Autoplay — No 02/02, No Pause/Play Button)      */
/* ================================================================== */

const REVIEW_MS = 6500;

function Reviews({
  heading,
  testimonials,
}: {
  heading: string;
  testimonials: PortfolioData["testimonials"];
}) {
  const [current, setCurrent] = useState(0);
  const count = testimonials.length;
  const t = testimonials[current];

  useEffect(() => {
    if (count < 2) return;
    const id = setTimeout(() => setCurrent((c) => (c + 1) % count), REVIEW_MS);
    return () => clearTimeout(id);
  }, [current, count]);

  const go = (dir: number) => setCurrent((c) => (c + dir + count) % count);

  return (
    <section
      id="reviews"
      className={`bg-[var(--paper)] py-[clamp(5rem,11vw,9rem)] ${GUTTER}`}
    >
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-14">
        <RevealWords
          as="h2"
          text={heading}
          className="display-tight text-[clamp(2.5rem,5.5vw,5.25rem)]"
        />
        {count > 1 && (
          <div className="flex items-center gap-3">
            {[-1, 1].map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => go(dir)}
                aria-label={dir < 0 ? "Previous review" : "Next review"}
                className="grid size-11 place-items-center rounded-full border border-[var(--ink)]/18 bg-white/70 transition-colors duration-200 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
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
                        key={current}
                        className="absolute inset-0 origin-left bg-[var(--accent)]"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: REVIEW_MS / 1000,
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
/* Contact + Twilight Midnight Footer (No Pulse Dot on Availability)   */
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
      className="relative overflow-hidden bg-gradient-to-b from-[var(--accent)] via-[#0E36C4] to-[#06102A] text-white"
    >
      {/* Subtle moonlit horizon reflection wash (D.A.D-inspired footer mood) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-[radial-gradient(65%_55%_at_50%_100%,rgba(91,135,255,0.28)_0%,rgba(6,16,42,0)_76%)]"
      />

      <div className={`relative z-10 pt-[clamp(5rem,11vw,9rem)] ${GUTTER}`}>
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
              {settings.availabilityText && (
                <p className="mt-5 text-[0.95rem] font-medium text-white/80">
                  {settings.availabilityText}
                </p>
              )}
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
                <div className="flex min-h-[22rem] flex-col items-start justify-center gap-5 rounded-[1.5rem] bg-white/10 p-8 ring-1 ring-white/22 backdrop-blur-md">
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
                    <TicketButton type="submit" disabled={sending}>
                      {sending ? "Sending brief…" : "Send brief"}
                    </TicketButton>
                  </div>
                </form>
              )}
            </FadeUp>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer ref={footerRef} className="relative z-10 mt-[clamp(5rem,10vw,8.5rem)]">
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-t border-white/20 py-5 text-[0.92rem] text-white/80 ${GUTTER}`}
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
