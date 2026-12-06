"use client";

import React, { useEffect, useId, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Pause, Play, Send, X } from "lucide-react";
import { toast } from "sonner";
import type { PortfolioData } from "@/lib/types";
import { cn, safeHref } from "@/lib/utils";
import { SignatureLogo } from "./SignatureLogo";
import { SparkIcon } from "./SparkIcon";
import { ThemeProvider, useTheme } from "./ThemeProvider";

function SectionHeader({ title, id }: { title: string; id?: string }) {
  return (
    <div className="mb-12 flex items-center gap-6 sm:mb-14">
      <h2
        id={id}
        className="font-display shrink-0 text-[2rem] leading-none font-extrabold tracking-[0.04em] text-[var(--accent)] uppercase sm:text-[2.25rem]"
      >
        {title}
      </h2>
      <div className="relative h-px flex-1 bg-[var(--border)]" aria-hidden="true">
        <span className="absolute top-1/2 right-0 h-[2px] w-9 -translate-y-1/2 bg-[var(--accent)]" />
      </div>
    </div>
  );
}

function ThemeToggleSwitch() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
      className="group relative inline-flex h-11 w-[62px] items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent)]"
    >
      <span
        className={cn(
          "relative flex h-7 w-14 items-center rounded-full border border-[var(--border)] p-1 transition-[background-color,border-color] duration-200",
          isDark ? "bg-[#222222]" : "bg-[#dcdcdc]"
        )}
      >
        <span
          className={cn(
            "block h-5 w-5 rounded-full shadow-sm transition-transform duration-200 ease-out",
            isDark
              ? "translate-x-[26px] bg-[var(--accent)]"
              : "translate-x-0 bg-[#ffffff]"
          )}
        />
      </span>
    </button>
  );
}

