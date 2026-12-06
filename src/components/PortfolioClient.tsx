"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Menu,
  Minus,
  Pause,
  Play,
  Plus,
  Send,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { PortfolioData, ProjectItem } from "@/lib/types";
import { cn, safeHref } from "@/lib/utils";
import { FluidCobaltCanvas } from "./FluidCobaltCanvas";
import {
  LiveStatusClock,
  Magnetic,
  ScrollScrubQuote,
  SlotRollText,
  VelocityRibbon,
} from "./KineticElements";
import { BrandAccentProvider } from "./ThemeProvider";

const EXPO_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Character-staggered kinetic headline line for the opening Awwwards hero.
 */
function KineticDisplayLine({
  text,
  delayOffset = 0,
  className = "",
}: {
  text: string;
  delayOffset?: number;
  className?: string;
}) {
  const chars = Array.from(text);
  return (
    <span className={cn("inline-flex whitespace-nowrap overflow-hidden", className)}>
      {chars.map((char, idx) => (
        <motion.span
          key={`${char}-${idx}`}
          initial={{ y: "108%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{
            duration: 0.72,
            delay: delayOffset + idx * 0.032,
            ease: EXPO_OUT,
          }}
          className="inline-block will-change-transform"
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * Editorial project showcase card with clip-path curtain reveal and pointer-following magnetic VIEW pill.
 */
function EditorialProjectCard({
  project,
  featured = false,
}: {
  project: ProjectItem;
  featured?: boolean;
}) {
  const href = safeHref(project.url);
  const isExternal = href.startsWith("http");
  const cardRef = useRef<HTMLAnchorElement | null>(null);
  const [hovering, setHovering] = useState(false);

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const smoothX = useSpring(cursorX, { stiffness: 320, damping: 28 });
  const smoothY = useSpring(cursorY, { stiffness: 320, damping: 28 });

  function handlePointerMove(e: React.PointerEvent<HTMLAnchorElement>) {
    if (e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cursorX.set(e.clientX - rect.left);
    cursorY.set(e.clientY - rect.top);
  }

  return (
    <motion.a
      ref={cardRef}
      layout
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") {
          handlePointerMove(e);
          setHovering(true);
        }
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHovering(false)}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: EXPO_OUT }}
      className={cn(
        "group relative block overflow-hidden border-b border-[var(--border)] pb-6",
        featured ? "md:col-span-2" : "md:col-span-1"
      )}
    >
      <motion.div
        initial={{ clipPath: "inset(10% 0% 0% 0%)" }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: EXPO_OUT }}
        className={cn(
          "relative w-full overflow-hidden rounded-[22px] bg-[var(--navy)]",
          featured ? "aspect-[16/9] md:aspect-[21/9]" : "aspect-[4/3]"
        )}
      >
        <img
          src={project.imageUrl}
          alt={project.name}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />

        {/* Pointer-following cobalt cursor pill (desktop hover only) */}
        <motion.span
          style={{ x: smoothX, y: smoothY }}
          animate={{
            opacity: hovering ? 1 : 0,
            scale: hovering ? 1 : 0.6,
          }}
          transition={{ duration: 0.2, ease: EXPO_OUT }}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold tracking-[0.06em] text-white uppercase shadow-[0_12px_30px_rgba(0,71,255,0.4)] md:inline-flex"
        >
          <span>View</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.25} />
        </motion.span>
      </motion.div>

      <div className="mt-5 flex items-end justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl leading-tight font-bold tracking-[-0.03em] text-[var(--ink)] transition-colors duration-200 group-hover:text-[var(--accent)] sm:text-[1.75rem]">
            {project.name}
          </h3>
          <p className="mt-1 text-sm font-medium text-[var(--ink-secondary)]">
            {project.role}
            {project.category ? ` — ${project.category}` : ""}
          </p>
        </div>
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--ink)] transition-[background-color,border-color,color,transform] duration-300 group-hover:rotate-45 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </span>
      </div>
    </motion.a>
  );
}

