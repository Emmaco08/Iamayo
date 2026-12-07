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

const GUTTER = "px-5 md:px-8 lg:px-10";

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
  const parts = name.replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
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
    if (settings.showProjects && projects.length) items.push({ label: "Work", href: "#work" });
    items.push({ label: "About", href: "#about" });
    if (skills.length) items.push({ label: "Expertise", href: "#expertise" });
    if (settings.showExperience && experiences.length)
      items.push({ label: "Experience", href: "#experience" });
    if (settings.showReviews && testimonials.length)
      items.push({ label: "Reviews", href: "#reviews" });
    items.push({ label: "Contact", href: "#contact" });
    return items;
  }, [settings, projects.length, skills.length, experiences.length, testimonials.length]);

  const style = {
    "--accent": settings.accentLight || "#1446F0",
    "--navy": settings.accentDark || "#06102A",
  } as CSSProperties;

  let section = 0;
  const nextIndex = () => pad(++section);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <div style={style} className="relative bg-white text-[var(--ink)]">
        <Hero settings={settings} onMenu={() => setMenuOpen(true)} />
        <FloatingNav settings={settings} onMenu={() => setMenuOpen(true)} />
        <MenuOverlay
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          items={navItems}
          settings={settings}
        />

        <main>
          {settings.showMarquee && settings.marqueeWords.length > 0 && (
            <Marquee words={settings.marqueeWords} />
          )}

          <Intro settings={settings} />

          <About settings={settings} metrics={settings.showMetrics ? metrics : []} index={nextIndex()} />

          {settings.showProjects && projects.length > 0 && (
            <Work heading={settings.projectsHeading} projects={projects} index={nextIndex()} />
          )}

          {skills.length > 0 && <Expertise skills={skills} index={nextIndex()} />}

          {settings.showExperience && experiences.length > 0 && (
            <Experience
              heading={settings.experienceHeading}
              experiences={experiences}
              index={nextIndex()}
            />
          )}

          {settings.showReviews && testimonials.length > 0 && (
            <Reviews
              heading={settings.reviewsHeading}
              testimonials={testimonials}
              index={nextIndex()}
            />
          )}

          <Contact settings={settings} index={nextIndex()} />
        </main>
      </div>
    </MotionConfig>
  );
}

/* ================================================================== */
/* Shared bits                                                         */
/* ================================================================== */

function SectionLabel({
  index,
  label,
  tone = "dark",
}: {
  index: string;
  label: string;
  tone?: "dark" | "light";
}) {
  return (
    <FadeUp y={12}>
      <p
        className={`label flex items-center gap-3 ${
          tone === "light" ? "text-white/70" : "text-[var(--ink-soft)]"
        }`}
      >
        <span className="num">({index})</span>
        <span className={`h-px w-8 ${tone === "light" ? "bg-white/40" : "bg-[var(--line)]"}`} />
        <span>{label}</span>
      </p>
    </FadeUp>
  );
}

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
    white: "bg-white text-[var(--accent)]",
    accent: "bg-[var(--accent)] text-white",
    navy: "bg-[var(--navy)] text-white",
  }[variant];
  const inner = (
    <>
      <span className="relative z-10 overflow-hidden">
        <span className="block transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden
          className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0"
        >
          {children}
        </span>
      </span>
      <span className="relative z-10 grid size-8 place-items-center rounded-full bg-current/10">
        <ArrowIcon className="size-4 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:rotate-45" />
      </span>
    </>
  );
  const cls = `group relative inline-flex items-center gap-3 rounded-full py-2 pl-6 pr-2 text-[0.95rem] font-semibold tracking-[-0.01em] ${palette} disabled:opacity-60`;
  return (
    <Magnetic strength={0.25}>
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
        transition={{ duration: 1.3, ease: EASE_IN_OUT, delay }}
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
  delay = 0.2,
  className = "",
}: {
  text: string;
  progress: MotionValue<number>;
  spread?: number;
  delay?: number;
  className?: string;
}) {
  const { containerRef, textRef, ready } = useFitText<HTMLSpanElement, HTMLDivElement>([text]);
  const letters = text.split("");
  const mid = (letters.length - 1) / 2 || 1;
  return (
    <div ref={containerRef} className={`relative w-full overflow-hidden ${className}`} aria-hidden>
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
              delay={delay + i * 0.09}
              spread={spread}
            />
          ))}
      </span>
    </div>
  );
}

