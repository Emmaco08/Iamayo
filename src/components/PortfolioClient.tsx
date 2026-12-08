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
import { isVideoMediaUrl } from "@/lib/image-upload";
import { BrandWordmark, MenuTriggerButton } from "@/components/SignatureLogo";
import {
  ECLIPSE_TIMING,
  EclipseIntroChrome,
  EclipseSunriseBackdrop,
  useEclipseIntro,
} from "@/components/IntroPreloader";
import {
  AmbientGradientStage,
  ArrowIcon,
  ClipReveal,
  CountUp,
  DiscordIcon,
  EASE_IN_OUT,
  EASE_OUT,
  FadeUp,
  Magnetic,
  ParallaxMedia,
  RevealWords,
  ScrollHighlight,
  ScrollProgressBar,
  SmoothScroll,
  TelegramIcon,
  TiltShowcaseCard,
  VelocityMarquee,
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

function useActiveSection(hrefs: string[]) {
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const ids = hrefs.map((h) => h.replace(/^#/, "")).filter(Boolean);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!elements.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActive(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-32% 0px -45% 0px", threshold: [0.1, 0.3, 0.55] }
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [hrefs]);

  return active;
}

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

  const navHrefs = useMemo(() => navItems.map((i) => i.href), [navItems]);
  const activeSection = useActiveSection(navHrefs);

  const style = {
    "--accent": settings.accentLight || "#1446F0",
    "--navy": settings.accentDark || "#06102A",
  } as CSSProperties;

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <ScrollProgressBar />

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
          activeSection={activeSection}
          menuOpen={menuOpen}
          onMenu={() => setMenuOpen(true)}
        />

        <MenuOverlay
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          items={navItems}
          activeSection={activeSection}
          settings={settings}
        />

        <main id="main-content">
          {settings.showMarquee && settings.marqueeWords.length > 0 && (
            <VelocityMarquee words={settings.marqueeWords} />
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
  fullWidth = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "white" | "accent" | "navy";
  type?: "button" | "submit";
  disabled?: boolean;
  fullWidth?: boolean;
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
      <span
        className={`relative z-10 px-6 py-3.5 ${fullWidth ? "flex-1 text-left" : ""}`}
      >
        {children}
      </span>
      <span
        className={`relative z-10 grid size-12 shrink-0 place-items-center border-l border-dashed transition-colors duration-300 ${palette.divider}`}
      >
        <ArrowIcon className="size-4 transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </>
  );

  const cls = `group relative inline-flex min-h-12 items-center overflow-hidden rounded-full text-[0.9375rem] font-semibold tracking-[-0.01em] transition-[color,box-shadow,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)] active:scale-[0.98] ${
    fullWidth ? "w-full justify-between" : ""
  } ${palette.base} disabled:opacity-60`;

  if (fullWidth) {
    return href ? (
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
    );
  }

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
/* Hero Portrait Video / Image with Direct-Ref 60fps Head-Raise        */
/* ================================================================== */

function HeroPortraitMedia({
  src,
  alt,
  armed,
  skipped,
}: {
  src: string;
  alt: string;
  armed: boolean;
  skipped: boolean;
}) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPlayed, setHasPlayed] = useState(false);

  const isVideo = isVideoMediaUrl(src);
  const isDefaultReveal =
    src === "/videos/ayo-hero-reveal.mp4" ||
    src === "/videos/ayo-hero-reveal.webm";

  useEffect(() => {
    if (!isVideo || !armed || reduce) return;
    const vid = videoRef.current;
    if (!vid) return;

    if (skipped) {
      const jumpToEnd = () => {
        if (Number.isFinite(vid.duration) && vid.duration > 0) {
          vid.currentTime = Math.max(0, vid.duration - 0.05);
          vid.pause();
        }
        setHasPlayed(true);
      };
      if (vid.readyState >= 1) jumpToEnd();
      else {
        vid.addEventListener("loadedmetadata", jumpToEnd, { once: true });
        return () => vid.removeEventListener("loadedmetadata", jumpToEnd);
      }
      return;
    }

    let playListener: (() => void) | null = null;
    const timerId = window.setTimeout(() => {
      const startPlayback = () => {
        vid.currentTime = 0;
        const promise = vid.play();
        if (promise) {
          promise
            .then(() => setHasPlayed(true))
            .catch(() => {
              // Autoplay fallback
            });
        }
      };

      if (vid.readyState >= 2) {
        startPlayback();
      } else {
        playListener = startPlayback;
        vid.addEventListener("canplay", startPlayback, { once: true });
      }
    }, ECLIPSE_TIMING.videoStartMs);

    return () => {
      window.clearTimeout(timerId);
      if (playListener) vid.removeEventListener("canplay", playListener);
    };
  }, [isVideo, armed, skipped, reduce, src]);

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

  const fallbackSrc =
    isVideo && isDefaultReveal ? "/images/ayo-portrait.jpg" : src;

  return (
    <motion.img
      src={fallbackSrc}
      alt={alt}
      initial={reduce ? false : { scale: 1.08 }}
      animate={{ scale: 1 }}
      transition={{ duration: 1.1, ease: EASE_OUT }}
      className="absolute inset-0 size-full object-cover"
    />
  );
}

/* ================================================================== */
/* Hero (Concept 3: 120fps GPU-Only Chrome Portrait Eclipse)           */
/* ================================================================== */

function WordmarkLetter({
  char,
  factor,
  progress,
  spread,
  armed,
  settled,
  skipped,
}: {
  char: string;
  factor: number;
  progress: MotionValue<number>;
  spread: number;
  armed: boolean;
  settled: boolean;
  skipped: boolean;
}) {
  const reduce = useReducedMotion();
  const scrollX = useTransform(progress, [0, 1], ["0%", `${factor * spread}%`]);

  const instant = Boolean(reduce) || skipped;
  const startOffsetX = factor < -0.1 ? "-22%" : factor > 0.1 ? "22%" : "0%";

  return (
    <motion.span style={{ x: scrollX }} className="inline-block">
      <motion.span
        className="relative inline-block will-change-transform"
        initial={instant ? false : { x: startOffsetX, opacity: 0 }}
        animate={
          armed || instant
            ? { x: "0%", opacity: 1 }
            : { x: startOffsetX, opacity: 0 }
        }
        transition={
          instant
            ? { duration: 0 }
            : {
                duration: ECLIPSE_TIMING.wireframeDuration,
                delay: ECLIPSE_TIMING.wireframeDelay,
                ease: EASE_OUT,
              }
        }
      >
        {/* Solid stark-white fill rising bottom-to-top via counter-translating GPU transforms (ZERO clip-path paint!) */}
        <motion.span
          className="inline-block overflow-hidden align-top will-change-transform"
          initial={instant ? false : { y: "102%" }}
          animate={armed || instant ? { y: "0%" } : { y: "102%" }}
          transition={
            instant
              ? { duration: 0 }
              : {
                  duration: ECLIPSE_TIMING.fillDuration,
                  delay: ECLIPSE_TIMING.fillDelay,
                  ease: [0.65, 0, 0.35, 1],
                }
          }
        >
          <motion.span
            className="inline-block text-white will-change-transform"
            initial={instant ? false : { y: "-102%" }}
            animate={armed || instant ? { y: "0%" } : { y: "-102%" }}
            transition={
              instant
                ? { duration: 0 }
                : {
                    duration: ECLIPSE_TIMING.fillDuration,
                    delay: ECLIPSE_TIMING.fillDelay,
                    ease: [0.65, 0, 0.35, 1],
                  }
            }
          >
            {char}
          </motion.span>
        </motion.span>

        {/* Sapphire wireframe stroke layer visible while awakening & filling, then fades out cleanly */}
        {!settled && !instant && (
          <motion.span
            aria-hidden
            className="wordmark-wireframe pointer-events-none absolute inset-0 select-none"
            initial={{ opacity: 0 }}
            animate={armed ? { opacity: [0, 0.95, 0.95, 0] } : { opacity: 0 }}
            transition={{
              duration: 1.85,
              delay: ECLIPSE_TIMING.wireframeDelay,
              times: [0, 0.18, 0.84, 1],
              ease: EASE_OUT,
            }}
          >
            {char}
          </motion.span>
        )}
      </motion.span>
    </motion.span>
  );
}

function Wordmark({
  text,
  progress,
  spread = 0,
  armed,
  settled,
  skipped,
  className = "",
}: {
  text: string;
  progress: MotionValue<number>;
  spread?: number;
  armed: boolean;
  settled: boolean;
  skipped: boolean;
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
      className={`relative w-full overflow-visible ${className}`}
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
            spread={spread}
            armed={armed}
            settled={settled}
            skipped={skipped}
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
  const { armed, settled, skipped, skip } = useEclipseIntro();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const portraitScrollY = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);

  // Multi-plane pointer parallax (desktop mouse only)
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
  const instant = Boolean(reduce) || skipped;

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
      className={`relative flex min-h-[min(100svh,58rem)] flex-col justify-between overflow-hidden text-white ${
        settled ? "bg-[var(--accent)]" : "bg-[#040A1E]"
      }`}
    >
      {/* Concept 3 Single-Take 120fps Radial Cobalt Sunrise Backdrop */}
      <EclipseSunriseBackdrop armed={armed} settled={settled} />

      {/* Plane 1: Living Animated Atmospheric Cobalt Studio Gradient (mounts only once sunrise settles for zero intro GPU contention!) */}
      {settled && (
        <motion.div
          aria-hidden
          initial={instant ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
          style={reduce ? undefined : { x: planeBackX, y: planeBackY }}
          className="pointer-events-none absolute -inset-4 z-[1]"
        >
          <AmbientGradientStage variant="hero" />
        </motion.div>
      )}

      {/* Liquid Glassmorphism Top Navigation (pure opacity fade after sunrise passes top edge) */}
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
          className="glass-nav-hero mx-auto flex h-[3.85rem] items-center justify-between rounded-2xl px-4 md:h-[4.25rem] md:rounded-full md:px-6"
        >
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

      {/* Centerpiece Stage */}
      <div className={`relative z-10 my-auto pt-5 md:pt-2 ${GUTTER}`}>
        <h1 className="sr-only">
          {settings.displayName} — {settings.roleTitle}
        </h1>

        <motion.p
          initial={instant ? false : { opacity: 0, y: 10 }}
          animate={armed || instant ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={
            instant
              ? { duration: 0 }
              : {
                  duration: 0.6,
                  delay: ECLIPSE_TIMING.uiRevealDelay + 0.04,
                  ease: EASE_OUT,
                }
          }
          className="mx-auto text-center text-[0.875rem] font-medium text-white/84 md:text-[0.9375rem]"
        >
          {settings.roleTitle}
          {settings.sinceYear ? ` · Since ${settings.sinceYear}` : ""}
        </motion.p>

        <div className="relative mx-auto mt-5 w-full max-w-[66rem] pb-2 pt-[clamp(4.75rem,20vw,6.25rem)] md:mt-4 md:pt-[clamp(4.5rem,7.5vw,6.5rem)]">
          {/* Plane 2: Wireframe -> Solid Rising Monumental Wordmark (100% GPU transforms) */}
          <motion.div
            style={reduce ? undefined : { x: planeMidX, y: planeMidY }}
          >
            <Wordmark
              text={wordmark}
              progress={scrollYProgress}
              spread={reduce ? 0 : 10}
              armed={armed}
              settled={settled}
              skipped={skipped}
            />
          </motion.div>

          {/* Plane 3: Dual-Door GPU Slit Aperture -> 60fps Head-Raise 3D Portrait */}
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
              initial={instant ? false : { scale: 0.94, opacity: 0.75 }}
              animate={
                armed || instant
                  ? { scale: 1, opacity: 1 }
                  : { scale: 0.94, opacity: 0.75 }
              }
              transition={
                instant
                  ? { duration: 0 }
                  : { duration: 0.72, delay: ECLIPSE_TIMING.slitDelay, ease: EASE_OUT }
              }
              className="relative aspect-[0.76] w-full overflow-hidden rounded-[999px] bg-[#0B1221] shadow-[0_32px_72px_-20px_rgba(6,16,42,0.75)] ring-[5px] ring-[var(--accent)] will-change-transform"
            >
              <HeroPortraitMedia
                src={settings.portraitUrl}
                alt={`Portrait of ${settings.displayName}`}
                armed={armed}
                skipped={skipped}
              />

              {/* Eclipse dramatic silhouette shadow lifting off Ayo's face (pure opacity) */}
              {!settled && !instant && (
                <motion.span
                  aria-hidden
                  initial={{ opacity: 0.56 }}
                  animate={
                    armed
                      ? { opacity: [0.56, 0.56, 0.14, 0] }
                      : { opacity: 0.56 }
                  }
                  transition={{
                    duration: 1.75,
                    times: [0, 0.25, 0.65, 1],
                    ease: EASE_OUT,
                  }}
                  className="pointer-events-none absolute inset-0 rounded-[999px] bg-[#040A1E]"
                />
              )}

              {/* Pure GPU dual vertical shutter doors opening cleanly from a center cobalt slit (ZERO clip-path on video!) */}
              {!settled && !instant && (
                <>
                  <motion.span
                    aria-hidden
                    initial={{ x: "0%" }}
                    animate={armed ? { x: "-104%" } : { x: "0%" }}
                    transition={{
                      duration: ECLIPSE_TIMING.slitDuration,
                      delay: ECLIPSE_TIMING.slitDelay,
                      ease: EASE_OUT,
                    }}
                    className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2 border-r-[1.5px] border-[#82B6FF] bg-[#040A1E] will-change-transform"
                  />
                  <motion.span
                    aria-hidden
                    initial={{ x: "0%" }}
                    animate={armed ? { x: "104%" } : { x: "0%" }}
                    transition={{
                      duration: ECLIPSE_TIMING.slitDuration,
                      delay: ECLIPSE_TIMING.slitDelay,
                      ease: EASE_OUT,
                    }}
                    className="pointer-events-none absolute inset-y-0 right-0 z-10 w-1/2 border-l-[1.5px] border-[#82B6FF] bg-[#040A1E] will-change-transform"
                  />
                  {/* Luminous sapphire eclipse rim overlay fading cleanly via opacity only */}
                  <motion.span
                    aria-hidden
                    initial={{ opacity: 0.95 }}
                    animate={
                      armed ? { opacity: [0.95, 0.95, 0] } : { opacity: 0.95 }
                    }
                    transition={{
                      duration: 1.95,
                      times: [0, 0.8, 1],
                      ease: EASE_OUT,
                    }}
                    className="pointer-events-none absolute inset-0 z-20 rounded-[999px] ring-[3px] ring-inset ring-[#7BB2FF]"
                  />
                </>
              )}

              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 z-20 rounded-[999px] ring-1 ring-inset ring-white/24"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Centered Intro Copy + Split-Ticket CTA */}
      <motion.div
        initial={instant ? false : { opacity: 0, y: 16 }}
        animate={armed || instant ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={
          instant
            ? { duration: 0 }
            : {
                duration: 0.65,
                delay: ECLIPSE_TIMING.uiRevealDelay + 0.08,
                ease: EASE_OUT,
              }
        }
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

      {/* Eclipse awakening caption & discreet Skip pill */}
      <EclipseIntroChrome armed={armed} settled={settled} onSkip={skip} />
    </section>
  );
}

/* ================================================================== */
/* Floating Liquid Glassmorphism Header with Active Section Pill       */
/* ================================================================== */

function DockedHeader({
  settings,
  navItems,
  activeSection,
  menuOpen,
  onMenu,
}: {
  settings: Settings;
  navItems: { label: string; href: string }[];
  activeSection: string;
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
          initial={{ y: -84, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -84, opacity: 0 }}
          transition={{ duration: 0.32, ease: EASE_OUT }}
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
              {navItems.map((item) => {
                const isActive = activeSection === item.href;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => scrollToTarget(item.href)}
                    className={`relative rounded-full px-3.5 py-2 text-[0.9rem] font-medium transition-colors duration-200 ${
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
                          stiffness: 340,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-[var(--accent)] shadow-[0_6px_18px_-6px_rgba(20,70,240,0.65)]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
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

/* ================================================================== */
/* Cinema Full-Screen Two-Stage Architectural Curtain Menu             */
/* Pure GPU translate3d open/close + mobile safe-area clearance        */
/* ================================================================== */

function MenuOverlay({
  open,
  onClose,
  items,
  activeSection,
  settings,
}: {
  open: boolean;
  onClose: () => void;
  items: { label: string; href: string }[];
  activeSection: string;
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
    window.setTimeout(() => scrollToTarget(href), 360);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          id="site-menu-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation menu"
          className="fixed inset-0 z-[60] overflow-hidden"
        >
          {/* Stage 1: Leading Electric Cobalt Curtain — sweeps first on open, trails cleanly on close */}
          <motion.div
            aria-hidden
            initial={{ y: "-100%" }}
            animate={{
              y: "0%",
              transition: { duration: 0.42, ease: EASE_IN_OUT },
            }}
            exit={{
              y: "-100%",
              transition: { duration: 0.34, delay: 0.08, ease: EASE_IN_OUT },
            }}
            className="fixed inset-0 bg-[#1446F0] will-change-transform"
          />

          {/* Stage 2: Deep Midnight Atmospheric Canvas — follows 60ms behind on open, lifts first on close */}
          <motion.div
            initial={{ y: "-100%" }}
            animate={{
              y: "0%",
              transition: { duration: 0.48, delay: 0.06, ease: EASE_IN_OUT },
            }}
            exit={{
              y: "-100%",
              transition: { duration: 0.36, delay: 0.02, ease: EASE_IN_OUT },
            }}
            className="relative z-10 flex h-dvh w-full flex-col overflow-y-auto bg-[#06102A] text-white will-change-transform"
          >
            {/* Subtle Living Cobalt Atmospheric Gradient */}
            <AmbientGradientStage variant="menu" />

            {/* Top Bar */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.36, delay: 0.22, ease: EASE_OUT },
              }}
              exit={{
                opacity: 0,
                y: -8,
                transition: { duration: 0.16, ease: "easeIn" },
              }}
              className={`relative z-10 flex items-center justify-between border-b border-white/12 py-4 md:py-5 ${GUTTER}`}
            >
              <button
                type="button"
                onClick={() => go("#top")}
                aria-label={`${settings.signatureText} home`}
                className="inline-flex min-h-11 items-center rounded-lg"
              >
                <BrandWordmark label={settings.signatureText} inverted />
              </button>

              <button
                type="button"
                onClick={onClose}
                autoFocus
                aria-label="Close navigation menu"
                className="group inline-flex size-11 items-center justify-center rounded-full border border-white/22 bg-white/8 text-white transition-[background-color,border-color,transform] duration-200 hover:border-[#1446F0] hover:bg-[#1446F0] active:scale-95"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  className="size-4.5 transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                >
                  <path
                    d="M5 5l10 10M15 5L5 15"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </motion.div>

            {/* Monumental Navigation Grid + Direct Action Column */}
            <div
              className={`relative z-10 mx-auto flex w-full max-w-[82rem] flex-1 flex-col justify-between gap-5 py-5 md:grid md:grid-cols-12 md:items-center md:gap-12 md:py-10 ${GUTTER}`}
            >
              <nav
                aria-label="Menu navigation"
                className="md:col-span-7"
              >
                <ul className="divide-y divide-white/10 border-y border-white/10">
                  {items.map((item, i) => {
                    const isActive = activeSection === item.href;
                    return (
                      <li key={item.href}>
                        <button
                          type="button"
                          onClick={() => go(item.href)}
                          className="group relative flex w-full items-center justify-between overflow-hidden py-3 text-left md:py-4.5"
                        >
                          <span className="inline-flex items-center gap-3.5 overflow-hidden">
                            <motion.span
                              initial={{ y: "115%" }}
                              animate={{
                                y: "0%",
                                transition: {
                                  duration: 0.48,
                                  delay: 0.22 + i * 0.04,
                                  ease: EASE_OUT,
                                },
                              }}
                              exit={{
                                y: "115%",
                                transition: {
                                  duration: 0.2,
                                  ease: "easeIn",
                                },
                              }}
                              className={`font-display inline-flex items-center gap-3.5 text-[clamp(1.7rem,4.4vw,3.5rem)] font-extrabold leading-[1.06] tracking-[-0.035em] transition-[color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2.5 ${
                                isActive
                                  ? "text-[#7AA4FF]"
                                  : "text-white group-hover:text-[#7AA4FF]"
                              }`}
                            >
                              {isActive && (
                                <span
                                  aria-hidden
                                  className="size-2.5 rounded-full bg-[#1446F0] ring-4 ring-[#1446F0]/30"
                                />
                              )}
                              {item.label}
                            </motion.span>
                          </span>

                          <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{
                              opacity: 1,
                              x: 0,
                              transition: {
                                duration: 0.35,
                                delay: 0.28 + i * 0.04,
                                ease: EASE_OUT,
                              },
                            }}
                            exit={{ opacity: 0, transition: { duration: 0.14 } }}
                            className="grid size-10 shrink-0 place-items-center rounded-full border border-white/14 text-white/60 transition-[background-color,border-color,color,transform] duration-300 group-hover:border-[#1446F0] group-hover:bg-[#1446F0] group-hover:text-white"
                          >
                            <ArrowIcon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </motion.span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Right / Bottom CTA + Social Metadata with generous safe-area clearance */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.45, delay: 0.34, ease: EASE_OUT },
                }}
                exit={{
                  opacity: 0,
                  y: 12,
                  transition: { duration: 0.16, ease: "easeIn" },
                }}
                className="flex flex-col gap-5 pb-[max(2.75rem,calc(env(safe-area-inset-bottom)+2rem))] md:col-span-5 md:gap-6 md:pb-0"
              >
                <div className="hidden space-y-3 md:block">
                  <p className="font-display text-[1.25rem] font-bold tracking-[-0.02em] text-white md:text-[1.5rem]">
                    {settings.roleTitle}
                  </p>
                  {settings.availabilityText && (
                    <p className="text-[0.95rem] text-white/70">
                      {settings.availabilityText}
                    </p>
                  )}
                </div>

                <div>
                  <TicketButton
                    variant="white"
                    fullWidth
                    onClick={() => go("#contact")}
                  >
                    {settings.heroCtaLabel}
                  </TicketButton>
                </div>

                <div className="border-t border-white/12 pt-5">
                  <p className="text-[0.95rem] font-semibold text-white">
                    {settings.handle}
                  </p>
                  <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[0.92rem] font-medium text-white/78">
                    {settings.xUrl && (
                      <a
                        className="inline-flex min-h-10 items-center gap-2 transition-colors hover:text-[#7AA4FF]"
                        href={settings.xUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <XIcon className="size-4" />
                        <span>X (Twitter)</span>
                      </a>
                    )}
                    {settings.telegramUrl && (
                      <a
                        className="inline-flex min-h-10 items-center gap-2 transition-colors hover:text-[#7AA4FF]"
                        href={settings.telegramUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <TelegramIcon className="size-4" />
                        <span>Telegram</span>
                      </a>
                    )}
                    {settings.discordUrl && (
                      <a
                        className="inline-flex min-h-10 items-center gap-2 transition-colors hover:text-[#7AA4FF]"
                        href={settings.discordUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <DiscordIcon className="size-4" />
                        <span>Discord</span>
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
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
            delay={0.09}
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
/* Latest Communities (Work): Parallax Crosshair Gallery + Ink Wipe    */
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
      className={`bg-[var(--paper)] py-[clamp(5.5rem,11vw,9.5rem)] ${GUTTER}`}
    >
      {/* Clean Authoritative Editorial Header (zero broken flipped reflection) */}
      <div className="mb-14 grid items-end gap-6 border-b border-[var(--line)] pb-10 md:mb-18 md:grid-cols-12">
        <div className="md:col-span-8">
          <RevealWords
            as="h2"
            text={heading}
            className="display-tight block text-[clamp(2.6rem,5.6vw,5.4rem)] text-[var(--ink)]"
          />
        </div>
        <FadeUp
          delay={0.12}
          className="md:col-span-4 md:justify-self-end md:text-right"
        >
          <p className="max-w-[34ch] text-[0.98rem] leading-relaxed text-[var(--ink-soft)]">
            Selected Web3 protocols, Solana ecosystems, and creator DAOs scaled
            with active 24/7 moderation.
          </p>
        </FadeUp>
      </div>

      {/* Staggered Architectural Crosshair Cards with 3D Tilt, Sheen & Scroll Parallax */}
      <div className="grid grid-cols-1 gap-12 px-2 md:grid-cols-2 md:gap-14 lg:gap-16">
        {projects.map((p, i) => {
          const Tag = p.url ? "a" : "div";
          return (
            <ClipReveal
              key={p.id}
              delay={(i % 2) * 0.1}
              className={i % 2 === 1 ? "md:mt-16" : ""}
            >
              <TiltShowcaseCard className="h-full">
                <Tag
                  {...(p.url
                    ? { href: p.url, target: "_blank", rel: "noreferrer" }
                    : {})}
                  className="crosshair-frame group flex h-full flex-col bg-white transition-[box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_32px_70px_-28px_rgba(20,70,240,0.28)]"
                >
                  {/* Parallax Artwork Stage */}
                  <div className="p-4 pb-0 sm:p-6 sm:pb-0">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--navy)]">
                      <ParallaxMedia
                        src={p.imageUrl}
                        alt={p.name}
                        className="size-full"
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--navy)]/30 via-transparent to-transparent"
                      />
                    </div>
                  </div>

                  {/* Crisp Editorial Body */}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-4 text-[0.8125rem] font-semibold text-[var(--ink-mute)]">
                      <span className="num text-[var(--accent)]">
                        {pad(i + 1)}
                      </span>
                      <span>{p.category}</span>
                    </div>

                    <h3 className="font-display mt-3.5 text-[clamp(1.5rem,2.4vw,2.2rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] transition-colors duration-300 group-hover:text-[var(--accent)]">
                      {p.name}
                    </h3>

                    <p className="mt-2 text-[0.95rem] font-medium text-[var(--ink-soft)]">
                      {p.role}
                    </p>
                  </div>

                  {/* Split-Ticket Bottom Strip with Feathered Cobalt Ink-Brush Wipe */}
                  <div className="relative overflow-hidden border-t border-[var(--line)]">
                    <span
                      aria-hidden
                      className="ink-wipe-layer bg-[var(--accent)]"
                    />
                    <div className="relative z-10 flex items-center justify-between text-[0.875rem] font-semibold text-[var(--ink)] transition-colors duration-300 group-hover:text-white">
                      <span className="px-5 py-4 sm:px-6">
                        Explore community
                      </span>
                      <span className="grid size-13 shrink-0 place-items-center border-l border-dashed border-[var(--line)] transition-colors duration-300 group-hover:border-white/25">
                        <ArrowIcon className="size-4 transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </Tag>
              </TiltShowcaseCard>
            </ClipReveal>
          );
        })}
      </div>
    </section>
  );
}

/* ================================================================== */
/* What I Bring to Every Server (Midnight Navy + Living Cobalt Glow)   */
/* ================================================================== */

function ExpertiseCard({
  skill,
  index,
}: {
  skill: PortfolioData["skills"][number];
  index: number;
}) {
  const cardRef = useRef<HTMLLIElement>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLLIElement>) {
    if (e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <motion.li
      ref={cardRef}
      onPointerMove={handlePointerMove}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.78, ease: EASE_OUT, delay: index * 0.08 }}
      className="spotlight-card group overflow-hidden rounded-2xl p-6 sm:p-8"
    >
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="num text-xs font-semibold text-[#7FA0FF]">
              {pad(index + 1)}
            </span>
            <h3 className="font-display mt-2 text-[clamp(1.5rem,2.4vw,2.2rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              {skill.title}
            </h3>
          </div>

          <CountUp
            value={`${skill.percentage}%`}
            className="display-tight num shrink-0 text-[clamp(1.9rem,2.8vw,2.65rem)] text-[#7FA0FF]"
          />
        </div>

        <p className="mt-4 max-w-[54ch] text-[1rem] leading-relaxed text-white/78">
          {skill.description}
        </p>

        {/* Precision Illuminated Meter */}
        <div className="mt-6 h-[3px] w-full overflow-hidden rounded-full bg-white/12">
          <motion.div
            className="h-full origin-left rounded-full bg-gradient-to-r from-[#1446F0] via-[#5B87FF] to-[#BFD4FF]"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: skill.percentage / 100 }}
            viewport={{ once: true }}
            transition={{
              duration: 1.15,
              ease: EASE_OUT,
              delay: 0.14 + index * 0.06,
            }}
          />
        </div>
      </div>
    </motion.li>
  );
}

const PROCESS_STEPS = [
  { num: "01", name: "Audit & Security" },
  { num: "02", name: "Active Moderation" },
  { num: "03", name: "Culture & Retention" },
];

function Expertise({ skills }: { skills: PortfolioData["skills"] }) {
  return (
    <section
      id="expertise"
      className={`relative overflow-hidden bg-[#06102A] py-[clamp(5.5rem,11vw,9.5rem)] text-white ${GUTTER}`}
    >
      {/* Living Animated Midnight Cobalt Gradient Stage */}
      <AmbientGradientStage variant="midnight" />

      <div className="relative z-10 grid gap-12 lg:grid-cols-12 lg:gap-12">
        {/* Sticky Editorial Lead + 3-Step Process Strip (D.A.D-inspired structure) */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <RevealWords
              as="h2"
              text="What I bring to every server"
              className="display-tight max-w-[12ch] text-[clamp(2.5rem,4.8vw,4.6rem)] text-white"
            />
            <FadeUp delay={0.12}>
              <p className="mt-6 max-w-[40ch] text-[1.03rem] leading-relaxed text-white/75">
                Every Web3 community gets structured onboarding, proactive
                anti-scam defense, and genuine daily energy that keeps holders
                participating long after launch.
              </p>
            </FadeUp>

            {/* Clean 3-Step Workflow Strip */}
            <FadeUp delay={0.2}>
              <div className="mt-10 grid grid-cols-3 gap-3 border-t border-white/14 pt-6">
                {PROCESS_STEPS.map((step) => (
                  <div key={step.num}>
                    <span className="num block text-xs font-semibold text-[#7FA0FF]">
                      {step.num}
                    </span>
                    <span className="mt-1.5 block text-[0.8125rem] font-semibold leading-snug text-white/90">
                      {step.name}
                    </span>
                  </div>
                ))}
              </div>
            </FadeUp>
          </div>
        </div>

        {/* Interactive Pointer-Spotlight Capability Stack */}
        <ul className="space-y-5 lg:col-span-7">
          {skills.map((s, i) => (
            <ExpertiseCard key={s.id} skill={s} index={i} />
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
          <li
            key={e.id}
            className="group relative border-b border-[var(--line)] transition-colors duration-300 hover:bg-[var(--paper)]/55"
          >
            <FadeUp
              className="grid gap-4 px-2 py-8 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:grid-cols-12 md:gap-6 md:px-4 md:py-11 md:group-hover:translate-x-1.5"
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
                className="grid size-11 place-items-center rounded-full border border-[var(--ink)]/18 bg-white/75 transition-colors duration-200 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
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
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.42, ease: EASE_OUT }}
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
/* Contact + Horizon-Cropped Giant Footer Wordmark (~65% visible!)     */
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
      {/* Living Animated Twilight Cobalt Gradient Stage */}
      <AmbientGradientStage variant="twilight" />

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
                        <span className="flex items-center gap-3 transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-2">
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

      {/* Footer with Horizon-Cropped Giant AYO (~65% visible rising out of bottom edge!) */}
      <footer
        ref={footerRef}
        className="relative z-10 mt-[clamp(5rem,10vw,8.5rem)]"
      >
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

        <div className={`pt-4 ${GUTTER}`}>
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
  // Emerges smoothly upward and rests sunk into the bottom edge (~60% of AYO letters visible)
  const y = useTransform(progress, [0, 1], ["45%", "0%"]);
  const reduce = useReducedMotion();
  const { containerRef, textRef, ready, fontSize } = useFitText<
    HTMLSpanElement,
    HTMLDivElement
  >([text]);

  const clippedHeight = fontSize ? `${Math.round(fontSize * 0.48)}px` : undefined;

  return (
    <div
      ref={containerRef}
      style={{ height: clippedHeight }}
      className="overflow-hidden leading-none"
      aria-hidden
    >
      <motion.span
        ref={textRef}
        style={{
          y: reduce ? 0 : y,
          visibility: ready ? "visible" : "hidden",
        }}
        className="wordmark inline-block align-top whitespace-nowrap text-[30vw]"
      >
        {text}
      </motion.span>
    </div>
  );
}
