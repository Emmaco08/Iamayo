"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageSquare,
  Plus,
  Radio,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import type { PortfolioData, ProjectItem } from "@/lib/types";
import {
  BlurReveal,
  DiscordIcon,
  EASE_EXPO,
  HandwrittenSignature,
  HeroFannedDeck,
  RotatingFooterWord,
  SPRING_SNAPPY,
  TelegramIcon,
  WorkHistoryDeck,
  XLogoIcon,
} from "./LaunchFolioMotion";

interface PortfolioClientProps {
  data: PortfolioData;
}

const FAQ_ITEMS = [
  {
    num: "01",
    question: "How quickly can you onboard into our Discord and Telegram?",
    answer:
      "Within 24 to 48 hours. I audit existing roles, permissions, verification gates, and auto-mod rules first so your team gets immediate coverage without disrupting active holders.",
  },
  {
    num: "02",
    question: "Which moderation and anti-raid bots do you configure?",
    answer:
      "Wick, Carl-bot, Dyno, Guild.xyz, Collab.Land, Matrica, and Telegram Rose / Shield bots. I build layered anti-phishing filters, webhook lockdown rules, and ticket escalation workflows.",
  },
  {
    num: "03",
    question: "Do you handle both daily moderation and live community events?",
    answer:
      "Yes. Beyond keeping chats spam-free and answering technical questions, I coordinate AMAs, X Spaces recaps, trivia nights, zealy/quest pushes, and weekly holder sentiment briefs for founders.",
  },
  {
    num: "04",
    question: "Can we hire you for a short launch sprint or a monthly retainer?",
    answer:
      "Both. Teams bring me on either for dedicated monthly community management or short high-intensity war-room sprints around token launches (TGE), testnets, and NFT mint windows.",
  },
  {
    num: "05",
    question: "How do you communicate community feedback back to the core team?",
    answer:
      "Every week I share a concise pulse brief summarizing top member questions, recurring UX friction, scam vectors stopped, and high-signal community ideas directly in your internal channel.",
  },
];

const MOD_STACK = [
  { name: "Discord", tag: "Servers" },
  { name: "Telegram", tag: "Groups" },
  { name: "X / Spaces", tag: "Social" },
  { name: "Wick Bot", tag: "Anti-Raid" },
  { name: "Carl-bot", tag: "Auto-Mod" },
  { name: "Solana", tag: "Onchain" },
];

function splitFirstSentence(text: string): { lead: string; rest: string } {
  const trimmed = text.trim();
  const match = trimmed.match(/^(.+?[.!?])(\s+[\s\S]+)$/);
  if (match) {
    return { lead: match[1], rest: match[2].trim() };
  }
  return { lead: trimmed, rest: "" };
}

function splitTwoToneHeading(
  heading: string,
  fallbackMuted: string,
  fallbackStrong: string
): { muted: string; strong: string } {
  const cleaned = heading.trim();
  if (!cleaned) return { muted: fallbackMuted, strong: fallbackStrong };
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) {
    return { muted: fallbackMuted, strong: cleaned };
  }
  return {
    muted: parts[0],
    strong: parts.slice(1).join(" "),
  };
}

function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w));
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function getServiceIcon(title: string, idx: number) {
  const lower = title.toLowerCase();
  if (lower.includes("discord") || lower.includes("architecture")) {
    return <DiscordIcon className="h-5 w-5" />;
  }
  if (lower.includes("security") || lower.includes("auto-mod") || lower.includes("shield")) {
    return <ShieldCheck className="h-5 w-5" />;
  }
  if (lower.includes("engagement") || lower.includes("community") || lower.includes("event")) {
    return <Users className="h-5 w-5" />;
  }
  if (lower.includes("ama") || lower.includes("spaces") || lower.includes("host")) {
    return <Radio className="h-5 w-5" />;
  }
  const icons = [
    <Shield className="h-5 w-5" key="shield" />,
    <MessageSquare className="h-5 w-5" key="msg" />,
    <Zap className="h-5 w-5" key="zap" />,
    <Sparkles className="h-5 w-5" key="spark" />,
  ];
  return icons[idx % icons.length];
}