function PortfolioContent({ data }: { data: PortfolioData }) {
  const { settings, skills, projects, experiences, metrics, testimonials } = data;
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [marqueePaused, setMarqueePaused] = useState(false);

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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const navItems = [
    { label: "Home", href: "#top", show: true },
    { label: settings.aboutHeading, href: "#about", show: true },
    {
      label: settings.projectsHeading,
      href: "#projects",
      show: settings.showProjects && projects.length > 0,
    },
    {
      label: settings.experienceHeading,
      href: "#experience",
      show: settings.showExperience && experiences.length > 0,
    },
    {
      label: settings.reviewsHeading,
      href: "#reviews",
      show: settings.showReviews && testimonials.length > 0,
    },
    { label: settings.contactHeading, href: "#contact", show: true },
  ].filter((item) => item.show);

  const marqueeWords =
    settings.marqueeWords.length >= 2
      ? settings.marqueeWords
      : ["MODERATION", "ENGAGEMENT", "SECURITY", "GROWTH"];
  const repeatedMarquee = [...marqueeWords, ...marqueeWords, ...marqueeWords, ...marqueeWords];

  const socialChannels = [
    { short: "X", full: "X (Twitter)", url: settings.xUrl },
    { short: "TG", full: "Telegram", url: settings.telegramUrl },
    { short: "DC", full: "Discord", url: settings.discordUrl },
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

      {/* Sticky Editorial Header */}
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-[background-color,border-color,backdrop-filter] duration-200",
          scrolled
            ? "border-b border-[var(--border-subtle)] bg-[var(--bg)]/88 backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        )}
      >
        <div className="mx-auto flex h-18 max-w-[1040px] items-center justify-between px-5 sm:h-20 sm:px-8">
          {/* Left: Minimalist Editorial Menu Trigger */}
          <nav aria-label="Primary" className="relative flex items-center">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="site-nav-panel"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-11 w-11 flex-col items-start justify-center gap-[5px] rounded-lg px-2 text-[var(--ink)] transition-opacity duration-150 hover:opacity-75"
            >
              {menuOpen ? (
                <X className="mx-auto h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <>
                  <span className="block h-[2px] w-6 bg-current" />
                  <span className="block h-[2px] w-4 bg-current" />
                  <span className="block h-[2px] w-5 bg-current" />
                </>
              )}
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  aria-hidden="true"
                  onClick={() => setMenuOpen(false)}
                />
                <div
                  id="site-nav-panel"
                  className="absolute top-14 left-0 z-50 w-56 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 shadow-lg"
                >
                  <ul className="flex flex-col gap-1">
                    {navItems.map((item) => (
                      <li key={item.href}>
                        <a
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors duration-150 hover:bg-[var(--surface)] hover:text-[var(--accent)]"
                        >
                          {item.label.charAt(0).toUpperCase() +
                            item.label.slice(1).toLowerCase()}
                        </a>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 border-t border-[var(--border-subtle)] pt-2">
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--surface)] hover:text-[var(--ink)]"
                    >
                      <span>CMS Studio</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Link>
                  </div>
                </div>
              </>
            )}
          </nav>

          {/* Center: Handwritten Signature Mark */}
          <a
            href="#top"
            className="inline-flex h-11 items-center px-2 text-[var(--ink)] transition-opacity duration-150 hover:opacity-80"
            aria-label={`${settings.displayName} home`}
          >
            <SignatureLogo label={settings.signatureText} className="h-9 w-auto" />
          </a>

          {/* Right: Light / Dark Theme Switch */}
          <ThemeToggleSwitch />
        </div>
      </header>

      <main id="main-content">
        {/* HERO SECTION */}
        <section className="mx-auto flex min-h-[calc(100dvh-5rem)] max-w-[1040px] flex-col items-center justify-center px-5 pt-6 pb-20 sm:px-8 sm:pt-8 sm:pb-28">
          <div className="hero-enter relative flex w-full flex-col items-center justify-center select-none">
            <h1 className="font-display flex flex-col items-center text-center text-[clamp(5.2rem,22vw,16.25rem)] leading-[0.84] font-black tracking-[-0.02em] text-[var(--accent)] uppercase">
              <span>{settings.heroLine1}</span>
              <span>{settings.heroLine2}</span>
            </h1>

            {/* Layered Centerpiece Oval Portrait */}
            <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
              <div className="relative aspect-[3/4.1] w-[clamp(112px,23vw,236px)] overflow-hidden rounded-full bg-[#151822] shadow-[0_24px_56px_rgba(0,0,0,0.28)] ring-1 ring-black/15 dark:ring-white/15">
                <img
                  src={settings.portraitUrl}
                  alt={`${settings.displayName}, ${settings.roleTitle}`}
                  fetchPriority="high"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          <div className="hero-enter-delay-1 mt-10 flex flex-col items-center text-center sm:mt-12">
            <SparkIcon className="h-7 w-7 text-[var(--accent)]" />
            <p className="mt-6 max-w-[44ch] text-[1.0625rem] leading-[1.65] text-[var(--ink)] sm:text-[1.25rem]">
              {settings.heroIntro}
            </p>
          </div>

          <div className="hero-enter-delay-2 mt-8 flex flex-col items-center gap-3">
            <a
              href="#contact"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3 text-[0.9375rem] font-semibold text-[var(--accent-fg)] transition-[transform,opacity] duration-150 hover:opacity-92 active:scale-[0.98]"
            >
              <span>{settings.heroCtaLabel}</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </a>
            {settings.availabilityText && (
              <p className="text-sm text-[var(--ink-secondary)]">
                {settings.availabilityText}
              </p>
            )}
          </div>
        </section>

        {/* ABOUT & CORE SKILLS SECTION */}
        <section id="about" className="mx-auto max-w-[1040px] px-5 py-20 sm:px-8 sm:py-28">
          <SectionHeader title={settings.aboutHeading} id="about-heading" />

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Sticky Left Pull Quote */}
            <div className="lg:col-span-6">
              <p className="text-[2rem] leading-[1.18] font-semibold tracking-[-0.02em] text-[var(--ink-quote)] sm:text-[2.5rem] lg:sticky lg:top-28 lg:text-[2.85rem]">
                {settings.aboutPullQuote}
              </p>
            </div>

            {/* Right Bio + Solid-Accent Skill Cards */}
            <div className="flex flex-col gap-10 lg:col-span-6">
              <div className="space-y-4 text-[1.0625rem] leading-[1.75] text-[var(--ink)] max-w-[60ch]">
                {settings.aboutBio
                  .split(/\n+/)
                  .filter(Boolean)
                  .map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
              </div>

              {skills.length > 0 && (
                <div className="flex flex-col gap-4">
                  {skills.map((skill) => (
                    <article
                      key={skill.id}
                      className="grid grid-cols-[1fr_auto] items-center gap-6 rounded-2xl bg-[var(--accent)] px-6 py-6 text-[var(--accent-fg)] transition-transform duration-200 hover:-translate-y-0.5 sm:px-7 sm:py-7"
                    >
                      <div className="min-w-0">
                        <h3 className="text-[1.25rem] leading-tight font-semibold tracking-[-0.015em] sm:text-[1.375rem]">
                          {skill.title}
                        </h3>
                        <p className="mt-2.5 text-[0.9375rem] leading-[1.6] opacity-90">
                          {skill.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-5 self-stretch">
                        <span
                          className="h-full w-px bg-current opacity-20"
                          aria-hidden="true"
                        />
                        <span className="tabular-nums text-[2.25rem] leading-none font-semibold tracking-[-0.02em] opacity-45 sm:text-[2.75rem]">
                          {skill.percentage}%
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* COMMUNITIES / PROJECTS SECTION */}
        {settings.showProjects && projects.length > 0 && (
          <section
            id="projects"
            className="mx-auto max-w-[1040px] px-5 py-20 sm:px-8 sm:py-28"
          >
            <SectionHeader title={settings.projectsHeading} id="projects-heading" />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {projects.map((project) => {
                const href = safeHref(project.url);
                const isExternal = href.startsWith("http");
                return (
                  <a
                    key={project.id}
                    href={href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--surface)] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <img
                      src={project.imageUrl}
                      alt={project.name}
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 via-black/35 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white">
                      <div>
                        <h3 className="text-lg leading-tight font-semibold tracking-[-0.01em] sm:text-xl">
                          {project.name}
                        </h3>
                        <p className="mt-1 text-sm text-white/80">
                          {project.role}
                          {project.category ? ` · ${project.category}` : ""}
                        </p>
                      </div>
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* EXPERIENCE & METRICS SECTION */}
        {settings.showExperience && experiences.length > 0 && (
          <section
            id="experience"
            className="mx-auto max-w-[1040px] px-5 py-20 sm:px-8 sm:py-28"
          >
            <SectionHeader title={settings.experienceHeading} id="experience-heading" />

            <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
              {experiences.map((exp) => {
                const companyHref = exp.companyUrl ? safeHref(exp.companyUrl) : "";
                return (
                  <article
                    key={exp.id}
                    className="flex flex-col border-b border-[var(--border)] pb-8"
                  >
                    <h3 className="text-[1.125rem] leading-snug font-semibold tracking-[-0.015em] text-[var(--ink)]">
                      {exp.role}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2 text-sm">
                      {companyHref && companyHref !== "#" ? (
                        <a
                          href={companyHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
                        >
                          {exp.company}
                        </a>
                      ) : (
                        <span className="font-medium text-[var(--ink-secondary)]">
                          {exp.company}
                        </span>
                      )}
                      <span className="tabular-nums text-[var(--ink-secondary)]">
                        {exp.period}
                      </span>
                    </div>
                    <p className="mt-4 text-[0.96875rem] leading-[1.7] text-[var(--ink-secondary)]">
                      {exp.description}
                    </p>
                  </article>
                );
              })}
            </div>

            {settings.showMetrics && metrics.length > 0 && (
              <div className="mt-16 grid grid-cols-1 divide-y divide-[var(--border)] border-y border-[var(--border)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {metrics.map((metric) => (
                  <div
                    key={metric.id}
                    className="flex flex-col items-center justify-center px-6 py-9 text-center"
                  >
                    <span className="font-display tabular-nums text-[3.5rem] leading-none font-extrabold tracking-[-0.01em] text-[var(--accent)] sm:text-[4.25rem]">
                      {metric.value}
                    </span>
                    <span className="mt-2.5 text-sm font-medium text-[var(--ink-secondary)]">
                      {metric.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* KINETIC DUAL-ROW MARQUEE */}
        {settings.showMarquee && (
          <section
            aria-label="Core focus areas"
            className={cn(
              "relative py-12 sm:py-16",
              marqueePaused && "marquee-paused"
            )}
          >
            <div className="marquee-mask overflow-hidden">
              <div className="marquee-track-left items-center gap-8 py-1">
                {repeatedMarquee.map((word, idx) => (
                  <React.Fragment key={`r1-${idx}`}>
                    <span className="font-display text-[clamp(3.75rem,9vw,7.5rem)] leading-[0.95] font-black tracking-[-0.01em] text-[var(--accent)] uppercase">
                      {word}
                    </span>
                    <SparkIcon className="h-7 w-7 shrink-0 text-[var(--border)] sm:h-9 sm:w-9" />
                  </React.Fragment>
                ))}
              </div>

              <div className="marquee-track-right mt-2 items-center gap-8 py-1">
                {repeatedMarquee
                  .slice()
                  .reverse()
                  .map((word, idx) => (
                    <React.Fragment key={`r2-${idx}`}>
                      <span className="font-display text-[clamp(3.75rem,9vw,7.5rem)] leading-[0.95] font-black tracking-[-0.01em] text-[var(--ink-quote)] uppercase">
                        {word}
                      </span>
                      <SparkIcon className="h-7 w-7 shrink-0 text-[var(--border)] sm:h-9 sm:w-9" />
                    </React.Fragment>
                  ))}
              </div>
            </div>

            <div className="mx-auto mt-4 flex max-w-[1040px] justify-end px-5 sm:px-8">
              <button
                type="button"
                onClick={() => setMarqueePaused((p) => !p)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                {marqueePaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Play ticker</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Pause ticker</span>
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* REVIEWS / ENDORSEMENTS SECTION */}
        {settings.showReviews && testimonials.length > 0 && (
          <section
            id="reviews"
            className="mx-auto max-w-[1040px] px-5 py-20 sm:px-8 sm:py-28"
          >
            <SectionHeader title={settings.reviewsHeading} id="reviews-heading" />

            <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
              {testimonials.map((review) => {
                const authorHref = review.authorUrl ? safeHref(review.authorUrl) : "";
                return (
                  <article
                    key={review.id}
                    className="flex flex-col border-b border-[var(--border)] pb-8"
                  >
                    <div className="flex flex-col gap-0.5">
                      {authorHref && authorHref !== "#" ? (
                        <a
                          href={authorHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-fit text-[1.125rem] font-semibold tracking-[-0.015em] text-[var(--accent)] underline-offset-4 hover:underline"
                        >
                          {review.authorName}
                        </a>
                      ) : (
                        <h3 className="text-[1.125rem] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                          {review.authorName}
                        </h3>
                      )}
                      <span className="text-sm text-[var(--ink-secondary)]">
                        {review.authorRole}
                      </span>
                    </div>
                    <p className="mt-4 text-[0.96875rem] leading-[1.75] text-[var(--ink)]">
                      {review.quote}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* CONTACT SECTION */}
        <section
          id="contact"
          className="mx-auto max-w-[1040px] px-5 py-20 sm:px-8 sm:py-28"
        >
          <SectionHeader title={settings.contactHeading} id="contact-heading" />

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="flex flex-col justify-between gap-8 lg:col-span-5">
              <div>
                <p className="text-[1.125rem] leading-[1.7] text-[var(--ink)] sm:text-[1.25rem]">
                  {settings.contactPrompt}
                </p>

                {settings.contactEmail && (
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="mt-6 inline-block break-all text-xl font-semibold tracking-[-0.015em] text-[var(--accent)] underline-offset-4 hover:underline sm:text-2xl"
                  >
                    {settings.contactEmail}
                  </a>
                )}

                <div className="mt-8 flex flex-wrap gap-3">
                  {socialChannels.map((ch) => (
                    <a
                      key={ch.short}
                      href={safeHref(ch.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <span>{ch.full}</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-6 text-sm text-[var(--ink-secondary)]">
                <p>
                  {settings.displayName} · {settings.handle}
                </p>
                {settings.location && <p className="mt-1">{settings.location}</p>}
              </div>
            </div>

            {settings.showContactForm && (
              <div className="lg:col-span-7">
                <form
                  onSubmit={handleInquirySubmit}
                  aria-labelledby={formHeadingId}
                  noValidate
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 sm:p-8"
                >
                  <h3
                    id={formHeadingId}
                    className="text-lg font-semibold tracking-[-0.015em] text-[var(--ink)]"
                  >
                    Send a moderation brief
                  </h3>

                  {/* Honeypot anti-spam field */}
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
                        className="text-sm font-medium text-[var(--ink)]"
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
                        className="min-h-[48px] w-full rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-secondary)]/70 transition-colors focus:border-[var(--accent)]"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="inquiry-contact"
                        className="text-sm font-medium text-[var(--ink)]"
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
                        className="min-h-[48px] w-full rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-secondary)]/70 transition-colors focus:border-[var(--accent)]"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col gap-1.5">
                    <label
                      htmlFor="inquiry-project"
                      className="text-sm font-medium text-[var(--ink)]"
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
                      className="min-h-[48px] w-full rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-secondary)]/70 transition-colors focus:border-[var(--accent)]"
                    />
                  </div>

                  <div className="mt-5 flex flex-col gap-1.5">
                    <label
                      htmlFor="inquiry-message"
                      className="text-sm font-medium text-[var(--ink)]"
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
                      className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--bg)] p-3.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-secondary)]/70 transition-colors focus:border-[var(--accent)]"
                    />
                  </div>

                  <div aria-live="polite" className="mt-4 min-h-[24px]">
                    {formError && (
                      <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
                        {formError}
                      </p>
                    )}
                    {submitted && !formError && (
                      <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                        <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        <span>Brief received. Ayo will respond shortly.</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-[0.9375rem] font-semibold text-[var(--accent-fg)] transition-[transform,opacity] duration-150 hover:opacity-92 active:scale-[0.99] disabled:opacity-60 sm:w-auto"
                  >
                    <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>{submitting ? "Sending..." : "Send brief"}</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* FOOTER: GIANT SOCIAL DISPLAY BAND + CLEAN META BAR */}
      <footer className="mt-8 border-t border-[var(--border)]">
        {socialChannels.length > 0 && (
          <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-center gap-8 px-5 py-14 sm:gap-14 sm:px-8 sm:py-20">
            {socialChannels.map((ch, idx) => (
              <React.Fragment key={ch.short}>
                {idx > 0 && (
                  <SparkIcon className="h-8 w-8 shrink-0 text-[var(--border)] sm:h-10 sm:w-10" />
                )}
                <a
                  href={safeHref(ch.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${ch.full} (${settings.handle})`}
                  className="font-display text-[clamp(4.5rem,13vw,9.5rem)] leading-[0.88] font-black tracking-[-0.02em] text-[var(--accent)] uppercase transition-opacity duration-200 hover:opacity-75"
                >
                  {ch.short}
                </a>
              </React.Fragment>
            ))}
          </div>
        )}

        <div className="border-t border-[var(--border-subtle)]">
          <div className="mx-auto flex max-w-[1040px] flex-col items-center justify-between gap-3 px-5 py-6 text-sm text-[var(--ink-secondary)] sm:flex-row sm:px-8">
            <p>
              © {new Date().getFullYear()} {settings.displayName}. Built for onchain communities.
            </p>
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink)]"
            >
              <span>Manage site</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PortfolioClient({ data }: { data: PortfolioData }) {
  return (
    <ThemeProvider
      defaultTheme={data.settings.defaultTheme}
      accentLight={data.settings.accentLight}
      accentDark={data.settings.accentDark}
    >
      <PortfolioContent data={data} />
    </ThemeProvider>
  );
}