function PortfolioContent({ data }: { data: PortfolioData }) {
  const { settings, skills, projects, experiences, metrics, testimonials } = data;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openSkillId, setOpenSkillId] = useState<number | null>(
    skills[0]?.id ?? null
  );
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);
  const [reviewDir, setReviewDir] = useState(1);

  // Contact form state
  const formHeadingId = useId();
  const [senderName, setSenderName] = useState("");
  const [senderContact, setSenderContact] = useState("");
  const [projectName, setProjectName] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Global scroll progress bar
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const navItems = [
    { label: "About", href: "#about", show: true },
    {
      label: "Communities",
      href: "#projects",
      show: settings.showProjects && projects.length > 0,
    },
    {
      label: "Experience",
      href: "#experience",
      show: settings.showExperience && experiences.length > 0,
    },
    {
      label: "Reviews",
      href: "#reviews",
      show: settings.showReviews && testimonials.length > 0,
    },
  ].filter((item) => item.show);

  const projectCategories = useMemo(() => {
    const unique = Array.from(
      new Set(projects.map((p) => p.category.trim()).filter(Boolean))
    );
    return unique.length > 1 ? ["All", ...unique] : [];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return projects;
    return projects.filter((p) => p.category.trim() === activeCategory);
  }, [projects, activeCategory]);

  const marqueeWords =
    settings.marqueeWords.length >= 2
      ? settings.marqueeWords
      : ["MODERATION", "ENGAGEMENT", "SECURITY", "GROWTH"];

  const socialChannels = [
    { short: "X", full: "X / Twitter", url: settings.xUrl },
    { short: "TG", full: "Telegram", url: settings.telegramUrl },
    { short: "DC", full: "Discord", url: settings.discordUrl },
  ].filter((s) => s.url && s.url.trim().length > 0);

  const safeReviewIdx =
    testimonials.length > 0 ? activeReviewIdx % testimonials.length : 0;
  const activeReview = testimonials[safeReviewIdx];

  function stepReview(delta: number) {
    if (testimonials.length <= 1) return;
    setReviewDir(delta);
    setActiveReviewIdx(
      (prev) => (prev + delta + testimonials.length) % testimonials.length
    );
  }

  async function handleInquirySubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    if (senderName.trim().length < 2) {
      setFormError("Please enter your name.");
      return;
    }
    if (senderContact.trim().length < 3) {
      setFormError("Please provide an email address, X handle, or Telegram handle.");
      return;
    }
    if (message.trim().length < 10) {
      setFormError("Please share a few details about your community or role.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: senderName.trim(),
          contact: senderContact.trim(),
          projectName: projectName.trim(),
          message: message.trim(),
          website: honeypot,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || "Could not send message.");
      }
      setSubmitted(true);
      setSenderName("");
      setSenderContact("");
      setProjectName("");
      setMessage("");
      toast.success("Brief delivered to Ayo.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not send message.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div id="top" className="min-h-dvh bg-[var(--bg)] text-[var(--ink)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Razor-Thin Cobalt Scroll Progress Line */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 right-0 left-0 z-50 h-[3px] origin-left bg-[var(--accent)]"
        aria-hidden="true"
      />

      {/* ARCHITECTURAL TOP BAR (ZERO ADMIN/CMS LINKS) */}
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-[background-color,border-color,backdrop-filter] duration-200",
          scrolled
            ? "border-b border-[var(--border)] bg-white/88 backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        )}
      >
        <div className="mx-auto flex h-20 max-w-[1360px] items-center justify-between px-5 sm:px-10">
          <div className="flex items-center gap-5">
            <a
              href="#top"
              className="font-display inline-flex min-h-[44px] items-center text-[1.25rem] font-extrabold tracking-[-0.04em] text-[var(--ink)]"
            >
              <span>{settings.displayName}</span>
            </a>
            <LiveStatusClock />
          </div>

          {/* Desktop Kinetic Slot-Roll Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="py-2 text-sm font-semibold tracking-[-0.01em] text-[var(--ink)]"
              >
                <SlotRollText text={item.label} />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Magnetic className="hidden md:inline-flex">
              <a
                href="#contact"
                className="group relative inline-flex min-h-[44px] items-center gap-2 overflow-hidden rounded-full bg-[var(--ink)] px-6 text-sm font-semibold text-white transition-colors duration-300 hover:bg-[var(--accent)]"
              >
                <span>{settings.heroCtaLabel}</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="cobalt-mobile-curtain"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-white text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] md:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* FULL-SCREEN INTERNATIONAL COBALT CURTAIN MENU (MOBILE — ZERO ADMIN LINKS) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="cobalt-mobile-curtain"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.45, ease: EXPO_OUT }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--accent)] px-6 py-6 text-white md:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-extrabold tracking-[-0.04em]">
                {settings.displayName}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white"
              >
                <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="my-auto flex flex-col gap-4">
              {navItems.map((item, idx) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 + idx * 0.05, duration: 0.4, ease: EXPO_OUT }}
                  className="font-display text-[1.85rem] leading-[1.15] font-extrabold tracking-[-0.03em] text-white"
                >
                  {item.label}
                </motion.a>
              ))}
              <motion.a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.4, ease: EXPO_OUT }}
                className="font-display mt-2 inline-flex items-center gap-2 text-[1.85rem] leading-[1.15] font-extrabold tracking-[-0.03em] text-white/85"
              >
                <span>{settings.heroCtaLabel}</span>
                <ArrowUpRight className="h-6 w-6" strokeWidth={2.2} />
              </motion.a>
            </nav>

            <div className="flex flex-wrap gap-4 border-t border-white/20 pt-5 text-sm font-medium text-white/80">
              {socialChannels.map((ch) => (
                <a
                  key={ch.short}
                  href={safeHref(ch.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  {ch.full}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="main-content">
        {/* 1. FULL-VIEWPORT AWWWARDS MONUMENTAL POSTER HERO */}
        <section className="relative flex min-h-[calc(100dvh-5rem)] flex-col justify-between overflow-hidden bg-[var(--bg)] pt-4 pb-8 sm:pt-8 sm:pb-10">
          <FluidCobaltCanvas />

          <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-center px-5 py-6 sm:px-10">
            {/* Monumental Edge-to-Edge Kinetic Type with Inline Sculptural Portrait */}
            <h1 className="font-display select-none">
              <span className="block text-[clamp(2.35rem,8.4vw,7.4rem)] leading-[0.94] font-extrabold tracking-[-0.04em] text-[var(--ink)] uppercase">
                <KineticDisplayLine text={settings.heroLine1} delayOffset={0.05} />
              </span>

              <span className="mt-2 flex items-center gap-4 sm:mt-3 sm:flex-nowrap sm:gap-7">
                {/* Inline Sculptural Portrait Pill (Desktop & Tablet) */}
                <motion.span
                  initial={{ scale: 0.84, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.78, delay: 0.24, ease: EXPO_OUT }}
                  className="hidden h-[clamp(58px,7.2vw,108px)] w-[clamp(110px,13.5vw,200px)] shrink-0 overflow-hidden rounded-full border-2 border-[var(--accent)]/25 bg-[var(--navy)] shadow-[0_24px_54px_rgba(0,71,255,0.2)] sm:inline-block"
                >
                  <img
                    src={settings.portraitUrl}
                    alt={`${settings.displayName}, ${settings.roleTitle}`}
                    fetchPriority="high"
                    className="h-full w-full object-cover object-[center_20%] transition-transform duration-700 hover:scale-105"
                  />
                </motion.span>

                <span className="block text-[clamp(2.35rem,8.4vw,7.4rem)] leading-[0.94] font-extrabold tracking-[-0.04em] text-[var(--accent)] uppercase">
                  <KineticDisplayLine text={settings.heroLine2} delayOffset={0.22} />
                </span>
              </span>
            </h1>

            {/* Mobile-only clean architectural portrait frame (zero text overlap) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.28, ease: EXPO_OUT }}
              className="mt-7 overflow-hidden rounded-[22px] border border-[var(--border)] bg-[var(--navy)] shadow-[0_20px_48px_rgba(0,71,255,0.16)] sm:hidden"
            >
              <div className="aspect-[16/11] w-full overflow-hidden">
                <img
                  src={settings.portraitUrl}
                  alt={`${settings.displayName}, ${settings.roleTitle}`}
                  fetchPriority="high"
                  className="h-full w-full object-cover object-[center_18%]"
                />
              </div>
            </motion.div>
          </div>

          {/* Editorial Bottom Horizon Rail */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.36, ease: EXPO_OUT }}
            className="relative z-10 mx-auto w-full max-w-[1360px] px-5 sm:px-10"
          >
            <div className="grid grid-cols-1 items-end gap-6 border-t border-[var(--border)] pt-6 lg:grid-cols-12">
              <p className="max-w-[46ch] text-[1rem] leading-[1.68] text-[var(--ink-secondary)] sm:text-[1.0625rem] lg:col-span-5">
                {settings.heroIntro}
              </p>

              <div className="flex flex-col gap-1 text-sm lg:col-span-3">
                <span className="font-semibold text-[var(--ink)]">
                  {settings.roleTitle}
                </span>
                <span className="text-[var(--ink-secondary)]">
                  {settings.location} · {settings.availabilityText}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 lg:col-span-4 lg:justify-end">
                <Magnetic>
                  <a
                    href="#contact"
                    className="group inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-[var(--accent)] px-7 text-[0.9375rem] font-semibold text-white shadow-[0_14px_34px_rgba(0,71,255,0.28)] transition-colors duration-200 hover:bg-[var(--cobalt-dark)]"
                  >
                    <span>{settings.heroCtaLabel}</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </a>
                </Magnetic>

                {settings.xUrl && (
                  <a
                    href={safeHref(settings.xUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1 px-2 text-sm font-semibold text-[var(--ink)]"
                  >
                    <SlotRollText text={settings.handle} />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </section>

        {/* 2. FULL-BLEED INTERNATIONAL COBALT STATEMENT BAND (SCROLL-SCRUBBED ILLUMINATION) */}
        <section
          id="about"
          className="bg-[var(--accent)] py-24 text-white sm:py-32"
        >
          <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
            <ScrollScrubQuote
              text={settings.aboutPullQuote}
              className="font-display max-w-[24ch] text-[clamp(2rem,5.2vw,4.5rem)] leading-[1.06] font-extrabold tracking-[-0.035em] text-white"
            />

            <div className="mt-16 grid grid-cols-1 gap-12 border-t border-white/20 pt-12 lg:grid-cols-12">
              <div className="space-y-4 text-[1.0625rem] leading-[1.8] text-white/85 lg:col-span-6">
                {settings.aboutBio
                  .split(/\n+/)
                  .filter(Boolean)
                  .map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
              </div>

              {settings.showMetrics && metrics.length > 0 && (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-6 lg:items-start">
                  {metrics.map((metric, idx) => (
                    <motion.div
                      key={metric.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.5, delay: idx * 0.08, ease: EXPO_OUT }}
                      className="min-w-0 border-t border-white/25 pt-5"
                    >
                      <span className="font-display tabular-nums block whitespace-nowrap text-[clamp(1.65rem,2.2vw,2.2rem)] leading-none font-extrabold tracking-[-0.03em] text-white">
                        {metric.value}
                      </span>
                      <span className="mt-2.5 block text-sm font-medium text-white/75">
                        {metric.label}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE COBALT-WIPE CAPABILITIES INDEX (PURE WHITE) */}
        {skills.length > 0 && (
          <section className="bg-[var(--bg)] py-24 sm:py-32">
            <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
              <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[0.98] font-extrabold tracking-[-0.04em] text-[var(--ink)]">
                  Core capabilities
                </h2>
                <p className="max-w-[40ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Select any discipline to inspect how Ayo structures security, culture, and daily moderation operations.
                </p>
              </div>

              <div className="border-t border-[var(--border-strong)]">
                {skills.map((skill, idx) => {
                  const isOpen = openSkillId === skill.id;
                  return (
                    <div
                      key={skill.id}
                      className="group/row relative overflow-hidden border-b border-[var(--border-strong)]"
                    >
                      {/* Full-width Cobalt Wipe Background on Hover or Open */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute inset-0 origin-bottom bg-[var(--accent)] transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]",
                          isOpen
                            ? "scale-y-100"
                            : "scale-y-0 group-hover/row:scale-y-100"
                        )}
                      />

                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenSkillId((curr) =>
                            curr === skill.id ? null : skill.id
                          )
                        }
                        className={cn(
                          "relative z-10 flex w-full items-center justify-between gap-6 px-3 py-7 text-left transition-colors duration-300 sm:px-6 sm:py-9",
                          isOpen
                            ? "text-white"
                            : "text-[var(--ink)] group-hover/row:text-white"
                        )}
                      >
                        <div className="flex items-baseline gap-5 sm:gap-8">
                          <span className="tabular-nums text-sm font-semibold opacity-55">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="font-display text-[clamp(1.5rem,3.6vw,3rem)] leading-none font-extrabold tracking-[-0.03em]">
                            {skill.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-5 sm:gap-8">
                          <span className="font-display tabular-nums text-[clamp(1.35rem,2.6vw,2.25rem)] font-bold opacity-85">
                            {skill.percentage}%
                          </span>
                          <span
                            className={cn(
                              "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors",
                              isOpen
                                ? "border-white/35 bg-white/15 text-white"
                                : "border-current/25 group-hover/row:border-white/35"
                            )}
                          >
                            {isOpen ? (
                              <Minus className="h-4 w-4" strokeWidth={2} />
                            ) : (
                              <Plus className="h-4 w-4" strokeWidth={2} />
                            )}
                          </span>
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.34, ease: EXPO_OUT }}
                            className="relative z-10 overflow-hidden"
                          >
                            <div className="px-3 pt-0 pb-8 pl-11 text-base leading-[1.75] text-white/90 sm:px-6 sm:pl-20 sm:text-lg">
                              <p className="max-w-[60ch]">{skill.description}</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 4. ASYMMETRIC EDITORIAL COMMUNITIES SHOWCASE */}
        {settings.showProjects && projects.length > 0 && (
          <section
            id="projects"
            className="bg-[var(--surface)] py-24 sm:py-32"
          >
            <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
              <div className="mb-12 flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
                <h2 className="font-display shrink-0 text-[clamp(2rem,4vw,3.25rem)] leading-[0.98] font-extrabold tracking-[-0.04em] text-[var(--ink)]">
                  Selected communities
                </h2>

                {projectCategories.length > 0 && (
                  <div
                    role="tablist"
                    aria-label="Filter communities by category"
                    className="flex flex-wrap gap-1.5"
                  >
                    {projectCategories.map((cat) => {
                      const isActive = activeCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveCategory(cat)}
                          className={cn(
                            "relative min-h-[40px] whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors sm:text-sm",
                            isActive
                              ? "text-white"
                              : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                          )}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="awwwards-filter-pill"
                              transition={{ type: "spring", stiffness: 400, damping: 32 }}
                              className="absolute inset-0 rounded-full bg-[var(--accent)]"
                            />
                          )}
                          <span className="relative z-10">{cat}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <motion.div layout className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project, idx) => (
                    <EditorialProjectCard
                      key={project.id}
                      project={project}
                      featured={
                        activeCategory === "All" &&
                        idx === 0 &&
                        filteredProjects.length % 2 === 1 &&
                        filteredProjects.length >= 3
                      }
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            </div>
          </section>
        )}

        {/* 5. SCROLL-VELOCITY DUAL-RIBBON KINETIC MARQUEE */}
        {settings.showMarquee && (
          <section
            aria-label="Operational principles"
            className="overflow-hidden border-y border-[var(--border)] bg-white py-10"
          >
            <VelocityRibbon
              words={marqueeWords}
              baseVelocity={-34}
              paused={marqueePaused}
              className="py-2"
              itemClassName="font-display text-[clamp(3.25rem,8vw,6.75rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-[var(--ink)] uppercase"
              dotClassName="bg-[var(--accent)]"
            />
            <div className="mt-3 bg-[var(--accent)] py-4">
              <VelocityRibbon
                words={[...marqueeWords].reverse()}
                baseVelocity={30}
                paused={marqueePaused}
                itemClassName="font-display text-[clamp(2.5rem,6.5vw,5.25rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-white uppercase"
                dotClassName="bg-white/55"
              />
            </div>

            <div className="mx-auto mt-5 flex max-w-[1360px] justify-end px-5 sm:px-10">
              <button
                type="button"
                onClick={() => setMarqueePaused((p) => !p)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--border-strong)] px-4 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {marqueePaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    <span>Play motion</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    <span>Pause motion</span>
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* 6. DEEP ULTRAMARINE EXPERIENCE LEDGER */}
        {settings.showExperience && experiences.length > 0 && (
          <section
            id="experience"
            className="bg-[var(--navy)] py-24 text-white sm:py-32"
          >
            <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
              <div className="mb-14 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[0.98] font-extrabold tracking-[-0.04em] text-white">
                  Experience ledger
                </h2>
                <p className="max-w-[40ch] text-sm leading-relaxed text-[#9DB8F3]">
                  Track record across Solana DeFi, onchain token communities, AI protocols, and creator collectives.
                </p>
              </div>

              <div className="border-t border-white/15">
                {experiences.map((exp, idx) => {
                  const companyHref = exp.companyUrl ? safeHref(exp.companyUrl) : "";
                  return (
                    <motion.article
                      key={exp.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.5, delay: idx * 0.05, ease: EXPO_OUT }}
                      className="group grid grid-cols-1 gap-4 border-b border-white/15 py-8 transition-colors duration-200 hover:border-[#4C82FF] md:grid-cols-12 md:gap-8 sm:py-10"
                    >
                      <div className="md:col-span-3">
                        <span className="tabular-nums text-sm font-semibold text-[#7AA8FF]">
                          {exp.period}
                        </span>
                      </div>

                      <div className="md:col-span-4">
                        <h3 className="font-display text-xl leading-snug font-bold tracking-[-0.025em] text-white transition-transform duration-300 group-hover:translate-x-1.5 sm:text-2xl">
                          {exp.role}
                        </h3>
                        {companyHref && companyHref !== "#" ? (
                          <a
                            href={companyHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex items-center gap-1 text-sm font-medium text-white/70 transition-colors hover:text-white"
                          >
                            <span>{exp.company}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </a>
                        ) : (
                          <p className="mt-1.5 text-sm font-medium text-white/70">
                            {exp.company}
                          </p>
                        )}
                      </div>

                      <div className="md:col-span-5">
                        <p className="text-[0.96875rem] leading-[1.78] text-white/75">
                          {exp.description}
                        </p>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 7. INTERACTIVE EDITORIAL ENDORSEMENTS SPOTLIGHT STAGE */}
        {settings.showReviews && testimonials.length > 0 && activeReview && (
          <section
            id="reviews"
            className="bg-[var(--bg)] py-24 sm:py-32"
          >
            <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
              <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--border)] pb-8">
                <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[0.98] font-extrabold tracking-[-0.04em] text-[var(--ink)]">
                  Endorsements
                </h2>

                {testimonials.length > 1 && (
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums text-sm font-semibold text-[var(--ink-secondary)]">
                      {String(safeReviewIdx + 1).padStart(2, "0")} /{" "}
                      {String(testimonials.length).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepReview(-1)}
                      aria-label="Previous endorsement"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepReview(1)}
                      aria-label="Next endorsement"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                    >
                      <ArrowRight className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>
                )}
              </div>

              <div className="relative mt-12 min-h-[260px] sm:mt-16">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeReview.id}
                    initial={{ opacity: 0, x: reviewDir * 28, filter: "blur(6px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, x: reviewDir * -28, filter: "blur(6px)" }}
                    transition={{ duration: 0.42, ease: EXPO_OUT }}
                  >
                    <blockquote className="font-display max-w-[30ch] text-[clamp(1.5rem,3.4vw,2.75rem)] leading-[1.24] font-bold tracking-[-0.025em] text-[var(--ink)]">
                      &ldquo;{activeReview.quote}&rdquo;
                    </blockquote>

                    <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        {activeReview.authorUrl ? (
                          <a
                            href={safeHref(activeReview.authorUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-display inline-flex items-center gap-1.5 text-xl font-bold text-[var(--accent)] hover:underline"
                          >
                            <span>{activeReview.authorName}</span>
                            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                          </a>
                        ) : (
                          <p className="font-display text-xl font-bold text-[var(--ink)]">
                            {activeReview.authorName}
                          </p>
                        )}
                        <p className="mt-0.5 text-sm font-medium text-[var(--ink-secondary)]">
                          {activeReview.authorRole}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </section>
        )}

        {/* 8. MONUMENTAL CONTACT FINALE */}
        <section
          id="contact"
          className="border-t border-[var(--border)] bg-[var(--surface)] py-24 sm:py-32"
        >
          <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-10 lg:col-span-6">
                <div>
                  <h2 className="font-display text-[clamp(2rem,3.9vw,3.35rem)] leading-[0.98] font-extrabold tracking-[-0.04em] text-[var(--ink)] uppercase">
                    <span className="block">Let&apos;s build</span>
                    <span className="block text-[var(--accent)]">your community</span>
                  </h2>

                  <p className="mt-6 max-w-[44ch] text-base leading-[1.75] text-[var(--ink-secondary)] sm:text-lg">
                    {settings.contactPrompt}
                  </p>

                  {settings.contactEmail && (
                    <div className="mt-8">
                      <Magnetic>
                        <a
                          href={`mailto:${settings.contactEmail}`}
                          className="font-display inline-flex items-center gap-2 break-all text-2xl font-extrabold tracking-[-0.025em] text-[var(--accent)] underline decoration-[var(--accent)]/35 decoration-2 underline-offset-8 transition-colors hover:decoration-[var(--accent)] sm:text-3xl"
                        >
                          <span>{settings.contactEmail}</span>
                          <ArrowUpRight className="h-6 w-6 shrink-0" strokeWidth={2.2} />
                        </a>
                      </Magnetic>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-6 border-t border-[var(--border)] pt-6">
                  {socialChannels.map((ch) => (
                    <a
                      key={ch.short}
                      href={safeHref(ch.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--ink)]"
                    >
                      <SlotRollText text={ch.full} />
                      <ArrowUpRight className="h-4 w-4 text-[var(--accent)]" strokeWidth={2} />
                    </a>
                  ))}
                </div>
              </div>

              {settings.showContactForm && (
                <div className="lg:col-span-6">
                  <form
                    onSubmit={handleInquirySubmit}
                    aria-labelledby={formHeadingId}
                    noValidate
                    className="rounded-[26px] border border-[var(--border)] bg-white p-7 shadow-[0_24px_64px_rgba(4,13,38,0.06)] sm:p-10"
                  >
                    <h3
                      id={formHeadingId}
                      className="font-display text-2xl font-bold tracking-[-0.025em] text-[var(--ink)]"
                    >
                      Send a moderation brief
                    </h3>

                    {/* Anti-spam honeypot */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="contact-website">Website</label>
                      <input
                        id="contact-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="inquiry-name"
                          className="text-xs font-bold tracking-[0.04em] text-[var(--ink-secondary)] uppercase"
                        >
                          Your name
                        </label>
                        <input
                          id="inquiry-name"
                          name="name"
                          type="text"
                          required
                          autoComplete="name"
                          value={senderName}
                          onChange={(e) => {
                            setSenderName(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="Alex Chen"
                          className="min-h-[48px] w-full border-b-2 border-[var(--border)] bg-transparent px-1 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="inquiry-contact"
                          className="text-xs font-bold tracking-[0.04em] text-[var(--ink-secondary)] uppercase"
                        >
                          Email, X, or Telegram
                        </label>
                        <input
                          id="inquiry-contact"
                          name="contact"
                          type="text"
                          required
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={senderContact}
                          onChange={(e) => {
                            setSenderContact(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="@handle or email"
                          className="min-h-[48px] w-full border-b-2 border-[var(--border)] bg-transparent px-1 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col gap-1.5">
                      <label
                        htmlFor="inquiry-project"
                        className="text-xs font-bold tracking-[0.04em] text-[var(--ink-secondary)] uppercase"
                      >
                        Project or community (optional)
                      </label>
                      <input
                        id="inquiry-project"
                        name="projectName"
                        type="text"
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        placeholder="Protocol, DAO, or ecosystem name"
                        className="min-h-[48px] w-full border-b-2 border-[var(--border)] bg-transparent px-1 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>

                    <div className="mt-6 flex flex-col gap-1.5">
                      <label
                        htmlFor="inquiry-message"
                        className="text-xs font-bold tracking-[0.04em] text-[var(--ink-secondary)] uppercase"
                      >
                        How can Ayo help?
                      </label>
                      <textarea
                        id="inquiry-message"
                        name="message"
                        required
                        rows={4}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="Share your channels (Discord/Telegram), coverage hours, and goals."
                        className="w-full border-b-2 border-[var(--border)] bg-transparent px-1 py-3 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>

                    <div aria-live="polite" className="mt-5 min-h-[24px]">
                      {formError && (
                        <p role="alert" className="text-sm font-semibold text-red-600">
                          {formError}
                        </p>
                      )}
                      {submitted && !formError && (
                        <p className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
                          <Check className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                          <span>Brief received. Ayo will respond shortly.</span>
                        </p>
                      )}
                    </div>

                    <div className="mt-4">
                      <Magnetic>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-[var(--accent)] px-8 text-[0.9375rem] font-semibold text-white shadow-[0_12px_28px_rgba(0,71,255,0.26)] transition-colors hover:bg-[var(--cobalt-dark)] disabled:opacity-60"
                        >
                          <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          <span>{submitting ? "Sending..." : "Send brief"}</span>
                        </button>
                      </Magnetic>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* CLEAN ULTRAMARINE FOOTER — ZERO ADMIN / CMS LINKS */}
      <footer className="bg-[var(--navy)] text-white">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-6 px-5 py-10 sm:flex-row sm:px-10">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl font-extrabold tracking-[-0.04em]">
              {settings.displayName}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span className="text-sm text-white/60">
              © {new Date().getFullYear()} · {settings.handle}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-white/80">
            {socialChannels.map((ch) => (
              <a
                key={ch.short}
                href={safeHref(ch.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                <SlotRollText text={ch.full} hoverColorClass="text-[#7AA8FF]" />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PortfolioClient({ data }: { data: PortfolioData }) {
  return (
    <BrandAccentProvider accentColor={data.settings.accentLight || "#0047FF"}>
      <PortfolioContent data={data} />
    </BrandAccentProvider>
  );
}