function Hero({ settings, onMenu }: { settings: Settings; onMenu: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const portraitY = useTransform(scrollYProgress, [0, 1], ["0%", "-28%"]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-40%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const wordmark = toWordmark(settings.displayName);

  return (
    <section
      ref={ref}
      id="top"
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[var(--accent)] text-white"
    >
      {/* Header */}
      <motion.header
        initial={reduce ? false : { opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.1 }}
        className={`relative z-20 grid grid-cols-2 items-center py-5 md:grid-cols-3 ${GUTTER}`}
      >
        <button
          onClick={() => scrollToTarget(0)}
          className="font-display justify-self-start text-[1.2rem] font-bold tracking-[-0.03em]"
        >
          {settings.signatureText}
        </button>
        <p className="hidden justify-self-center text-[0.95rem] font-medium text-white/90 md:block">
          ({settings.handle})
        </p>
        <button
          onClick={onMenu}
          className="group flex items-center gap-2.5 justify-self-end text-[0.95rem] font-semibold"
          aria-label="Open menu"
        >
          Menu
          <span className="size-2.5 rounded-full bg-white transition-transform duration-500 group-hover:scale-[1.8]" />
        </button>
      </motion.header>

      <div className={`order-2 flex flex-1 items-center md:order-1 ${GUTTER}`}>
        <p className="display-tight max-w-[12ch] py-8 text-[2.6rem] text-white md:max-w-[16ch] md:text-[clamp(3rem,5.4vw,5.6rem)]">
          {settings.roleTitle}
        </p>
      </div>

      {/* Meta row */}
      <motion.div
        style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.1 }}
        className={`relative z-20 order-1 mt-6 grid grid-cols-2 gap-y-2 pb-5 text-[0.92rem] font-medium md:order-2 md:mt-0 md:grid-cols-12 md:pb-8 ${GUTTER}`}
      >
        <p className="md:col-span-3">Based on {settings.location.replace(/ blockchain$/i, "")}</p>
        <p className="justify-self-end md:col-span-2 md:justify-self-start">
          Since {settings.sinceYear}
        </p>
        {settings.availabilityText && (
          <p className="col-span-2 flex items-center gap-2.5 md:col-span-4 md:col-start-9 md:justify-self-end">
            {settings.availabilityText}
            <span className="dot-ping relative size-2.5 rounded-full bg-[#5BE49B] text-[#5BE49B]" />
          </p>
        )}
      </motion.div>

      {/* Wordmark + portrait */}
      <div className={`relative z-0 order-3 ${GUTTER}`}>
        <Wordmark text={wordmark} progress={scrollYProgress} spread={reduce ? 0 : 14} />
        <motion.div
          style={reduce ? undefined : { y: portraitY, scale: portraitScale }}
          className="absolute bottom-[6%] left-1/2 z-10 w-[40%] -translate-x-1/2 md:w-[19%]"
        >
          <motion.div
            initial={reduce ? false : { y: "40%", opacity: 0, scale: 0.85 }}
            animate={{ y: "0%", opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: EASE_OUT, delay: 0.55 }}
            className="relative aspect-[0.7] w-full overflow-hidden rounded-[999px] bg-[var(--navy)] shadow-[0_40px_80px_-30px_rgba(6,16,42,0.65)] ring-[6px] ring-[var(--accent)]"
          >
            <motion.img
              src={settings.portraitUrl}
              alt={`Portrait of ${settings.displayName}`}
              initial={reduce ? false : { scale: 1.35 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.8, ease: EASE_OUT, delay: 0.55 }}
              className="absolute inset-0 size-full object-cover"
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
    <section className={`bg-white pb-[clamp(5rem,10vw,8rem)] pt-[clamp(5rem,10vw,8rem)] ${GUTTER}`}>
      <div className="grid gap-10 md:grid-cols-12">
        <h1 className="display-tight text-[clamp(3rem,8vw,8.5rem)] md:col-span-12">
          <span className="sr-only">
            {settings.displayName}, {settings.roleTitle}.{" "}
          </span>
          <RevealWords text={settings.heroLine1} className="block" />
          <RevealWords text={settings.heroLine2} className="block text-[var(--accent)]" delay={0.12} />
        </h1>
        <FadeUp className="md:col-span-5 md:col-start-8" delay={0.2}>
          <p className="text-[1.15rem] leading-relaxed text-[var(--ink-soft)]">{settings.heroIntro}</p>
          <div className="mt-8">
            <PillButton variant="accent" onClick={() => scrollToTarget("#contact")}>
              {settings.heroCtaLabel}
            </PillButton>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
/* ================================================================== */
/* Floating nav (after hero) + full-screen menu                        */
/* ================================================================== */

function FloatingNav({ settings, onMenu }: { settings: Settings; onMenu: () => void }) {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => {
    setVisible(v > (typeof window !== "undefined" ? window.innerHeight * 0.85 : 800));
  });
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between p-4 md:p-5"
        >
          <button
            onClick={() => scrollToTarget(0)}
            className="font-display pointer-events-auto rounded-full bg-white/85 px-4 py-2.5 text-[1rem] font-bold tracking-[-0.03em] text-[var(--ink)] shadow-[0_8px_30px_-12px_rgba(6,16,42,0.35)] ring-1 ring-[var(--line)] backdrop-blur-md"
          >
            {settings.signatureText}
          </button>
          <button
            onClick={onMenu}
            className="group pointer-events-auto flex items-center gap-2.5 rounded-full bg-[var(--navy)] px-5 py-2.5 text-[0.95rem] font-semibold text-white shadow-[0_8px_30px_-12px_rgba(6,16,42,0.6)]"
          >
            Menu
            <span className="size-2 rounded-full bg-[var(--accent)] ring-2 ring-white/80 transition-transform duration-500 group-hover:scale-150" />
          </button>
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
    setTimeout(() => scrollToTarget(href), 450);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={{ clipPath: "circle(0% at calc(100% - 3.5rem) 2.6rem)" }}
          animate={{ clipPath: "circle(150% at calc(100% - 3.5rem) 2.6rem)" }}
          exit={{ clipPath: "circle(0% at calc(100% - 3.5rem) 2.6rem)" }}
          transition={{ duration: 0.85, ease: EASE_IN_OUT }}
          className="fixed inset-0 z-[60] flex flex-col bg-[var(--navy)] text-white"
        >
          <div className={`flex items-center justify-between py-5 ${GUTTER}`}>
            <span className="font-display text-[1.2rem] font-bold tracking-[-0.03em]">
              {settings.signatureText}
            </span>
            <button
              onClick={onClose}
              autoFocus
              className="group flex items-center gap-2.5 text-[0.95rem] font-semibold"
            >
              Close
              <span className="relative grid size-8 place-items-center rounded-full bg-white text-[var(--navy)] transition-transform duration-500 group-hover:rotate-90">
                <span className="absolute h-[1.5px] w-3.5 rotate-45 bg-current" />
                <span className="absolute h-[1.5px] w-3.5 -rotate-45 bg-current" />
              </span>
            </button>
          </div>

          <nav className={`flex flex-1 flex-col justify-center ${GUTTER}`}>
            <ul>
              {items.map((item, i) => (
                <li key={item.href} className="overflow-hidden border-b border-white/10">
                  <motion.button
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "100%" }}
                    transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.25 + i * 0.06 }}
                    onClick={() => go(item.href)}
                    className="group flex w-full items-baseline gap-5 py-2 text-left md:py-3"
                  >
                    <span className="num label w-8 text-white/45">{pad(i + 1)}</span>
                    <span className="display-tight text-[clamp(2.75rem,7.5vw,6.5rem)] transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-4 group-hover:text-[#7C9CFF]">
                      {item.label}
                    </span>
                  </motion.button>
                </li>
              ))}
            </ul>
          </nav>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.55 }}
            className={`flex flex-wrap items-center justify-between gap-4 py-6 text-[0.95rem] text-white/70 ${GUTTER}`}
          >
            <span>{settings.handle}</span>
            <div className="flex gap-5">
              {settings.xUrl && (
                <a className="link-sweep hover:text-white" href={settings.xUrl} target="_blank" rel="noreferrer">
                  X (Twitter)
                </a>
              )}
              {settings.telegramUrl && (
                <a className="link-sweep hover:text-white" href={settings.telegramUrl} target="_blank" rel="noreferrer">
                  Telegram
                </a>
              )}
              {settings.discordUrl && (
                <a className="link-sweep hover:text-white" href={settings.discordUrl} target="_blank" rel="noreferrer">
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
          <span className="display-tight px-[0.35em] text-[clamp(2.75rem,7vw,6.5rem)] uppercase">
            {w}
          </span>
          <StarGlyph className="size-[clamp(1.25rem,2.4vw,2.25rem)] text-[var(--accent)]" />
        </span>
      ))}
    </div>
  );
  return (
    <section aria-label="Focus areas" className="overflow-hidden bg-[var(--navy)] py-6 text-white md:py-8">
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
  index,
}: {
  settings: Settings;
  metrics: PortfolioData["metrics"];
  index: string;
}) {
  return (
    <section id="about" className={`bg-white py-[clamp(6rem,13vw,11rem)] ${GUTTER}`}>
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-3">
          <SectionLabel index={index} label={settings.aboutHeading} />
        </div>
        <div className="md:col-span-9">
          <ScrollHighlight
            text={settings.aboutPullQuote}
            className="font-display text-[clamp(2rem,4.3vw,4.4rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-[var(--ink)]"
          />
          <div className="mt-14 grid gap-10 md:grid-cols-9">
            <FadeUp className="md:col-span-5">
              <p className="text-[1.1rem] leading-relaxed text-[var(--ink-soft)]">
                {settings.aboutBio}
              </p>
            </FadeUp>
            <FadeUp className="md:col-span-3 md:col-start-7" delay={0.1}>
              <div className="flex flex-col gap-3 text-[0.95rem]">
                <span className="label text-[var(--ink-mute)]">Find me</span>
                {settings.xUrl && (
                  <a href={settings.xUrl} target="_blank" rel="noreferrer" className="link-sweep w-fit font-semibold">
                    {settings.handle} on X
                  </a>
                )}
                {settings.contactEmail && (
                  <a href={`mailto:${settings.contactEmail}`} className="link-sweep w-fit font-semibold">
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
          className="mt-[clamp(5rem,10vw,8rem)] grid grid-cols-2 border-t border-[var(--line)] md:grid-cols-4"
          style={{ gridTemplateColumns: undefined }}
        >
          {metrics.map((m, i) => (
            <FadeUp
              key={m.id}
              delay={i * 0.08}
              className={`border-b border-[var(--line)] py-8 pr-4 md:border-b-0 md:py-10 ${
                i % 4 !== 0 ? "md:border-l md:pl-6" : ""
              } ${i % 2 === 1 ? "border-l pl-4 md:pl-6" : ""}`}
            >
              <CountUp
                value={m.value}
                className="display-tight num block text-[clamp(3rem,6.5vw,6.5rem)] text-[var(--accent)]"
              />
              <p className="mt-3 max-w-[22ch] text-[0.98rem] text-[var(--ink-soft)]">{m.label}</p>
            </FadeUp>
          ))}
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
  index,
}: {
  heading: string;
  projects: ProjectItem[];
  index: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 180, damping: 22, mass: 0.5 });
  const y = useSpring(my, { stiffness: 180, damping: 22, mass: 0.5 });
  const reduce = useReducedMotion();

  return (
    <section id="work" className={`bg-white pb-[clamp(6rem,12vw,10rem)] ${GUTTER}`}>
      <div className="mb-10 flex flex-col gap-6 md:mb-14">
        <SectionLabel index={index} label="Selected work" />
        <div className="flex items-end justify-between gap-6">
          <RevealWords
            as="h2"
            text={heading}
            className="display-tight text-[clamp(3rem,8.5vw,8.75rem)]"
          />
          <span className="num label mb-3 shrink-0 text-[var(--ink-soft)]">({pad(projects.length)})</span>
        </div>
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
                {...(p.url ? { href: p.url, target: "_blank", rel: "noreferrer" } : {})}
                onPointerEnter={(e: React.PointerEvent) => e.pointerType === "mouse" && setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="group relative block overflow-hidden"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 origin-bottom scale-y-0 bg-[var(--accent)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-y-100 group-focus-visible:scale-y-100"
                />
                <div className="relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 gap-y-4 py-6 transition-colors duration-500 group-hover:text-white group-focus-visible:text-white md:grid-cols-[5rem_1.5fr_1fr_1fr_3rem] md:py-8">
                  <span className="num label text-[var(--ink-mute)] transition-colors duration-500 group-hover:text-white/70">
                    {pad(i + 1)}
                  </span>
                  <span className="font-display text-[clamp(1.6rem,3.4vw,3.4rem)] font-bold leading-[1] tracking-[-0.035em] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] md:group-hover:translate-x-4">
                    {p.name}
                  </span>
                  <span className="hidden text-[0.98rem] md:block">{p.category}</span>
                  <span className="hidden text-[0.98rem] md:block">{p.role}</span>
                  <span className="grid size-10 place-items-center justify-self-end rounded-full border border-current/25 md:size-12">
                    <ArrowIcon className="size-5 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:rotate-45" />
                  </span>
                  {/* mobile meta + image */}
                  <span className="col-span-3 col-start-2 -mt-2 text-[0.9rem] text-[var(--ink-soft)] md:hidden">
                    {p.category} · {p.role}
                  </span>
                  <span className="col-span-3 block overflow-hidden rounded-2xl md:hidden">
                    <img src={p.imageUrl} alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />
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
            animate={{ scale: active === null ? 0 : 1, opacity: active === null ? 0 : 1 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="relative -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1.25rem] shadow-[0_30px_60px_-20px_rgba(6,16,42,0.55)]"
            style={{ width: "clamp(16rem, 24vw, 24rem)", aspectRatio: "4 / 3" }}
          >
            {projects.map((p, i) => (
              <motion.img
                key={p.id}
                src={p.imageUrl}
                alt=""
                initial={false}
                animate={{
                  opacity: active === i ? 1 : 0,
                  scale: active === i ? 1 : 1.15,
                }}
                transition={{ duration: 0.6, ease: EASE_OUT }}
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

function Expertise({ skills, index }: { skills: PortfolioData["skills"]; index: string }) {
  return (
    <section
      id="expertise"
      className={`relative overflow-hidden bg-[var(--accent)] py-[clamp(6rem,12vw,10rem)] text-white ${GUTTER}`}
    >
      <div className="mb-12 flex flex-col gap-6 md:mb-16">
        <SectionLabel index={index} label="Expertise" tone="light" />
        <RevealWords
          as="h2"
          text="What I bring to every server."
          className="display-tight max-w-[14ch] text-[clamp(2.75rem,7vw,7rem)]"
        />
      </div>
      <ul className="border-t border-white/30">
        {skills.map((s, i) => (
          <li key={s.id} className="border-b border-white/20">
            <FadeUp className="grid items-start gap-4 py-8 md:grid-cols-12 md:gap-6 md:py-10" delay={i * 0.05}>
              <span className="num label text-white/60 md:col-span-1 md:pt-3">{pad(i + 1)}</span>
              <h3 className="font-display text-[clamp(1.9rem,3.6vw,3.5rem)] font-bold leading-[1] tracking-[-0.035em] md:col-span-5">
                {s.title}
              </h3>
              <div className="md:col-span-4 md:pt-2">
                <p className="text-[1.02rem] leading-relaxed text-white/80">{s.description}</p>
                <div className="mt-5 h-px w-full bg-white/20">
                  <motion.div
                    className="h-px origin-left bg-white"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: s.percentage / 100 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.6, ease: EASE_OUT, delay: 0.2 }}
                  />
                </div>
              </div>
              <CountUp
                value={`${s.percentage}%`}
                className="display-tight num text-[clamp(2.5rem,4vw,4rem)] md:col-span-2 md:justify-self-end"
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
  index,
}: {
  heading: string;
  experiences: PortfolioData["experiences"];
  index: string;
}) {
  return (
    <section id="experience" className={`bg-white py-[clamp(6rem,12vw,10rem)] ${GUTTER}`}>
      <div className="mb-12 flex flex-col gap-6 md:mb-16">
        <SectionLabel index={index} label="Experience" />
        <RevealWords
          as="h2"
          text={heading}
          className="display-tight text-[clamp(3rem,8.5vw,8.75rem)]"
        />
      </div>
      <ul className="border-t border-[var(--ink)]">
        {experiences.map((e, i) => (
          <li key={e.id} className="group border-b border-[var(--line)]">
            <FadeUp className="grid gap-4 py-8 md:grid-cols-12 md:gap-6 md:py-12" delay={i * 0.05}>
              <p className="num text-[0.98rem] font-medium text-[var(--ink-soft)] md:col-span-3 md:pt-2">
                {e.period}
              </p>
              <div className="md:col-span-5">
                <h3 className="font-display text-[clamp(1.6rem,2.7vw,2.6rem)] font-bold leading-[1.05] tracking-[-0.03em] transition-colors duration-500 group-hover:text-[var(--accent)]">
                  {e.role}
                </h3>
                {e.companyUrl ? (
                  <a
                    href={e.companyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="link-sweep mt-2 inline-block text-[1.02rem] font-semibold text-[var(--accent)]"
                  >
                    {e.company}
                  </a>
                ) : (
                  <p className="mt-2 text-[1.02rem] font-semibold text-[var(--accent)]">{e.company}</p>
                )}
              </div>
              <p className="text-[1.02rem] leading-relaxed text-[var(--ink-soft)] md:col-span-4 md:pt-2">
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
  index,
}: {
  heading: string;
  testimonials: PortfolioData["testimonials"];
  index: string;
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
      className={`bg-[var(--paper)] py-[clamp(6rem,12vw,10rem)] ${GUTTER}`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <div className="mb-12 flex flex-col gap-6 md:mb-16">
        <SectionLabel index={index} label="Kind words" />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <RevealWords
            as="h2"
            text={heading}
            className="display-tight text-[clamp(3rem,8.5vw,8.75rem)]"
          />
          {count > 1 && (
            <div className="mb-2 flex items-center gap-4">
              <span className="num label text-[var(--ink-soft)]">
                {pad(current + 1)} / {pad(count)}
              </span>
              {[-1, 1].map((dir) => (
                <button
                  key={dir}
                  onClick={() => go(dir)}
                  aria-label={dir < 0 ? "Previous review" : "Next review"}
                  className="grid size-12 place-items-center rounded-full border border-[var(--ink)]/20 transition-colors duration-300 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                >
                  <ArrowIcon className={`size-5 ${dir < 0 ? "-rotate-[135deg]" : "rotate-45"}`} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-1">
          <span className="font-display block text-[5rem] font-black leading-[0.6] text-[var(--accent)]">“</span>
        </div>
        <div className="min-h-[18rem] md:col-span-10" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.figure
              key={t.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            >
              <blockquote className="font-display text-[clamp(1.6rem,3.2vw,3.1rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-[var(--ink)]">
                {t.quote}
              </blockquote>
              <figcaption className="mt-10 flex items-center gap-4">
                <span className="grid size-12 place-items-center rounded-full bg-[var(--accent)] text-[0.95rem] font-bold text-white">
                  {initials(t.authorName)}
                </span>
                <span>
                  {t.authorUrl ? (
                    <a href={t.authorUrl} target="_blank" rel="noreferrer" className="link-sweep block font-semibold">
                      {t.authorName}
                    </a>
                  ) : (
                    <span className="block font-semibold">{t.authorName}</span>
                  )}
                  <span className="text-[0.95rem] text-[var(--ink-soft)]">{t.authorRole}</span>
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
          {count > 1 && (
            <div className="mt-12 flex gap-2">
              {testimonials.map((item, i) => (
                <button
                  key={item.id}
                  onClick={() => setCurrent(i)}
                  aria-label={`Show review ${i + 1}`}
                  className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-[var(--ink)]/10"
                >
                  {i === current && (
                    <motion.span
                      key={`${current}-${paused}`}
                      className="absolute inset-0 origin-left bg-[var(--accent)]"
                      initial={{ scaleX: paused ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: paused ? 0 : REVIEW_MS / 1000, ease: "linear" }}
                    />
                  )}
                  {i < current && <span className="absolute inset-0 bg-[var(--accent)]/40" />}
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

function Contact({ settings, index }: { settings: Settings; index: string }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const footerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: footerRef, offset: ["start end", "end end"] });
  const year = new Date().getFullYear();

  const socials = [
    settings.xUrl && { label: "X (Twitter)", href: settings.xUrl, Icon: XIcon },
    settings.telegramUrl && { label: "Telegram", href: settings.telegramUrl, Icon: TelegramIcon },
    settings.discordUrl && { label: "Discord", href: settings.discordUrl, Icon: DiscordIcon },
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
      toast.success("Brief sent! Ayo will follow up shortly.");
    } catch {
      toast.error("Network error sending brief. Try Telegram or X directly.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact" className="relative overflow-hidden bg-[var(--accent)] text-white">
      <div className={`pt-[clamp(6rem,12vw,10rem)] ${GUTTER}`}>
        <SectionLabel index={index} label="Contact" tone="light" />
        <RevealWords
          as="h2"
          text={settings.contactHeading}
          className="display-tight mt-6 block text-[clamp(3.5rem,11vw,11.5rem)]"
        />

        <div className="mt-14 grid gap-14 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-5">
            <FadeUp>
              <p className="max-w-[34ch] text-[1.2rem] leading-relaxed text-white/85">
                {settings.contactPrompt}
              </p>
            </FadeUp>
            {settings.contactEmail && (
              <FadeUp delay={0.1} className="mt-10">
                <span className="label text-white/60">Email</span>
                <button
                  onClick={copyEmail}
                  className="link-sweep font-display mt-2 block text-left text-[clamp(1.4rem,2.4vw,2.2rem)] font-bold tracking-[-0.03em]"
                >
                  {settings.contactEmail}
                </button>
              </FadeUp>
            )}
            {socials.length > 0 && (
              <FadeUp delay={0.15} className="mt-10">
                <ul className="border-t border-white/25">
                  {socials.map(({ label, href, Icon }) => (
                    <li key={label} className="border-b border-white/25">
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-center justify-between py-4 text-[1.05rem] font-semibold"
                      >
                        <span className="flex items-center gap-3 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-2">
                          <Icon className="size-[1.1rem]" />
                          {label}
                        </span>
                        <ArrowIcon className="size-5 transition-transform duration-500 group-hover:rotate-45" />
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
                <div className="flex min-h-[22rem] flex-col items-start justify-center gap-5 rounded-[1.75rem] bg-white/10 p-8 ring-1 ring-white/20">
                  <span className="font-display text-[2.5rem] font-bold leading-none tracking-[-0.03em]">
                    Brief received.
                  </span>
                  <p className="max-w-[36ch] text-white/80">
                    Thanks for reaching out. Ayo will get back to you shortly on the contact you shared.
                  </p>
                  <button onClick={() => setSent(false)} className="link-sweep font-semibold">
                    Send another brief
                  </button>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="grid gap-2">
                  <div className="grid gap-2 md:grid-cols-2 md:gap-8">
                    <label className="block">
                      <span className="sr-only">Your name</span>
                      <input name="name" required minLength={2} maxLength={100} placeholder="Your name" className="field" />
                    </label>
                    <label className="block">
                      <span className="sr-only">Email, X or Telegram</span>
                      <input name="contact" required minLength={3} maxLength={160} placeholder="Email, X or Telegram" className="field" />
                    </label>
                  </div>
                  <label className="block">
                    <span className="sr-only">Project or community</span>
                    <input name="projectName" maxLength={120} placeholder="Project / community name" className="field" />
                  </label>
                  <label className="block">
                    <span className="sr-only">Message</span>
                    <textarea
                      name="message"
                      required
                      minLength={10}
                      maxLength={2000}
                      rows={4}
                      placeholder="Tell me about your community and what you need"
                      className="field resize-none"
                    />
                  </label>
                  <div className="mt-8">
                    <PillButton type="submit" disabled={sending}>
                      {sending ? "Sending…" : "Send brief"}
                    </PillButton>
                  </div>
                </form>
              )}
            </FadeUp>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer ref={footerRef} className="mt-[clamp(6rem,12vw,10rem)]">
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-t border-white/25 py-6 text-[0.92rem] text-white/75 ${GUTTER}`}
        >
          <span>
            © {year} {settings.signatureText}. All rights reserved.
          </span>
          <span className="hidden md:inline">{settings.roleTitle}</span>
          <button onClick={() => scrollToTarget(0)} className="group flex items-center gap-2 font-semibold text-white">
            Back to top
            <ArrowIcon className="size-4 -rotate-45 transition-transform duration-500 group-hover:-translate-y-1" />
          </button>
        </div>
        <div className={GUTTER}>
          <FooterWordmark text={toWordmark(settings.displayName)} progress={scrollYProgress} />
        </div>
      </footer>
    </section>
  );
}

function FooterWordmark({ text, progress }: { text: string; progress: MotionValue<number> }) {
  const y = useTransform(progress, [0, 1], ["35%", "0%"]);
  const reduce = useReducedMotion();
  const { containerRef, textRef, ready } = useFitText<HTMLSpanElement, HTMLDivElement>([text]);
  return (
    <div ref={containerRef} className="overflow-hidden" aria-hidden>
      <motion.span
        ref={textRef}
        style={{ y: reduce ? 0 : y, visibility: ready ? "visible" : "hidden" }}
        className="wordmark inline-block whitespace-nowrap text-[30vw]"
      >
        {text}
      </motion.span>
    </div>
  );
}