export function PortfolioClient({ data }: PortfolioClientProps) {
  const { settings, skills, projects, experiences, metrics, testimonials } = data;

  const visibleProjects = useMemo(
    () => projects.filter((p) => p.visible),
    [projects]
  );
  const visibleSkills = useMemo(
    () => skills.filter((s) => s.visible),
    [skills]
  );
  const visibleExperiences = useMemo(
    () => experiences.filter((e) => e.visible),
    [experiences]
  );
  const visibleMetrics = useMemo(
    () => metrics.filter((m) => m.visible),
    [metrics]
  );
  const visibleTestimonials = useMemo(
    () => testimonials.filter((t) => t.visible),
    [testimonials]
  );

  // Navigation & scroll state (exact LaunchFolio compact pill + floating bottom pill behavior)
  const [scrolled, setScrolled] = useState(false);
  const [navExpanded, setNavExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showFloatingPill, setShowFloatingPill] = useState(false);
  const footerRef = useRef<HTMLElement>(null);

  // Project category filter & modal state
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Contact brief form state (live POST /api/inquiries)
  const [formState, setFormState] = useState({
    name: "",
    contact: "",
    projectName: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(visibleProjects.map((p) => p.category).filter(Boolean))
    );
    return unique.length > 1 ? ["All", ...unique] : [];
  }, [visibleProjects]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return visibleProjects;
    return visibleProjects.filter((p) => p.category === activeCategory);
  }, [visibleProjects, activeCategory]);

  const navItems = useMemo(() => {
    const items: { label: string; href: string }[] = [];
    if (settings.showProjects && visibleProjects.length > 0) {
      items.push({ label: "Work", href: "#work" });
    }
    items.push({ label: "Services", href: "#services" });
    items.push({ label: "About", href: "#about" });
    if (settings.showReviews && visibleTestimonials.length > 0) {
      items.push({ label: "Reviews", href: "#reviews" });
    }
    return items;
  }, [
    settings.showProjects,
    settings.showReviews,
    visibleProjects.length,
    visibleTestimonials.length,
  ]);

  // Listen to scroll for floating nav collapse and bottom quick-action pill
  useEffect(() => {
    let footerInView = false;

    const updateScrollState = () => {
      const y = window.scrollY;
      setScrolled(y > 160);
      if (y <= 160) {
        setNavExpanded(false);
      }
      setShowFloatingPill(y > 520 && !footerInView);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        footerInView = entries[0]?.isIntersecting ?? false;
        updateScrollState();
      },
      { threshold: 0.08 }
    );

    if (footerRef.current) {
      observer.observe(footerRef.current);
    }

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollState);
      observer.disconnect();
    };
  }, []);

  // Close project preview modal on Escape
  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  const handleCopyEmail = async () => {
    if (!settings.contactEmail) return;
    try {
      await navigator.clipboard.writeText(settings.contactEmail);
      setCopiedEmail(true);
      toast.success("Email copied to clipboard");
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast.error("Could not copy email");
    }
  };

  const handlePrefillContact = (scopeLabel: string) => {
    setFormState((prev) => ({
      ...prev,
      projectName: prev.projectName || scopeLabel,
      message:
        prev.message ||
        `Hi Ayo — we're interested in ${scopeLabel} for our Web3 community. Here are a few details:`,
    }));
    setSelectedProject(null);
    const target = document.getElementById("contact");
    target?.scrollIntoView({ behavior: "smooth" });
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json?.error || "Please check all fields and try again.");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      setFormState({ name: "", contact: "", projectName: "", message: "" });
      toast.success("Brief sent! Ayo will follow up shortly.");
    } catch {
      toast.error("Network error sending brief. Try Telegram or X directly.");
    } finally {
      setSubmitting(false);
    }
  };

  const heroIntroSplit = splitFirstSentence(settings.heroIntro);
  const aboutBioSplit = splitFirstSentence(settings.aboutBio);
  const projectsSplit = splitTwoToneHeading(
    settings.projectsHeading,
    "Latest",
    "Communities"
  );

  const marqueeItems = useMemo(() => {
    const base = [
      "SOLANA ECOSYSTEM",
      "DISCORD ARCHITECTURE",
      "TELEGRAM SHIELD",
      "WICK & CARL-BOT",
      ...settings.marqueeWords.map((w) => w.toUpperCase()),
    ];
    return Array.from(new Set(base));
  }, [settings.marqueeWords]);

  const showFullNav = !scrolled || navExpanded;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh bg-white text-[#0B1426]">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>

        {/* ============================================================
            TOP FLOATING GLASSMORPHIC PILL NAVBAR (LaunchFolio Signature)
            ============================================================ */}
        <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:top-5">
          <motion.nav
            layout
            transition={SPRING_SNAPPY}
            aria-label="Primary navigation"
            className="pointer-events-auto relative flex items-center gap-2 rounded-full border border-[#DCE5F4] bg-white/82 px-2 py-1.5 shadow-[0_8px_28px_-12px_rgba(11,20,38,0.14),0_1px_3px_rgba(11,20,38,0.05)] backdrop-blur-md"
          >
            {/* Brand avatar + display name */}
            <a
              href="#top"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 rounded-full py-0.5 pl-0.5 pr-2 transition-opacity hover:opacity-85"
            >
              <img
                src={settings.portraitUrl}
                alt={settings.displayName}
                className="h-8 w-8 rounded-full object-cover ring-1 ring-[#DCE5F4]"
              />
              <span className="font-display text-[14px] font-semibold tracking-[-0.02em] text-[#0B1426]">
                {settings.displayName}
              </span>
            </a>

            {/* Desktop links (collapse cleanly on scroll, expand on 3-dot click) */}
            <AnimatePresence mode="popLayout" initial={false}>
              {showFullNav ? (
                <motion.div
                  key="expanded-links"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: EASE_EXPO }}
                  className="hidden items-center gap-1 md:flex"
                >
                  <div className="mx-1 h-4 w-px bg-[#E5EBF6]" />
                  {navItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setNavExpanded(false)}
                      className="rounded-full px-3 py-1.5 text-[13.5px] font-medium tracking-[-0.015em] text-[#3E506E] transition-colors hover:bg-[#F2F6FD] hover:text-[#1652F0]"
                    >
                      {item.label}
                    </a>
                  ))}
                  <a
                    href="#contact"
                    onClick={() => setNavExpanded(false)}
                    className="ml-1.5 inline-flex items-center rounded-full border border-[#DCE5F4] bg-white px-4 py-1.5 text-[13.5px] font-semibold tracking-[-0.015em] text-[#0B1426] shadow-[0_1px_2px_rgba(11,20,38,0.05)] transition-all hover:border-[#1652F0] hover:bg-[#1652F0] hover:text-white"
                  >
                    Contact
                  </a>
                </motion.div>
              ) : (
                <motion.button
                  key="compact-dots"
                  type="button"
                  onClick={() => setNavExpanded(true)}
                  aria-label="Expand navigation menu"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  className="hidden h-8 items-center gap-1 rounded-full px-3 text-[#586A89] transition-colors hover:bg-[#F2F6FD] hover:text-[#1652F0] md:inline-flex"
                >
                  <span className="h-1 w-1 rounded-full bg-current" />
                  <span className="h-1 w-1 rounded-full bg-current" />
                  <span className="h-1 w-1 rounded-full bg-current" />
                </motion.button>
              )}
            </AnimatePresence>

            {/* Mobile compact menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="ml-1 inline-flex h-8 items-center gap-1 rounded-full border border-[#E5EBF6] bg-[#F7FAFF] px-3 text-[12.5px] font-semibold text-[#0B1426] transition-colors hover:border-[#1652F0] hover:text-[#1652F0] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-3.5 w-3.5" />
              ) : (
                <>
                  <span className="h-1 w-1 rounded-full bg-current" />
                  <span className="h-1 w-1 rounded-full bg-current" />
                  <span className="h-1 w-1 rounded-full bg-current" />
                </>
              )}
            </button>
          </motion.nav>

          {/* Mobile clean popover menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.22, ease: EASE_EXPO }}
                className="pointer-events-auto absolute top-[62px] w-[min(92vw,320px)] rounded-3xl border border-[#DCE5F4] bg-white/95 p-3 shadow-[0_20px_50px_-15px_rgba(11,20,38,0.22)] backdrop-blur-lg md:hidden"
              >
                <div className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-[15px] font-medium text-[#0B1426] transition-colors hover:bg-[#F2F6FD] hover:text-[#1652F0]"
                    >
                      {item.label}
                      <ArrowUpRight className="h-4 w-4 text-[#7A8AA6]" />
                    </a>
                  ))}
                  <a
                    href="#contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-glossy-blue mt-1.5 flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-[14px] font-semibold"
                  >
                    {settings.heroCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* ============================================================
            LIGHT ARCHITECTURAL CANVAS WITH 1080PX VERTICAL FRAMING RAILS
            ============================================================ */}
        <main id="main-content" className="relative bg-white">
          {/* Continuous LaunchFolio Vertical Framing Rails (stops cleanly at dark footer) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-full max-w-[1080px] -translate-x-1/2 border-x border-[#E5EBF6] sm:block"
          />

          {/* ------------------------------------------------------------
              1. HERO SECTION (Two-Tone Headline + Glossy Blue CTA + Fanned Deck)
              ------------------------------------------------------------ */}
          <section
            id="top"
            className="relative overflow-hidden pt-28 pb-14 sm:pt-36 sm:pb-20"
          >
            {/* Subtle luminous ice-blue radial accent at top center */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 left-1/2 h-[340px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(22,82,240,0.065)_0%,rgba(22,82,240,0)_72%)]"
            />

            <div className="relative z-20 mx-auto max-w-[1080px] px-5 sm:px-11">
              <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10">
                {/* Left Column */}
                <div>
                  {settings.availabilityText && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, ease: EASE_EXPO }}
                      className="inline-flex items-center gap-2 rounded-full border border-[#DCE5F4] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold tracking-[-0.01em] text-[#0B1426] shadow-[0_2px_8px_rgba(11,20,38,0.04)]"
                    >
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#16A34A]" />
                      </span>
                      <span>{settings.availabilityText}</span>
                    </motion.div>
                  )}

                  {/* Signature LaunchFolio Two-Tone H1 */}
                  <motion.h1
                    initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.62, delay: 0.06, ease: EASE_EXPO }}
                    className="mt-6 font-display text-[clamp(2.55rem,1.9rem+2.5vw,4rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-balance"
                  >
                    <span className="block text-[#7A8AA6]">
                      {settings.heroLine1}
                    </span>
                    <span className="block text-[#0B1426]">
                      {settings.heroLine2.endsWith(".") ? (
                        <>
                          {settings.heroLine2.slice(0, -1)}
                          <span className="text-[#1652F0]">.</span>
                        </>
                      ) : (
                        settings.heroLine2
                      )}
                    </span>
                  </motion.h1>

                  {/* Signature Two-Tone Bold-Lead Paragraph */}
                  <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.14, ease: EASE_EXPO }}
                    className="mt-6 max-w-[49ch] text-[16.5px] leading-[1.52] tracking-[-0.015em] text-pretty sm:text-[18px]"
                  >
                    <strong className="font-semibold text-[#0B1426]">
                      {heroIntroSplit.lead}
                    </strong>
                    {heroIntroSplit.rest && (
                      <span className="text-[#586A89]">
                        {" "}
                        {heroIntroSplit.rest}
                      </span>
                    )}
                  </motion.p>

                  {/* Glossy Royal Blue Pill CTA + Secondary Quick Action */}
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.22, ease: EASE_EXPO }}
                    className="mt-8 flex flex-wrap items-center gap-3"
                  >
                    <a
                      href="#contact"
                      className="btn-glossy-blue group inline-flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-5 text-[14.5px] font-semibold tracking-[-0.015em]"
                    >
                      <img
                        src={settings.portraitUrl}
                        alt=""
                        className="h-8 w-8 rounded-full object-cover ring-2 ring-white/40 transition-transform duration-300 group-hover:scale-105"
                      />
                      <span>{settings.heroCtaLabel}</span>
                    </a>

                    {settings.telegramUrl && (
                      <a
                        href={settings.telegramUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-[#DCE5F4] bg-white px-4 py-2.5 text-[14px] font-semibold tracking-[-0.015em] text-[#0B1426] shadow-[0_2px_8px_rgba(11,20,38,0.03)] transition-all hover:border-[#1652F0] hover:bg-[#F7FAFF] hover:text-[#1652F0]"
                      >
                        <TelegramIcon className="h-4 w-4 text-[#1652F0]" />
                        <span>Telegram DM</span>
                      </a>
                    )}
                  </motion.div>
                </div>

                {/* Right Column: Interactive Fanned 3D Card Deck */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.72, delay: 0.14, ease: EASE_EXPO }}
                >
                  <HeroFannedDeck
                    projects={visibleProjects}
                    onSelectProject={(project) => setSelectedProject(project)}
                  />
                </motion.div>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------
              2. SOCIAL PROOF + CAPABILITY MARQUEE BAR (Framed Hairlines)
              ------------------------------------------------------------ */}
          {settings.showMarquee && (
            <section
              aria-label="Onchain track record and capabilities"
              className="relative z-20 border-y border-[#E5EBF6] bg-white"
            >
              <div className="mx-auto max-w-[1080px] px-5 py-6 sm:px-11 sm:py-7">
                <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                  {/* Left Trust Cluster (LaunchFolio overlapping circles + 5 stars) */}
                  <div className="flex shrink-0 items-center gap-3.5">
                    <div className="flex -space-x-2">
                      {["SD", "OC", "AI", "CT"].map((code, i) => (
                        <span
                          key={code}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[10.5px] font-bold tracking-tight ${
                            i % 2 === 0
                              ? "bg-[#1652F0] text-white"
                              : "bg-[#07122B] text-white"
                          }`}
                        >
                          {code}
                        </span>
                      ))}
                    </div>
                    <div>
                      <div className="flex items-center gap-0.5 text-[#1652F0]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-3.5 w-3.5 fill-current"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <p className="mt-0.5 text-[12.5px] font-semibold tracking-[-0.01em] text-[#4C5D7A]">
                        Onchain since {settings.sinceYear} · {settings.location}
                      </p>
                    </div>
                  </div>

                  {/* Right Continuous Marquee with Smooth Edge Fade */}
                  <div className="marquee-mask w-full min-w-0 flex-1 overflow-hidden">
                    <div className="animate-lf-marquee flex w-max items-center gap-8">
                      {[...marqueeItems, ...marqueeItems].map((word, idx) => (
                        <div
                          key={`${word}-${idx}`}
                          className="flex items-center gap-2.5 text-[13.5px] font-semibold tracking-[0.04em] text-[#6A7B99]"
                        >
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#1652F0]/60" />
                          <span>{word}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ------------------------------------------------------------
              3. LATEST COMMUNITIES / WORK GRID (2x2 LaunchFolio Showcase)
              ------------------------------------------------------------ */}
          {settings.showProjects && visibleProjects.length > 0 && (
            <section
              id="work"
              className="relative z-20 py-20 sm:py-28"
            >
              <div className="mx-auto max-w-[1080px] px-5 sm:px-11">
                <BlurReveal className="flex flex-col gap-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <h2 className="font-display text-[clamp(2rem,1.45rem+2.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance">
                      <span className="text-[#7A8AA6]">
                        {projectsSplit.muted}{" "}
                      </span>
                      <span className="text-[#0B1426]">
                        {projectsSplit.strong}
                        <span className="text-[#1652F0]">.</span>
                      </span>
                    </h2>
                    <span className="text-[13px] font-semibold text-[#7A8AA6] tabular-nums">
                      {String(visibleProjects.length).padStart(2, "0")} Active &amp; Past Ecosystems
                    </span>
                  </div>

                  {/* Spring Category Filter Pills (single clean horizontal rail) */}
                  {categories.length > 0 && (
                    <div
                      role="tablist"
                      aria-label="Filter communities by category"
                      className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full border border-[#E5EBF6] bg-[#F7FAFF] p-1"
                    >
                      {categories.map((cat) => {
                        const isActive = activeCategory === cat;
                        return (
                          <button
                            key={cat}
                            role="tab"
                            aria-selected={isActive}
                            type="button"
                            onClick={() => setActiveCategory(cat)}
                            className={`relative shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                              isActive
                                ? "text-white"
                                : "text-[#586A89] hover:text-[#0B1426]"
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="work-category-pill"
                                transition={SPRING_SNAPPY}
                                className="absolute inset-0 rounded-full bg-[#1652F0] shadow-[0_2px_8px_rgba(22,82,240,0.35)]"
                              />
                            )}
                            <span className="relative z-10">{cat}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </BlurReveal>

                {/* 2x2 Project Cards Grid */}
                <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2">
                  <AnimatePresence mode="popLayout">
                    {filteredProjects.map((project, idx) => (
                      <motion.article
                        key={project.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{
                          duration: 0.5,
                          delay: idx * 0.06,
                          ease: EASE_EXPO,
                        }}
                        className="group"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="block w-full cursor-pointer text-left focus-visible:outline-none"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] border border-[#E5EBF6] bg-[#F4F7FE] shadow-[0_6px_20px_-14px_rgba(11,20,38,0.2)] transition-shadow duration-300 group-hover:shadow-[0_20px_40px_-20px_rgba(22,82,240,0.3)]">
                            <img
                              src={project.imageUrl}
                              alt={project.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                            />

                            {/* Floating LaunchFolio-style hover pill */}
                            <div className="pointer-events-none absolute right-4 bottom-4 translate-y-2 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1652F0] px-3.5 py-1.5 text-[12.5px] font-semibold text-white shadow-[0_8px_20px_rgba(22,82,240,0.45)]">
                                View Case
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </div>

                          {/* Exact LaunchFolio Bottom Card Metadata Row */}
                          <div className="mt-3.5 flex items-baseline justify-between gap-4 px-0.5">
                            <div>
                              <h3 className="font-display text-[17.5px] font-semibold tracking-[-0.02em] text-[#0B1426] transition-colors group-hover:text-[#1652F0]">
                                {project.name}
                              </h3>
                              <p className="mt-0.5 text-[13.5px] font-medium text-[#64748B]">
                                {project.role} / {project.category}
                              </p>
                            </div>
                            <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-[#586A89] transition-colors group-hover:text-[#1652F0]">
                              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              View Project
                            </span>
                          </div>
                        </button>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Centered View More Link (LaunchFolio rhythm) */}
                {settings.xUrl && (
                  <div className="mt-14 flex justify-center">
                    <a
                      href={settings.xUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1.5 rounded-full border border-[#DCE5F4] bg-[#F7FAFF] px-5 py-2.5 text-[13.5px] font-semibold text-[#0B1426] transition-all hover:border-[#1652F0] hover:bg-[#1652F0] hover:text-white"
                    >
                      <span>Follow live community work on X</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ------------------------------------------------------------
              4. FEATURED PULL QUOTE BAND (LaunchFolio Editorial Interlude)
              ------------------------------------------------------------ */}
          <section className="relative z-20 border-t border-[#E5EBF6] py-20 sm:py-28">
            <div className="mx-auto max-w-[1080px] px-5 sm:px-11">
              <BlurReveal className="mx-auto max-w-[740px] text-center">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF4FF] font-display text-[22px] font-bold text-[#1652F0]"
                >
                  &ldquo;
                </span>
                <blockquote className="mt-5 font-display text-[clamp(1.45rem,1.1rem+1.35vw,2.15rem)] font-medium leading-[1.34] tracking-[-0.03em] text-[#0B1426] text-balance">
                  &ldquo;{settings.aboutPullQuote}&rdquo;
                </blockquote>
                <div className="mt-7 inline-flex items-center gap-3">
                  <img
                    src={settings.portraitUrl}
                    alt={settings.displayName}
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-[#EEF4FF]"
                  />
                  <div className="text-left">
                    <p className="font-display text-[14px] font-semibold text-[#0B1426]">
                      {settings.displayName}
                    </p>
                    <p className="text-[12.5px] font-medium text-[#64748B]">
                      {settings.roleTitle}
                    </p>
                  </div>
                </div>
              </BlurReveal>
            </div>
          </section>

          {/* ------------------------------------------------------------
              5. SERVICES & MODERATION STACK (LaunchFolio 2-Column Split)
              ------------------------------------------------------------ */}
          <section
            id="services"
            className="relative z-20 border-t border-[#E5EBF6] py-20 sm:py-28"
          >
            <div className="mx-auto max-w-[1080px] px-5 sm:px-11">
              <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
                {/* Left Sticky Column */}
                <div className="lg:sticky lg:top-28">
                  <BlurReveal>
                    <h2 className="font-display text-[clamp(2rem,1.45rem+2.1vw,3.35rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance">
                      <span className="block text-[#7A8AA6]">
                        Services that
                      </span>
                      <span className="block text-[#0B1426]">
                        protect &amp; grow
                        <span className="text-[#1652F0]">.</span>
                      </span>
                    </h2>
                    <p className="mt-4 max-w-[38ch] text-[15.5px] leading-relaxed text-[#586A89]">
                      End-to-end Discord and Telegram operations built for fast-moving Solana and Web3 communities.
                    </p>
                  </BlurReveal>

                  {/* Signature LaunchFolio "My tech stack" square bordered tiles */}
                  <BlurReveal delay={0.08} className="mt-9">
                    <p className="font-display text-[14px] font-semibold tracking-[-0.015em] text-[#0B1426]">
                      My moderation stack
                    </p>
                    <div className="mt-3.5 grid grid-cols-3 gap-2.5 sm:max-w-[340px]">
                      {MOD_STACK.map((tool) => (
                        <div
                          key={tool.name}
                          className="group flex flex-col items-start justify-between rounded-xl border border-[#DCE5F4] bg-white p-3 shadow-[0_2px_8px_rgba(11,20,38,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#1652F0]"
                        >
                          <span className="font-display text-[13px] font-semibold text-[#0B1426] group-hover:text-[#1652F0]">
                            {tool.name}
                          </span>
                          <span className="mt-1 text-[11px] font-medium text-[#7A8AA6]">
                            {tool.tag}
                          </span>
                        </div>
                      ))}
                    </div>
                  </BlurReveal>
                </div>

                {/* Right Column: Glossy Royal-Blue Service Discs (wired to CMS skills) */}
                <div>
                  <div className="space-y-4">
                    {visibleSkills.map((skill, idx) => (
                      <BlurReveal key={skill.id} delay={idx * 0.06}>
                        <div className="group rounded-[18px] border border-[#E5EBF6] bg-white p-5 transition-all duration-300 hover:border-[#B6CBF2] hover:bg-[#FAFDFE] hover:shadow-[0_12px_28px_-16px_rgba(22,82,240,0.2)]">
                          <div className="flex items-start gap-4">
                            <div className="badge-glossy-blue flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:scale-105">
                              {getServiceIcon(skill.title, idx)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-3">
                                <h3 className="font-display text-[18.5px] font-semibold tracking-[-0.02em] text-[#0B1426]">
                                  {skill.title}
                                </h3>
                                <span className="shrink-0 rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[12px] font-semibold text-[#1652F0] tabular-nums">
                                  {skill.percentage}%
                                </span>
                              </div>
                              <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#586A89]">
                                {skill.description}
                              </p>
                              {/* Subtle progress indicator hairline */}
                              <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF4FF]">
                                <motion.div
                                  initial={{ scaleX: 0 }}
                                  whileInView={{ scaleX: skill.percentage / 100 }}
                                  viewport={{ once: true, amount: 0.4 }}
                                  transition={{
                                    duration: 0.85,
                                    delay: 0.1 + idx * 0.08,
                                    ease: EASE_EXPO,
                                  }}
                                  style={{ transformOrigin: "left" }}
                                  className="h-full w-full rounded-full bg-gradient-to-r from-[#1652F0] to-[#3B82F6]"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </BlurReveal>
                    ))}
                  </div>

                  {/* Live CMS Metrics Bento Strip */}
                  {settings.showMetrics && visibleMetrics.length > 0 && (
                    <BlurReveal delay={0.14} className="mt-6">
                      <div className="grid grid-cols-1 divide-y divide-[#DCE5F4] overflow-hidden rounded-[18px] border border-[#DCE5F4] bg-[#F7FAFF] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                        {visibleMetrics.map((metric) => (
                          <div key={metric.id} className="p-5">
                            <p className="font-display text-[28px] font-semibold tracking-[-0.035em] text-[#1652F0] tabular-nums">
                              {metric.value}
                            </p>
                            <p className="mt-1 text-[13px] font-medium text-[#586A89]">
                              {metric.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    </BlurReveal>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------
              6. ABOUT & WORK HISTORY STACKED DECK (Signature LaunchFolio!)
              ------------------------------------------------------------ */}
          <section
            id="about"
            className="relative z-20 border-t border-[#E5EBF6] py-20 sm:py-28"
          >
            <div className="mx-auto max-w-[1080px] px-5 sm:px-11">
              <BlurReveal>
                <h2 className="max-w-[18ch] font-display text-[clamp(2rem,1.45rem+2.2vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance">
                  <span className="text-[#7A8AA6]">Building communities </span>
                  <span className="text-[#0B1426]">
                    people actually trust
                    <span className="text-[#1652F0]">.</span>
                  </span>
                </h2>
              </BlurReveal>

              <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-[0.86fr_1.14fr] lg:gap-14">
                {/* Left Column: Portrait + Social Badges + Stacked Work History Deck */}
                <BlurReveal>
                  <div className="relative overflow-hidden rounded-[20px] border border-[#DCE5F4] bg-[#0B1426] shadow-[0_14px_34px_-16px_rgba(11,20,38,0.25)]">
                    <img
                      src={settings.portraitUrl}
                      alt={`${settings.displayName} portrait`}
                      className="aspect-[4/4.2] w-full object-cover"
                    />
                    {/* Bottom-right glass circular social icons (exact LaunchFolio detail) */}
                    <div className="absolute right-3.5 bottom-3.5 flex items-center gap-2">
                      {settings.xUrl && (
                        <a
                          href={settings.xUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="X profile"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#07122B]/70 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-[#1652F0]"
                        >
                          <XLogoIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {settings.telegramUrl && (
                        <a
                          href={settings.telegramUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Telegram"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#07122B]/70 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-[#1652F0]"
                        >
                          <TelegramIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {settings.discordUrl && (
                        <a
                          href={settings.discordUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Discord"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#07122B]/70 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-[#1652F0]"
                        >
                          <DiscordIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Identity caption under photo */}
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <p className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[#0B1426]">
                        {settings.displayName}
                      </p>
                      <p className="text-[13.5px] font-medium text-[#64748B]">
                        {settings.roleTitle}
                      </p>
                    </div>
                    <span className="rounded-full border border-[#DCE5F4] bg-[#F7FAFF] px-3 py-1 text-[12px] font-semibold text-[#1652F0]">
                      {settings.handle}
                    </span>
                  </div>

                  {/* Interactive Stacked Work History Deck (wired to CMS experiences) */}
                  {settings.showExperience && visibleExperiences.length > 0 && (
                    <WorkHistoryDeck
                      experiences={visibleExperiences}
                      heading={settings.experienceHeading || "My work history"}
                    />
                  )}
                </BlurReveal>

                {/* Right Column: Editorial Two-Tone Bio + Handwritten Signature */}
                <BlurReveal delay={0.1} className="space-y-6 lg:pt-2">
                  <p className="text-[17px] leading-[1.6] tracking-[-0.015em] text-pretty sm:text-[18.5px]">
                    <strong className="font-semibold text-[#0B1426]">
                      {aboutBioSplit.lead}
                    </strong>
                    {aboutBioSplit.rest && (
                      <span className="text-[#586A89]">
                        {" "}
                        {aboutBioSplit.rest}
                      </span>
                    )}
                  </p>

                  <p className="text-[16.5px] leading-[1.65] tracking-[-0.01em] text-[#586A89] text-pretty">
                    <strong className="font-semibold text-[#0B1426]">
                      Good Web3 moderation is invisible when it works.
                    </strong>{" "}
                    Members feel safe asking beginner questions, phishing links get removed in seconds, and founders receive structured weekly sentiment instead of noisy chat logs. Whether supporting a high-volume Solana launch or nurturing long-term protocol holders, I bring the same steady energy every day.
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="rounded-2xl border border-[#E5EBF6] bg-[#F7FAFF] p-4">
                      <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#7A8AA6]">
                        Base Ecosystem
                      </p>
                      <p className="mt-1 font-display text-[15.5px] font-semibold text-[#0B1426]">
                        {settings.location}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#E5EBF6] bg-[#F7FAFF] p-4">
                      <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#7A8AA6]">
                        Active Since
                      </p>
                      <p className="mt-1 font-display text-[15.5px] font-semibold text-[#0B1426]">
                        September {settings.sinceYear}
                      </p>
                    </div>
                  </div>

                  {/* Signature LaunchFolio Cursive Sign-Off */}
                  <HandwrittenSignature label={settings.signatureText} />
                </BlurReveal>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------
              7. ENGAGEMENT MODELS & PROCESS BENTO (LaunchFolio Bento Adapted)
              ------------------------------------------------------------ */}
          <section className="relative z-20 border-t border-[#E5EBF6] py-20 sm:py-28">
            <div className="mx-auto max-w-[1080px] px-5 sm:px-11">
              <BlurReveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <h2 className="font-display text-[clamp(2rem,1.45rem+2.1vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance">
                  <span className="block text-[#7A8AA6]">Simple scope.</span>
                  <span className="block text-[#0B1426]">
                    Zero server chaos<span className="text-[#1652F0]">.</span>
                  </span>
                </h2>
                <p className="max-w-[34ch] text-[15px] leading-relaxed text-[#586A89]">
                  <strong className="font-semibold text-[#0B1426]">
                    Clear collaboration, no friction.
                  </strong>{" "}
                  Choose monthly community leadership or focused launch-week coverage.
                </p>
              </BlurReveal>

              {/* 3-Step Mini Process Strip */}
              <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
                {[
                  {
                    step: "01",
                    title: "Audit & Harden",
                    desc: "Review roles, permissions, verification gates, and anti-raid bot rules on day one.",
                  },
                  {
                    step: "02",
                    title: "Daily Moderation",
                    desc: "Keep Discord and Telegram welcoming, clear tickets quickly, and host live activities.",
                  },
                  {
                    step: "03",
                    title: "Weekly Pulse",
                    desc: "Deliver crisp community sentiment reports and growth takeaways to your core team.",
                  },
                ].map((item, idx) => (
                  <BlurReveal key={item.step} delay={idx * 0.06}>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#EEF4FF] text-[11px] font-bold text-[#1652F0] tabular-nums">
                          {item.step}
                        </span>
                        <h3 className="font-display text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B1426]">
                          {item.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-[14px] leading-relaxed text-[#586A89]">
                        {item.desc}
                      </p>
                    </div>
                  </BlurReveal>
                ))}
              </div>

              {/* Signature LaunchFolio 3-Card Bento Grid */}
              <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Top-Left: Tilted Royal-Blue Mod Pass Card */}
                <BlurReveal className="flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#DCE5F4] bg-[#F7FAFF] p-6 lg:col-span-5">
                  <div className="relative py-4">
                    <motion.div
                      whileHover={{ rotate: -1, y: -4 }}
                      transition={SPRING_SNAPPY}
                      className="mx-auto max-w-[290px] -rotate-3 rounded-[20px] border border-[#3B82F6]/40 bg-gradient-to-br from-[#1D5BFF] via-[#1652F0] to-[#0B2D8A] p-5 text-white shadow-[0_24px_45px_-16px_rgba(22,82,240,0.6)]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-white/95 backdrop-blur-sm">
                          24/7 RAID DEFENSE
                        </span>
                        <ShieldCheck className="h-5 w-5 text-white/90" />
                      </div>
                      <p className="mt-7 font-display text-[19px] font-semibold leading-[1.2] tracking-[-0.025em]">
                        Dedicated Web3 moderation for teams moving fast.
                      </p>
                      <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-3 text-[11.5px] font-medium text-white/80">
                        <span>{settings.displayName}</span>
                        <span>{settings.location}</span>
                      </div>
                    </motion.div>
                  </div>

                  <div className="mt-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5F4] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#0B1426]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                      Slots open
                    </span>
                    <h3 className="mt-3 font-display text-[24px] font-semibold tracking-[-0.03em] text-[#0B1426]">
                      Partner with Ayo
                    </h3>
                    <p className="mt-1 text-[13.5px] text-[#586A89]">
                      Flexible hours tailored to your global holder timezone.
                    </p>
                  </div>
                </BlurReveal>

                {/* Top-Right: Monthly Retainer Deliverables Card */}
                <BlurReveal
                  delay={0.07}
                  className="flex flex-col justify-between rounded-[22px] border border-[#DCE5F4] bg-white p-7 shadow-[0_8px_28px_-18px_rgba(11,20,38,0.12)] lg:col-span-7"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#1652F0]">
                        Most Popular
                      </span>
                      <span className="text-[13px] font-semibold text-[#7A8AA6]">
                        Monthly Retainer
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-[26px] font-semibold tracking-[-0.03em] text-[#0B1426]">
                      Full Community Management
                    </h3>
                    <p className="mt-1.5 text-[14.5px] text-[#586A89]">
                      Consistent daily presence across Discord &amp; Telegram so your founders stay focused on shipping.
                    </p>

                    <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        "Discord & Telegram moderation",
                        "Wick & Carl-bot security setup",
                        "Anti-phishing & raid response",
                        "Fast ticket & onboarding support",
                        "AMA, Spaces & quest coordination",
                        "Weekly team sentiment reports",
                      ].map((perk) => (
                        <li
                          key={perk}
                          className="flex items-center gap-2.5 text-[14px] font-medium text-[#243452]"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF4FF] text-[#1652F0]">
                            <Check className="h-3 w-3 stroke-[2.5]" />
                          </span>
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#E5EBF6] pt-6">
                    <button
                      type="button"
                      onClick={() =>
                        handlePrefillContact("Full Community Retainer")
                      }
                      className="btn-glossy-blue inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-semibold"
                    >
                      <span>Start a Retainer</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <span className="text-[13px] font-medium text-[#7A8AA6]">
                      Fast 24–48h onboarding
                    </span>
                  </div>
                </BlurReveal>

                {/* Bottom Full-Width Dark Navy Card: Launch Sprint */}
                <BlurReveal
                  delay={0.12}
                  className="rounded-[22px] bg-[#07122B] p-7 text-white shadow-[0_20px_48px_-22px_rgba(7,18,43,0.6)] sm:p-8 lg:col-span-12"
                >
                  <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div className="max-w-[540px]">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11.5px] font-semibold text-[#93C5FD]">
                        <Zap className="h-3.5 w-3.5" />
                        Short-Term War-Room
                      </span>
                      <h3 className="mt-3.5 font-display text-[24px] font-semibold tracking-[-0.03em] text-white sm:text-[26px]">
                        TGE, Testnet &amp; Mint Launch Sprint
                      </h3>
                      <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#A3B6D9]">
                        Need reinforced security, real-time FUD handling, and rapid newcomer support during a major announcement or token launch?
                      </p>
                      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {[
                          "High-volume launch-day chat control",
                          "Fake link & impersonator sweeps",
                          "Announcement & FAQ pin management",
                          "Post-launch recap & handover",
                        ].map((point) => (
                          <div
                            key={point}
                            className="flex items-center gap-2 text-[13.5px] font-medium text-white/90"
                          >
                            <Check className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                            <span>{point}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handlePrefillContact("Launch Sprint / TGE Support")
                        }
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-semibold text-[#07122B] shadow-[0_10px_25px_rgba(0,0,0,0.25)] transition-all hover:scale-[1.02] hover:bg-[#EEF4FF]"
                      >
                        <span>Request Sprint Quote</span>
                        <ArrowUpRight className="h-4 w-4 text-[#1652F0]" />
                      </button>
                    </div>
                  </div>
                </BlurReveal>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------------
              8. TESTIMONIALS GRID (LaunchFolio Clean Bordered Quote Cards)
              ------------------------------------------------------------ */}
          {settings.showReviews && visibleTestimonials.length > 0 && (
            <section
              id="reviews"
              className="relative z-20 border-t border-[#E5EBF6] py-20 sm:py-28"
            >
              <div className="mx-auto max-w-[1080px] px-5 sm:px-11">
                <BlurReveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                  <h2 className="font-display text-[clamp(2rem,1.45rem+2.1vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance">
                    <span className="block text-[#7A8AA6]">
                      Hear from teams
                    </span>
                    <span className="block text-[#0B1426]">
                      I&apos;ve supported
                      <span className="text-[#1652F0]">.</span>
                    </span>
                  </h2>
                  <div className="flex flex-col sm:items-end">
                    <div className="flex items-center gap-1 text-[#1652F0]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-current"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-[13px] font-semibold text-[#586A89]">
                      Trusted across Solana &amp; Web3
                    </p>
                  </div>
                </BlurReveal>

                <div
                  className={`mt-11 grid grid-cols-1 gap-5 ${
                    visibleTestimonials.length >= 3
                      ? "md:grid-cols-3"
                      : "md:grid-cols-2"
                  }`}
                >
                  {visibleTestimonials.map((item, idx) => (
                    <BlurReveal key={item.id} delay={idx * 0.07}>
                      <article className="flex h-full flex-col justify-between rounded-[20px] border border-[#E5EBF6] bg-white p-7 shadow-[0_6px_22px_-16px_rgba(11,20,38,0.14)] transition-colors hover:border-[#B6CBF2]">
                        <div>
                          <span
                            aria-hidden="true"
                            className="font-display text-[32px] leading-none font-bold text-[#1652F0]/80"
                          >
                            &ldquo;
                          </span>
                          <p className="mt-2 text-[15.5px] leading-[1.6] text-[#243452] text-pretty">
                            {item.quote}
                          </p>
                        </div>

                        <div className="mt-7 flex items-center gap-3 border-t border-[#EFF4FC] pt-5">
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF4FF] font-display text-[13px] font-bold text-[#1652F0]">
                            {getInitials(item.authorName)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-display text-[14.5px] font-semibold text-[#0B1426]">
                              {item.authorName}
                            </p>
                            <p className="truncate text-[12.5px] font-medium text-[#64748B]">
                              {item.authorRole}
                            </p>
                          </div>
                        </div>
                      </article>
                    </BlurReveal>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ------------------------------------------------------------
              9. FAQ ACCORDIONS + DIRECT BRIEF CARD (Signature LaunchFolio Split)
              ------------------------------------------------------------ */}
          <section
            id="contact"
            className="relative z-20 border-t border-[#E5EBF6] py-20 sm:py-28"
          >
            <div className="mx-auto max-w-[1080px] px-5 sm:px-11">
              <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
                {/* Left Column: Numbered Native Accessible Accordions */}
                <div>
                  <BlurReveal>
                    <h2 className="font-display text-[clamp(2rem,1.45rem+2.1vw,3.35rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance">
                      <span className="block text-[#7A8AA6]">
                        Your questions
                      </span>
                      <span className="block text-[#0B1426]">
                        answered<span className="text-[#1652F0]">.</span>
                      </span>
                    </h2>
                  </BlurReveal>

                  <div className="mt-9 space-y-3">
                    {FAQ_ITEMS.map((faq, idx) => (
                      <BlurReveal key={faq.num} delay={idx * 0.04}>
                        <details
                          open={idx === 0}
                          className="lf-accordion group rounded-2xl border border-[#DCE5F4] bg-white transition-colors open:border-[#93B4FA] open:bg-[#FAFDFE]"
                        >
                          <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 select-none">
                            <div className="flex items-baseline gap-3.5">
                              <span className="text-[12.5px] font-bold text-[#1652F0] tabular-nums">
                                {faq.num}
                              </span>
                              <span className="font-display text-[15.5px] font-semibold tracking-[-0.015em] text-[#0B1426]">
                                {faq.question}
                              </span>
                            </div>
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F2F6FD] text-[#0B1426] transition-all duration-200 group-open:rotate-45 group-open:bg-[#1652F0] group-open:text-white">
                              <Plus className="h-4 w-4" />
                            </span>
                          </summary>
                          <div className="px-5 pb-5 pl-12 text-[14.5px] leading-relaxed text-[#586A89]">
                            {faq.answer}
                          </div>
                        </details>
                      </BlurReveal>
                    ))}
                  </div>
                </div>

                {/* Right Column: LaunchFolio Discovery & Live Inquiry Brief Card */}
                <BlurReveal delay={0.08} className="lg:sticky lg:top-24">
                  <div className="rounded-[24px] border border-[#DCE5F4] bg-white p-6 shadow-[0_18px_46px_-22px_rgba(11,20,38,0.16)] sm:p-7">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={settings.portraitUrl}
                        alt={settings.displayName}
                        className="h-14 w-14 rounded-full object-cover ring-2 ring-[#EEF4FF]"
                      />
                      <div>
                        <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#1652F0]">
                          Direct Brief
                        </p>
                        <h3 className="font-display text-[21px] font-semibold leading-tight tracking-[-0.025em] text-[#0B1426]">
                          <span className="text-[#7A8AA6]">Ready to grow? </span>
                          Let&apos;s talk.
                        </h3>
                      </div>
                    </div>

                    <p className="mt-3.5 text-[14px] leading-relaxed text-[#586A89]">
                      {settings.contactPrompt}
                    </p>

                    {settings.showContactForm && (
                      <div className="mt-5">
                        {submitted ? (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="rounded-2xl border border-[#BFDBFE] bg-[#EEF4FF] p-5 text-center"
                          >
                            <CheckCircle2 className="mx-auto h-9 w-9 text-[#1652F0]" />
                            <p className="mt-2.5 font-display text-[17px] font-semibold text-[#0B1426]">
                              Brief received!
                            </p>
                            <p className="mt-1 text-[13.5px] text-[#4C5D7A]">
                              Ayo will get back to you quickly via your preferred contact.
                            </p>
                            <button
                              type="button"
                              onClick={() => setSubmitted(false)}
                              className="mt-4 inline-flex items-center rounded-full border border-[#1652F0]/25 bg-white px-4 py-1.5 text-[12.5px] font-semibold text-[#1652F0] hover:bg-[#1652F0] hover:text-white"
                            >
                              Send another message
                            </button>
                          </motion.div>
                        ) : (
                          <form
                            onSubmit={handleInquirySubmit}
                            className="space-y-3"
                          >
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div>
                                <label
                                  htmlFor="brief-name"
                                  className="mb-1 block text-[12px] font-semibold text-[#3E506E]"
                                >
                                  Your Name
                                </label>
                                <input
                                  id="brief-name"
                                  type="text"
                                  required
                                  minLength={2}
                                  value={formState.name}
                                  onChange={(e) =>
                                    setFormState((s) => ({
                                      ...s,
                                      name: e.target.value,
                                    }))
                                  }
                                  placeholder="Alex / Core Team"
                                  className="w-full rounded-xl border border-[#DCE5F4] bg-[#F8FAFF] px-3.5 py-2.5 text-[14px] text-[#0B1426] placeholder:text-[#94A3B8] transition-colors focus:border-[#1652F0] focus:bg-white focus:outline-none"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor="brief-contact"
                                  className="mb-1 block text-[12px] font-semibold text-[#3E506E]"
                                >
                                  X / Telegram / Email
                                </label>
                                <input
                                  id="brief-contact"
                                  type="text"
                                  required
                                  minLength={3}
                                  value={formState.contact}
                                  onChange={(e) =>
                                    setFormState((s) => ({
                                      ...s,
                                      contact: e.target.value,
                                    }))
                                  }
                                  placeholder="@handle or email"
                                  className="w-full rounded-xl border border-[#DCE5F4] bg-[#F8FAFF] px-3.5 py-2.5 text-[14px] text-[#0B1426] placeholder:text-[#94A3B8] transition-colors focus:border-[#1652F0] focus:bg-white focus:outline-none"
                                />
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="brief-project"
                                className="mb-1 block text-[12px] font-semibold text-[#3E506E]"
                              >
                                Protocol / Community Name
                              </label>
                              <input
                                id="brief-project"
                                type="text"
                                value={formState.projectName}
                                onChange={(e) =>
                                  setFormState((s) => ({
                                    ...s,
                                    projectName: e.target.value,
                                  }))
                                }
                                placeholder="e.g. Solana DeFi Protocol"
                                className="w-full rounded-xl border border-[#DCE5F4] bg-[#F8FAFF] px-3.5 py-2.5 text-[14px] text-[#0B1426] placeholder:text-[#94A3B8] transition-colors focus:border-[#1652F0] focus:bg-white focus:outline-none"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor="brief-message"
                                className="mb-1 block text-[12px] font-semibold text-[#3E506E]"
                              >
                                Scope &amp; Details
                              </label>
                              <textarea
                                id="brief-message"
                                rows={3}
                                required
                                minLength={10}
                                value={formState.message}
                                onChange={(e) =>
                                  setFormState((s) => ({
                                    ...s,
                                    message: e.target.value,
                                  }))
                                }
                                placeholder="Tell Ayo about your server size, channels (Discord/Telegram), and goals..."
                                className="w-full resize-none rounded-xl border border-[#DCE5F4] bg-[#F8FAFF] px-3.5 py-2.5 text-[14px] text-[#0B1426] placeholder:text-[#94A3B8] transition-colors focus:border-[#1652F0] focus:bg-white focus:outline-none"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={submitting}
                              className="btn-glossy-blue flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-[14.5px] font-semibold disabled:cursor-not-allowed disabled:opacity-65"
                            >
                              <Send className="h-4 w-4" />
                              <span>
                                {submitting ? "Sending brief..." : "Send Brief"}
                              </span>
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    {/* Quick direct channels */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFF4FC] pt-4">
                      <span className="text-[12px] font-medium text-[#7A8AA6]">
                        Prefer instant DM?
                      </span>
                      <div className="flex items-center gap-2">
                        {settings.telegramUrl && (
                          <a
                            href={settings.telegramUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5F4] bg-[#F7FAFF] px-3 py-1.5 text-[12px] font-semibold text-[#0B1426] transition-colors hover:border-[#1652F0] hover:text-[#1652F0]"
                          >
                            <TelegramIcon className="h-3.5 w-3.5 text-[#1652F0]" />
                            Telegram
                          </a>
                        )}
                        {settings.xUrl && (
                          <a
                            href={settings.xUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5F4] bg-[#F7FAFF] px-3 py-1.5 text-[12px] font-semibold text-[#0B1426] transition-colors hover:border-[#1652F0] hover:text-[#1652F0]"
                          >
                            <XLogoIcon className="h-3 w-3 text-[#0B1426]" />
                            X DM
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </BlurReveal>
              </div>
            </div>
          </section>
        </main>

        {/* ============================================================
            BOTTOM FLOATING QUICK-ACTION PILL (LaunchFolio "Speak to me")
            ============================================================ */}
        <AnimatePresence>
          {showFloatingPill && (
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.94 }}
              transition={SPRING_SNAPPY}
              className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4"
            >
              <div className="pointer-events-auto flex items-center gap-3.5 rounded-full border border-[#DCE5F4] bg-white/90 py-2 pl-5 pr-2 shadow-[0_14px_34px_-10px_rgba(11,20,38,0.22),0_2px_8px_rgba(11,20,38,0.06)] backdrop-blur-md">
                <div className="leading-tight">
                  <p className="font-display text-[13px] font-semibold text-[#0B1426]">
                    Speak to Ayo
                  </p>
                  <p className="text-[11px] font-medium text-[#64748B]">
                    Send brief or Telegram DM
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <a
                    href="#contact"
                    aria-label="Send a brief to Ayo"
                    className="badge-glossy-blue flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform hover:scale-105"
                  >
                    <Mail className="h-4 w-4" />
                  </a>
                  {settings.telegramUrl && (
                    <a
                      href={settings.telegramUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Message Ayo on Telegram"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE5F4] bg-white text-[#1652F0] transition-all hover:scale-105 hover:border-[#1652F0] hover:bg-[#EEF4FF]"
                    >
                      <TelegramIcon className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ============================================================
            FULL-BLEED DEEP ROYAL-NAVY FOOTER (Signature LaunchFolio Close)
            ============================================================ */}
        <footer
          ref={footerRef}
          className="relative overflow-hidden bg-[#07122B] pt-20 text-white sm:pt-24"
        >
          {/* Subtle atmospheric cobalt radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-[320px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(22,82,240,0.28)_0%,rgba(7,18,43,0)_72%)]"
          />

          <div className="relative z-10 mx-auto max-w-[1080px] px-5 sm:px-11">
            {/* Signature Two-Tone Rotating Verb Headline */}
            <h2 className="max-w-[16ch] font-display text-[clamp(2.2rem,1.5rem+2.8vw,4rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-balance">
              <span className="text-white">Let&apos;s </span>
              <RotatingFooterWord
                words={["build", "protect", "scale", "energize"]}
              />
              <span className="block text-[#8DA2C8]">
                your community together.
              </span>
            </h2>

            {/* 3-Column Footer Contact Strip (Email / Direct DM / Social) */}
            <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-3">
              <div>
                <p className="text-[12.5px] font-medium text-[#7D93BA]">
                  Email
                </p>
                {settings.contactEmail ? (
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="group mt-1.5 inline-flex cursor-pointer items-center gap-2 font-display text-[15.5px] font-semibold text-white transition-colors hover:text-[#60A5FA]"
                  >
                    <span>{settings.contactEmail}</span>
                    {copiedEmail ? (
                      <Check className="h-3.5 w-3.5 text-[#4ADE80]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-white/45 transition-colors group-hover:text-[#60A5FA]" />
                    )}
                  </button>
                ) : (
                  <p className="mt-1.5 text-[15px] font-semibold text-white">
                    Use brief form above
                  </p>
                )}
              </div>

              <div>
                <p className="text-[12.5px] font-medium text-[#7D93BA]">
                  Direct Message
                </p>
                {settings.telegramUrl ? (
                  <a
                    href={settings.telegramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 font-display text-[15.5px] font-semibold text-white transition-colors hover:text-[#60A5FA]"
                  >
                    <span>t.me/ayoonchain</span>
                    <ArrowUpRight className="h-4 w-4 text-[#60A5FA]" />
                  </a>
                ) : (
                  <a
                    href="#contact"
                    className="mt-1.5 inline-flex items-center gap-1.5 font-display text-[15.5px] font-semibold text-white hover:text-[#60A5FA]"
                  >
                    Send Brief
                  </a>
                )}
              </div>

              <div>
                <p className="text-[12.5px] font-medium text-[#7D93BA]">
                  Social
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {settings.xUrl && (
                    <a
                      href={settings.xUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-[#07122B] transition-transform hover:scale-105 hover:bg-[#EEF4FF]"
                    >
                      <XLogoIcon className="h-3.5 w-3.5" />
                      <span>{settings.handle}</span>
                    </a>
                  )}
                  {settings.telegramUrl && (
                    <a
                      href={settings.telegramUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Telegram"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#07122B] transition-transform hover:scale-105 hover:bg-[#60A5FA] hover:text-white"
                    >
                      <TelegramIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {settings.discordUrl && (
                    <a
                      href={settings.discordUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Discord"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#07122B] transition-transform hover:scale-105 hover:bg-[#60A5FA] hover:text-white"
                    >
                      <DiscordIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Hairline + Clean Public Navigation Menu (NO admin links!) */}
            <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/10 pt-7 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-6">
                <span className="text-[12px] font-medium text-[#7D93BA]">
                  Menu
                </span>
                {navItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="text-[13.5px] font-semibold text-white/85 transition-colors hover:text-[#60A5FA]"
                  >
                    {item.label}
                  </a>
                ))}
                <a
                  href="#contact"
                  className="text-[13.5px] font-semibold text-white/85 transition-colors hover:text-[#60A5FA]"
                >
                  Contact
                </a>
              </div>

              <p className="text-[12.5px] font-medium text-[#7D93BA]">
                © {new Date().getFullYear()} {settings.displayName} ·{" "}
                {settings.location}
              </p>
            </div>
          </div>

          {/* Signature LaunchFolio Cropped Oversized Bottom Wordmark */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative mt-10 select-none overflow-hidden px-4 text-center"
          >
            <p className="translate-y-[22%] bg-gradient-to-b from-white/90 via-white/35 to-transparent bg-clip-text font-display text-[clamp(4.5rem,17vw,14rem)] font-bold leading-[0.82] tracking-[-0.05em] text-transparent">
              IAMAYO
            </p>
          </div>
        </footer>

        {/* ============================================================
            ACCESSIBLE CASE STUDY QUICK-VIEW MODAL
            ============================================================ */}
        <AnimatePresence>
          {selectedProject && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#07122B]/60 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={SPRING_SNAPPY}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-[600px] overflow-hidden rounded-[24px] border border-[#DCE5F4] bg-white shadow-[0_32px_70px_-20px_rgba(7,18,43,0.45)]"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project preview"
                  className="absolute top-3.5 right-3.5 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#0B1426] shadow-md backdrop-blur-sm transition-colors hover:bg-[#1652F0] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F4F7FE]">
                  <img
                    src={selectedProject.imageUrl}
                    alt={selectedProject.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="p-6 sm:p-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#1652F0]">
                      {selectedProject.category}
                    </span>
                    <span className="rounded-full border border-[#DCE5F4] px-3 py-1 text-[12px] font-semibold text-[#586A89]">
                      {selectedProject.role}
                    </span>
                  </div>

                  <h3
                    id="project-modal-title"
                    className="mt-3.5 font-display text-[24px] font-semibold tracking-[-0.03em] text-[#0B1426]"
                  >
                    {selectedProject.name}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-[#586A89]">
                    Managed daily community health, onboarding, raid protection, and member engagement as{" "}
                    <strong className="font-semibold text-[#0B1426]">
                      {selectedProject.role}
                    </strong>{" "}
                    within the {selectedProject.category} ecosystem.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        handlePrefillContact(
                          `${selectedProject.category} Community Role`
                        )
                      }
                      className="btn-glossy-blue inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-[13.5px] font-semibold"
                    >
                      <span>Hire for similar role</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    {selectedProject.url && (
                      <a
                        href={selectedProject.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5F4] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#0B1426] transition-colors hover:border-[#1652F0] hover:text-[#1652F0]"
                      >
                        <span>Visit link</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
