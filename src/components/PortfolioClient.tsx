"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Menu,
  Pause,
  Play,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { PortfolioData } from "@/lib/types";
import { cn, safeHref } from "@/lib/utils";
import { BrandWordmark } from "./SignatureLogo";
import { BrandAccentProvider } from "./ThemeProvider";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

function SectionHeading({
  title,
  subtitle,
  id,
  inverted = false,
}: {
  title: string;
  subtitle?: string;
  id?: string;
  inverted?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className="mb-12 flex flex-col gap-3 sm:mb-14 md:flex-row md:items-end md:justify-between"
    >
      <div className="flex items-center gap-4">
        <span
          className={cn(
            "h-8 w-1.5 rounded-full",
            inverted ? "bg-white" : "bg-[var(--accent)]"
          )}
          aria-hidden="true"
        />
        <h2
          id={id}
          className={cn(
            "font-display text-[2rem] leading-[1.05] font-extrabold tracking-[-0.03em] sm:text-[2.65rem]",
            inverted ? "text-white" : "text-[var(--ink)]"
          )}
        >
          {title.charAt(0).toUpperCase() + title.slice(1).toLowerCase()}
        </h2>
      </div>
      {subtitle && (
        <p
          className={cn(
            "max-w-[42ch] text-sm leading-relaxed sm:text-[0.9375rem]",
            inverted ? "text-white/75" : "text-[var(--ink-secondary)]"
          )}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

function PortfolioContent({ data }: { data: PortfolioData }) {
  const { settings, skills, projects, experiences, metrics, testimonials } = data;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("All");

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

  // Scroll-linked motion hooks
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const portraitY = useTransform(heroScroll, [0, 1], [0, 42]);

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: timelineScroll } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 70%"],
  });
  const timelineScaleY = useSpring(timelineScroll, {
    stiffness: 180,
    damping: 28,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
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
  const repeatedWords = [
    ...marqueeWords,
    ...marqueeWords,
    ...marqueeWords,
    ...marqueeWords,
  ];

  const socialChannels = [
    { short: "X", full: "X / Twitter", handle: settings.handle, url: settings.xUrl },
    { short: "TG", full: "Telegram", handle: "t.me/ayoonchain", url: settings.telegramUrl },
    { short: "DC", full: "Discord", handle: "Discord", url: settings.discordUrl },
  ].filter((s) => s.url && s.url.trim().length > 0);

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
      toast.success("Brief sent to Ayo.");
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

      {/* Top Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 right-0 left-0 z-50 h-[3px] origin-left bg-[var(--accent)]"
        aria-hidden="true"
      />

      {/* Floating Blue & White Header (Zero CMS/Admin Links) */}
      <header className="sticky top-0 z-40 w-full px-4 pt-4 sm:px-6">
        <div
          className={cn(
            "mx-auto flex h-16 max-w-[1120px] items-center justify-between rounded-2xl px-4 transition-[background-color,border-color,box-shadow] duration-200 sm:px-6",
            scrolled
              ? "border border-[var(--border)] bg-white/92 shadow-[0_12px_36px_rgba(9,19,43,0.08)] backdrop-blur-md"
              : "border border-transparent bg-white/75 backdrop-blur-sm"
          )}
        >
          <a
            href="#top"
            className="inline-flex min-h-[44px] items-center"
            aria-label={`${settings.displayName} home`}
          >
            <BrandWordmark label={settings.displayName} />
          </a>

          {/* Desktop Inline Navigation with Spring Hover Pill */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 md:flex"
            onMouseLeave={() => setHoveredNav(null)}
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onMouseEnter={() => setHoveredNav(item.href)}
                className="relative inline-flex min-h-[40px] items-center rounded-xl px-4 text-sm font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--accent)]"
              >
                {hoveredNav === item.href && (
                  <motion.span
                    layoutId="nav-hover-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-[var(--surface-strong)]"
                  />
                )}
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <motion.a
              href="#contact"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="hidden min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(15,82,238,0.22)] transition-colors hover:bg-[var(--accent-hover)] md:inline-flex"
            >
              <span>{settings.heroCtaLabel}</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </motion.a>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Animated Mobile Navigation Sheet (Zero Admin Links) */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="mx-auto mt-2 max-w-[1120px] rounded-2xl border border-[var(--border)] bg-white p-4 shadow-[0_20px_50px_rgba(9,19,43,0.12)] md:hidden"
            >
              <ul className="flex flex-col gap-1">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[46px] items-center rounded-xl px-4 text-base font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--accent)]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-white"
              >
                <span>{settings.heroCtaLabel}</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </a>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="main-content">
        {/* ASYMMETRIC ARCHITECTURAL BLUE & WHITE HERO */}
        <section
          ref={heroRef}
          className="blueprint-grid relative overflow-hidden pt-10 pb-20 sm:pt-14 sm:pb-28"
        >
          {/* Soft radial white fade so the blueprint grid dissolves cleanly */}
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#ffffff_88%)]"
            aria-hidden="true"
          />

          <div className="relative mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-12 px-5 sm:px-6 lg:grid-cols-12 lg:gap-10">
            {/* Left Typography & Action Column */}
            <div className="lg:col-span-7">
              <h1 className="font-display text-[clamp(3.35rem,9vw,6.25rem)] leading-[0.94] font-extrabold tracking-[-0.04em] uppercase">
                <span className="block overflow-hidden">
                  <motion.span
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.65, ease: EASE_OUT }}
                    className="block text-[var(--ink)]"
                  >
                    {settings.heroLine1}
                  </motion.span>
                </span>
                <span className="block overflow-hidden">
                  <motion.span
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.7, delay: 0.08, ease: EASE_OUT }}
                    className="block text-[var(--accent)]"
                  >
                    {settings.heroLine2}
                  </motion.span>
                </span>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.18, ease: EASE_OUT }}
                className="mt-6 max-w-[48ch] text-[1.0625rem] leading-[1.7] text-[var(--ink-secondary)] sm:text-[1.1875rem]"
              >
                {settings.heroIntro}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.26, ease: EASE_OUT }}
                className="mt-9 flex flex-wrap items-center gap-4"
              >
                <motion.a
                  href="#contact"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="group inline-flex min-h-[52px] items-center gap-2.5 rounded-xl bg-[var(--accent)] px-7 text-[0.9375rem] font-semibold text-white shadow-[0_12px_28px_rgba(15,82,238,0.26)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <span>{settings.heroCtaLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </motion.a>

                <div className="flex items-center gap-2">
                  {settings.xUrl && (
                    <a
                      href={safeHref(settings.xUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[52px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-white px-4 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <span>{settings.handle}</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}
                  {settings.telegramUrl && (
                    <a
                      href={safeHref(settings.telegramUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[52px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-white px-4 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <span>Telegram</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </motion.div>

              {settings.availabilityText && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.36 }}
                  className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-secondary)]"
                >
                  <ShieldCheck
                    className="h-4 w-4 text-[var(--accent)]"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>{settings.availabilityText}</span>
                </motion.p>
              )}
            </div>

            {/* Right Parallax Studio Portrait Frame */}
            <motion.div
              style={{ y: portraitY }}
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.14, ease: EASE_OUT }}
              className="mx-auto w-full max-w-[420px] lg:col-span-5 lg:max-w-none"
            >
              <div className="relative overflow-hidden rounded-[28px] border border-[var(--border-strong)] bg-[var(--navy)] shadow-[0_32px_72px_rgba(8,27,75,0.18)]">
                <div className="aspect-[4/4.85] w-full overflow-hidden">
                  <img
                    src={settings.portraitUrl}
                    alt={`${settings.displayName}, ${settings.roleTitle}`}
                    fetchPriority="high"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-[var(--navy)] px-6 py-4 text-white">
                  <div>
                    <p className="font-display text-base font-bold tracking-[-0.02em]">
                      {settings.displayName}
                    </p>
                    <p className="text-xs text-white/70">
                      {settings.roleTitle}
                    </p>
                  </div>
                  {settings.location && (
                    <span className="text-right text-xs font-medium text-[#93B8FF]">
                      {settings.location}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* DEEP ROYAL COBALT METRICS & KINETIC TICKER BAND */}
        {(settings.showMetrics || settings.showMarquee) && (
          <section
            aria-label="Community metrics and focus areas"
            className="bg-[var(--navy)] text-white"
          >
            {settings.showMetrics && metrics.length > 0 && (
              <div className="mx-auto grid max-w-[1120px] grid-cols-1 divide-y divide-white/12 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6">
                {metrics.map((metric, idx) => (
                  <motion.div
                    key={metric.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE_OUT }}
                    className="flex flex-col items-start justify-center py-9 sm:px-8 sm:py-12 first:sm:pl-0"
                  >
                    <span className="font-display tabular-nums text-[2.75rem] leading-none font-extrabold tracking-[-0.03em] text-white sm:text-[3.5rem]">
                      {metric.value}
                    </span>
                    <span className="mt-2.5 text-sm font-medium text-[#A9C5FF]">
                      {metric.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}

            {settings.showMarquee && (
              <div
                className={cn(
                  "border-t border-white/12 py-5",
                  marqueePaused && "ticker-paused"
                )}
              >
                <div className="mx-auto flex max-w-[1120px] items-center gap-4 px-5 sm:px-6">
                  <div className="ticker-mask flex-1 overflow-hidden">
                    <div className="ticker-track items-center gap-8">
                      {repeatedWords.map((word, idx) => (
                        <React.Fragment key={`kw-${idx}`}>
                          <span className="font-display text-xl font-bold tracking-[0.06em] text-white/90 uppercase sm:text-2xl">
                            {word}
                          </span>
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#6094FF]"
                            aria-hidden="true"
                          />
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMarqueePaused((p) => !p)}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-white/18 px-3 text-xs font-medium text-white/80 transition-colors hover:border-white/40 hover:text-white"
                  >
                    {marqueePaused ? (
                      <>
                        <Play className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>Play</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ABOUT & ANIMATED CAPABILITIES SECTION (PURE WHITE) */}
        <section id="about" className="mx-auto max-w-[1120px] px-5 py-20 sm:px-6 sm:py-28">
          <SectionHeading
            title={settings.aboutHeading}
            subtitle="Structured moderation, real community warmth, and round-the-clock server security."
            id="about-heading"
          />

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: EASE_OUT }}
              className="lg:col-span-6"
            >
              <p className="font-display text-[1.85rem] leading-[1.2] font-bold tracking-[-0.025em] text-[var(--ink)] sm:text-[2.35rem]">
                {settings.aboutPullQuote}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
              className="space-y-4 text-[1.03125rem] leading-[1.78] text-[var(--ink-secondary)] lg:col-span-6"
            >
              {settings.aboutBio
                .split(/\n+/)
                .filter(Boolean)
                .map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
            </motion.div>
          </div>

          {skills.length > 0 && (
            <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
              {skills.map((skill, idx) => (
                <motion.article
                  key={skill.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE_OUT }}
                  whileHover={{ y: -4 }}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors duration-200 hover:border-[var(--accent)] sm:p-7"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]">
                        {skill.title}
                      </h3>
                      <span className="font-display tabular-nums text-2xl font-extrabold text-[var(--accent)]">
                        {skill.percentage}%
                      </span>
                    </div>
                    <p className="mt-3 text-[0.9375rem] leading-[1.65] text-[var(--ink-secondary)]">
                      {skill.description}
                    </p>
                  </div>

                  {/* Animated Cobalt Capability Meter */}
                  <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-strong)]">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: skill.percentage / 100 }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{ duration: 0.85, delay: 0.12 + idx * 0.08, ease: EASE_OUT }}
                      className="h-full origin-left rounded-full bg-[var(--accent)]"
                    />
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>

        {/* COMMUNITIES SHOWCASE WITH ANIMATED FILTER TABS (SOFT ICE BLUE) */}
        {settings.showProjects && projects.length > 0 && (
          <section
            id="projects"
            className="border-y border-[var(--border)] bg-[var(--surface)] py-20 sm:py-28"
          >
            <div className="mx-auto max-w-[1120px] px-5 sm:px-6">
              <SectionHeading
                title={settings.projectsHeading}
                subtitle="Ecosystems, protocols, and servers shaped through steady daily presence."
                id="projects-heading"
              />

              {projectCategories.length > 0 && (
                <div
                  role="tablist"
                  aria-label="Filter communities by category"
                  className="mb-8 flex flex-wrap gap-2"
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
                          "relative min-h-[42px] rounded-xl px-4 text-sm font-semibold transition-colors",
                          isActive
                            ? "text-white"
                            : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="community-filter-active"
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                            className="absolute inset-0 rounded-xl bg-[var(--accent)]"
                          />
                        )}
                        <span className="relative z-10">{cat}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project) => {
                    const href = safeHref(project.url);
                    const isExternal = href.startsWith("http");
                    return (
                      <motion.a
                        key={project.id}
                        layout
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.35, ease: EASE_OUT }}
                        whileHover={{ y: -4 }}
                        href={href}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-[0_8px_28px_rgba(9,19,43,0.05)] transition-colors duration-200 hover:border-[var(--accent)]"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--navy)]">
                          <img
                            src={project.imageUrl}
                            alt={project.name}
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-400 ease-out group-hover:scale-[1.04]"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-4 p-5 sm:p-6">
                          <div>
                            <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                              {project.name}
                            </h3>
                            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                              {project.role}
                              {project.category ? ` · ${project.category}` : ""}
                            </p>
                          </div>
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-strong)] text-[var(--accent)] transition-colors duration-200 group-hover:bg-[var(--accent)] group-hover:text-white">
                            <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          </span>
                        </div>
                      </motion.a>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            </div>
          </section>
        )}

        {/* SCROLL-LINKED EXPERIENCE TIMELINE (PURE WHITE) */}
        {settings.showExperience && experiences.length > 0 && (
          <section
            id="experience"
            className="mx-auto max-w-[1120px] px-5 py-20 sm:px-6 sm:py-28"
          >
            <SectionHeading
              title={settings.experienceHeading}
              subtitle="Hands-on moderation, onboarding systems, and live community operations."
              id="experience-heading"
            />

            <div ref={timelineRef} className="relative pl-7 sm:pl-10">
              {/* Static Background Rail */}
              <div
                className="absolute top-2 bottom-2 left-[9px] w-[2px] bg-[var(--border)] sm:left-[13px]"
                aria-hidden="true"
              />
              {/* Scroll-Driven Cobalt Progress Rail */}
              <motion.div
                style={{ scaleY: timelineScaleY }}
                className="absolute top-2 bottom-2 left-[9px] w-[2px] origin-top bg-[var(--accent)] sm:left-[13px]"
                aria-hidden="true"
              />

              <div className="space-y-8">
                {experiences.map((exp, idx) => {
                  const companyHref = exp.companyUrl ? safeHref(exp.companyUrl) : "";
                  return (
                    <motion.article
                      key={exp.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_OUT }}
                      className="relative grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border)] bg-white p-6 transition-colors duration-200 hover:border-[var(--accent)] md:grid-cols-12 md:gap-8 sm:p-7"
                    >
                      {/* Timeline Node */}
                      <span
                        className="absolute top-7 -left-[25px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-white sm:-left-[33px]"
                        aria-hidden="true"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                      </span>

                      <div className="md:col-span-4">
                        <span className="tabular-nums text-sm font-semibold text-[var(--accent)]">
                          {exp.period}
                        </span>
                        <h3 className="font-display mt-1.5 text-xl leading-snug font-bold tracking-[-0.02em] text-[var(--ink)]">
                          {exp.role}
                        </h3>
                        {companyHref && companyHref !== "#" ? (
                          <a
                            href={companyHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-[var(--ink-secondary)] underline-offset-4 hover:text-[var(--accent)] hover:underline"
                          >
                            <span>{exp.company}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </a>
                        ) : (
                          <p className="mt-1 text-sm font-medium text-[var(--ink-secondary)]">
                            {exp.company}
                          </p>
                        )}
                      </div>

                      <div className="md:col-span-8 md:border-l md:border-[var(--border)] md:pl-8">
                        <p className="text-[0.96875rem] leading-[1.75] text-[var(--ink-secondary)]">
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

        {/* REVIEWS / ENDORSEMENTS (SOFT ICE BLUE) */}
        {settings.showReviews && testimonials.length > 0 && (
          <section
            id="reviews"
            className="border-y border-[var(--border)] bg-[var(--surface)] py-20 sm:py-28"
          >
            <div className="mx-auto max-w-[1120px] px-5 sm:px-6">
              <SectionHeading
                title={settings.reviewsHeading}
                subtitle="Notes from founders, leads, and teammates who have built alongside Ayo."
                id="reviews-heading"
              />

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {testimonials.map((review, idx) => {
                  const authorHref = review.authorUrl ? safeHref(review.authorUrl) : "";
                  return (
                    <motion.article
                      key={review.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE_OUT }}
                      className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-white p-7 shadow-[0_6px_24px_rgba(9,19,43,0.04)]"
                    >
                      <div>
                        <span
                          className="font-display block text-5xl leading-none font-extrabold text-[var(--accent)]/25 select-none"
                          aria-hidden="true"
                        >
                          &ldquo;
                        </span>
                        <p className="mt-2 text-[1rem] leading-[1.75] text-[var(--ink)]">
                          {review.quote}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-5">
                        <div>
                          {authorHref && authorHref !== "#" ? (
                            <a
                              href={authorHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-display text-base font-bold text-[var(--accent)] underline-offset-4 hover:underline"
                            >
                              {review.authorName}
                            </a>
                          ) : (
                            <h3 className="font-display text-base font-bold text-[var(--ink)]">
                              {review.authorName}
                            </h3>
                          )}
                          <p className="text-sm text-[var(--ink-secondary)]">
                            {review.authorRole}
                          </p>
                        </div>
                        {authorHref && authorHref !== "#" && (
                          <a
                            href={authorHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${review.authorName}'s profile`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white"
                          >
                            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                          </a>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* CONTACT & MODERATION BRIEF (DEEP COBALT + PURE WHITE SPLIT) */}
        <section id="contact" className="mx-auto max-w-[1120px] px-5 py-20 sm:px-6 sm:py-28">
          <SectionHeading
            title={settings.contactHeading}
            subtitle="Direct reach for Discord, Telegram, and full-stack Web3 community roles."
            id="contact-heading"
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Deep Cobalt Direct Channel Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="flex flex-col justify-between rounded-[24px] bg-[var(--navy)] p-7 text-white shadow-[0_24px_60px_rgba(8,27,75,0.18)] sm:p-9 lg:col-span-5"
            >
              <div>
                <h3 className="font-display text-2xl leading-tight font-bold tracking-[-0.02em] sm:text-3xl">
                  Build a community members trust.
                </h3>
                <p className="mt-4 text-[0.96875rem] leading-[1.7] text-[#C4D8FF]">
                  {settings.contactPrompt}
                </p>

                {settings.contactEmail && (
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="mt-7 inline-block break-all font-display text-xl font-bold text-white underline decoration-[#6094FF] decoration-2 underline-offset-6 transition-colors hover:text-[#93B8FF]"
                  >
                    {settings.contactEmail}
                  </a>
                )}

                <div className="mt-8 space-y-2.5">
                  {socialChannels.map((ch) => (
                    <a
                      key={ch.short}
                      href={safeHref(ch.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[48px] items-center justify-between rounded-xl border border-white/14 bg-white/6 px-4 text-sm font-medium text-white transition-colors hover:border-white/35 hover:bg-white/12"
                    >
                      <span>{ch.full}</span>
                      <ArrowUpRight className="h-4 w-4 text-[#93B8FF]" strokeWidth={1.75} />
                    </a>
                  ))}
                </div>
              </div>

              <div className="mt-10 border-t border-white/12 pt-5 text-sm text-[#A9C5FF]">
                <p>
                  {settings.displayName} · {settings.handle}
                </p>
                {settings.location && <p className="mt-0.5 text-white/65">{settings.location}</p>}
              </div>
            </motion.div>

            {/* Pure White Moderation Brief Form */}
            {settings.showContactForm && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT }}
                className="lg:col-span-7"
              >
                <form
                  onSubmit={handleInquirySubmit}
                  aria-labelledby={formHeadingId}
                  noValidate
                  className="rounded-[24px] border border-[var(--border)] bg-white p-6 shadow-[0_12px_36px_rgba(9,19,43,0.05)] sm:p-9"
                >
                  <h3
                    id={formHeadingId}
                    className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--ink)]"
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

                  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="inquiry-name"
                        className="text-sm font-semibold text-[var(--ink)]"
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
                        className="min-h-[48px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:bg-white"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="inquiry-contact"
                        className="text-sm font-semibold text-[var(--ink)]"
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
                        className="min-h-[48px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col gap-1.5">
                    <label
                      htmlFor="inquiry-project"
                      className="text-sm font-semibold text-[var(--ink)]"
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
                      className="min-h-[48px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:bg-white"
                    />
                  </div>

                  <div className="mt-5 flex flex-col gap-1.5">
                    <label
                      htmlFor="inquiry-message"
                      className="text-sm font-semibold text-[var(--ink)]"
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
                      className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:bg-white"
                    />
                  </div>

                  <div aria-live="polite" className="mt-4 min-h-[24px]">
                    {formError && (
                      <p role="alert" className="text-sm font-medium text-red-600">
                        {formError}
                      </p>
                    )}
                    {submitted && !formError && (
                      <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700">
                        <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        <span>Brief received. Ayo will respond shortly.</span>
                      </p>
                    )}
                  </div>

                  <motion.button
                    type="submit"
                    disabled={submitting}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-3 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-7 text-[0.9375rem] font-semibold text-white shadow-[0_10px_24px_rgba(15,82,238,0.22)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60 sm:w-auto"
                  >
                    <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>{submitting ? "Sending..." : "Send brief"}</span>
                  </motion.button>
                </form>
              </motion.div>
            )}
          </div>
        </section>
      </main>

      {/* CLEAN BLUE & WHITE FOOTER — ZERO CMS / ADMIN LINKS */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-6 px-5 py-10 sm:flex-row sm:px-6">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <BrandWordmark label={settings.displayName} />
            <p className="text-sm text-[var(--ink-secondary)]">
              © {new Date().getFullYear()} {settings.displayName}. Onchain community operations.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {socialChannels.map((ch) => (
              <a
                key={ch.short}
                href={safeHref(ch.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-white px-4 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span>{ch.full}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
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
    <BrandAccentProvider accentColor={data.settings.accentLight || "#0F52EE"}>
      <PortfolioContent data={data} />
    </BrandAccentProvider>
  );
}
