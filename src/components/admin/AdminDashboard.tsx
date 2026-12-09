"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Check,
  Copy,
  CopyPlus,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  Inbox,
  LogOut,
  MessageSquareQuote,
  Monitor,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { SignatureLogo } from "@/components/SignatureLogo";
import { ThemeProvider, ThemeToggleButton } from "@/components/ThemeSystem";
import {
  MediaUploader,
  type MediaPreset,
} from "@/components/admin/MediaUploader";
import { isVideoMediaUrl } from "@/lib/image-upload";
import type {
  ExperienceItem,
  InquiryItem,
  MetricItem,
  PortfolioData,
  ProjectItem,
  SiteSettings,
  SkillItem,
  TestimonialItem,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type TabId =
  | "profile"
  | "about"
  | "projects"
  | "experience"
  | "reviews"
  | "appearance"
  | "inbox";

interface Props {
  initialData: PortfolioData;
  initialInquiries: InquiryItem[];
  username: string;
}

const INPUT_CLASS =
  "min-h-[44px] w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-mute)] transition-colors focus:border-[var(--accent)] focus:bg-[var(--card)] focus:outline-none";

const TEXTAREA_CLASS =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3.5 text-sm leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-mute)] transition-colors focus:border-[var(--accent)] focus:bg-[var(--card)] focus:outline-none";

const LABEL_CLASS = "text-xs font-semibold text-[var(--ink)]";

const CARD_CLASS =
  "rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-[0_12px_34px_-24px_rgba(6,16,42,0.28)] sm:p-6";

const ICON_BTN_CLASS =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--paper)] text-[var(--ink-soft)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] disabled:opacity-30";

const HERO_PRESETS: MediaPreset[] = [
  {
    label: "Head-Raise Reveal",
    url: "/videos/ayo-hero-reveal.mp4",
    badge: "60fps Video",
  },
  {
    label: "3D Studio Portrait",
    url: "/images/ayo-portrait.jpg",
    badge: "Static",
  },
];

const PROJECT_PRESETS: MediaPreset[] = [
  { label: "Solana Prism", url: "/images/project-solana-defi.jpg" },
  { label: "Glass Rings", url: "/images/project-onchain-hub.jpg" },
  { label: "AI Sphere", url: "/images/project-ai-protocol.jpg" },
  { label: "Blue Sculpture", url: "/images/project-creator-dao.jpg" },
];

function getReplyHref(contact: string): { href: string; label: string } | null {
  const c = contact.trim();
  if (!c) return null;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) {
    return { href: `mailto:${c}`, label: "Reply via Email" };
  }
  if (/^https?:\/\//i.test(c)) {
    return { href: c, label: "Open link" };
  }
  if (/^@[a-zA-Z0-9_]{2,32}$/.test(c)) {
    return { href: `https://x.com/${c.slice(1)}`, label: "Message on X" };
  }
  if (/^t\.me\//i.test(c)) {
    return { href: `https://${c}`, label: "Reply on Telegram" };
  }
  return null;
}

function AdminStudioWorkspace({
  initialData,
  initialInquiries,
  username,
}: Props) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const importInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [heroPreviewDark, setHeroPreviewDark] = useState(false);

  // Live split-preview drawer state
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [previewNonce, setPreviewNonce] = useState(0);

  // Search filters per section
  const [projectSearch, setProjectSearch] = useState("");
  const [expSearch, setExpSearch] = useState("");
  const [reviewSearch, setReviewSearch] = useState("");
  const [inboxSearch, setInboxSearch] = useState("");

  // Two-click delete confirmation key
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // Settings + snapshot
  const [savedSettings, setSavedSettings] = useState<SiteSettings>(
    initialData.settings
  );
  const [settings, setSettings] = useState<SiteSettings>(initialData.settings);
  const [marqueeInput, setMarqueeInput] = useState(
    initialData.settings.marqueeWords.join(", ")
  );

  // Collection states + saved snapshots for per-card dirty tracking
  const [skills, setSkills] = useState<SkillItem[]>(initialData.skills);
  const [savedSkills, setSavedSkills] = useState<SkillItem[]>(
    initialData.skills
  );

  const [projects, setProjects] = useState<ProjectItem[]>(initialData.projects);
  const [savedProjects, setSavedProjects] = useState<ProjectItem[]>(
    initialData.projects
  );

  const [experiences, setExperiences] = useState<ExperienceItem[]>(
    initialData.experiences
  );
  const [savedExperiences, setSavedExperiences] = useState<ExperienceItem[]>(
    initialData.experiences
  );

  const [metrics, setMetrics] = useState<MetricItem[]>(initialData.metrics);
  const [savedMetrics, setSavedMetrics] = useState<MetricItem[]>(
    initialData.metrics
  );

  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(
    initialData.testimonials
  );
  const [savedTestimonials, setSavedTestimonials] = useState<TestimonialItem[]>(
    initialData.testimonials
  );

  const [inquiries, setInquiries] = useState<InquiryItem[]>(initialInquiries);
  const [inboxFilter, setInboxFilter] = useState<
    "all" | "new" | "read" | "archived"
  >("all");

  const [savingSettings, setSavingSettings] = useState(false);
  const [savingAll, setSavingAll] = useState(false);
  const [importingBackup, setImportingBackup] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  // Auto-reset two-click delete confirmation after 3.5s
  useEffect(() => {
    if (!confirmDeleteKey) return;
    const t = window.setTimeout(() => setConfirmDeleteKey(null), 3500);
    return () => window.clearTimeout(t);
  }, [confirmDeleteKey]);

  const bumpPreview = useCallback(() => {
    setPreviewNonce((n) => n + 1);
  }, []);

  const unreadCount = inquiries.filter((i) => i.status === "new").length;

  const settingsDirty = useMemo(() => {
    const parsedWords = marqueeInput
      .split(",")
      .map((w) => w.trim().toUpperCase())
      .filter(Boolean);
    const normalized = {
      ...settings,
      marqueeWords:
        parsedWords.length >= 2 ? parsedWords : settings.marqueeWords,
    };
    return JSON.stringify(normalized) !== JSON.stringify(savedSettings);
  }, [settings, marqueeInput, savedSettings]);

  const dirtySkillIds = useMemo(() => {
    const map = new Map(savedSkills.map((s) => [s.id, JSON.stringify(s)]));
    return new Set(
      skills.filter((s) => map.get(s.id) !== JSON.stringify(s)).map((s) => s.id)
    );
  }, [skills, savedSkills]);

  const dirtyProjectIds = useMemo(() => {
    const map = new Map(savedProjects.map((p) => [p.id, JSON.stringify(p)]));
    return new Set(
      projects
        .filter((p) => map.get(p.id) !== JSON.stringify(p))
        .map((p) => p.id)
    );
  }, [projects, savedProjects]);

  const dirtyExperienceIds = useMemo(() => {
    const map = new Map(savedExperiences.map((e) => [e.id, JSON.stringify(e)]));
    return new Set(
      experiences
        .filter((e) => map.get(e.id) !== JSON.stringify(e))
        .map((e) => e.id)
    );
  }, [experiences, savedExperiences]);

  const dirtyMetricIds = useMemo(() => {
    const map = new Map(savedMetrics.map((m) => [m.id, JSON.stringify(m)]));
    return new Set(
      metrics
        .filter((m) => map.get(m.id) !== JSON.stringify(m))
        .map((m) => m.id)
    );
  }, [metrics, savedMetrics]);

  const dirtyReviewIds = useMemo(() => {
    const map = new Map(
      savedTestimonials.map((t) => [t.id, JSON.stringify(t)])
    );
    return new Set(
      testimonials
        .filter((t) => map.get(t.id) !== JSON.stringify(t))
        .map((t) => t.id)
    );
  }, [testimonials, savedTestimonials]);

  const totalDirtyCount =
    (settingsDirty ? 1 : 0) +
    dirtySkillIds.size +
    dirtyProjectIds.size +
    dirtyExperienceIds.size +
    dirtyMetricIds.size +
    dirtyReviewIds.size;

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [projects, projectSearch]);

  const filteredExperiences = useMemo(() => {
    const q = expSearch.trim().toLowerCase();
    if (!q) return experiences;
    return experiences.filter(
      (e) =>
        e.role.toLowerCase().includes(q) ||
        e.company.toLowerCase().includes(q) ||
        e.period.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q)
    );
  }, [experiences, expSearch]);

  const filteredReviews = useMemo(() => {
    const q = reviewSearch.trim().toLowerCase();
    if (!q) return testimonials;
    return testimonials.filter(
      (r) =>
        r.authorName.toLowerCase().includes(q) ||
        r.authorRole.toLowerCase().includes(q) ||
        r.quote.toLowerCase().includes(q)
    );
  }, [testimonials, reviewSearch]);

  const filteredInquiries = useMemo(() => {
    const q = inboxSearch.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (inboxFilter !== "all" && inq.status !== inboxFilter) return false;
      if (!q) return true;
      return (
        inq.name.toLowerCase().includes(q) ||
        inq.contact.toLowerCase().includes(q) ||
        inq.projectName.toLowerCase().includes(q) ||
        inq.message.toLowerCase().includes(q)
      );
    });
  }, [inquiries, inboxFilter, inboxSearch]);

  const tabs: {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    badge?: number;
    dirty?: boolean;
  }[] = [
    {
      id: "profile",
      label: "Profile & Hero",
      icon: User,
      dirty: settingsDirty && activeTab === "profile",
    },
    {
      id: "about",
      label: "About & Skills",
      icon: Sparkles,
      dirty: dirtySkillIds.size > 0,
    },
    {
      id: "projects",
      label: "Communities",
      icon: FolderKanban,
      dirty: dirtyProjectIds.size > 0,
    },
    {
      id: "experience",
      label: "Experience & Metrics",
      icon: Briefcase,
      dirty: dirtyExperienceIds.size > 0 || dirtyMetricIds.size > 0,
    },
    {
      id: "reviews",
      label: "Reviews",
      icon: MessageSquareQuote,
      dirty: dirtyReviewIds.size > 0,
    },
    {
      id: "appearance",
      label: "Contact, Theme & Security",
      icon: Palette,
    },
    { id: "inbox", label: "Hire Inbox", icon: Inbox, badge: unreadCount },
  ];

  const saveSettings = useCallback(
    async (nextSettings: SiteSettings = settings, silent = false) => {
      setSavingSettings(true);
      try {
        const parsedWords = marqueeInput
          .split(",")
          .map((w) => w.trim().toUpperCase())
          .filter(Boolean);

        const payload = {
          ...nextSettings,
          marqueeWords:
            parsedWords.length >= 2
              ? parsedWords
              : ["MODERATION", "ENGAGEMENT", "SECURITY", "GROWTH"],
        };

        const res = await fetch("/api/admin/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to save settings");
        setSettings(data);
        setSavedSettings(data);
        setMarqueeInput(data.marqueeWords.join(", "));
        bumpPreview();
        if (!silent) toast.success("Site settings published live");
        return true;
      } catch (err) {
        if (!silent) {
          toast.error(
            err instanceof Error ? err.message : "Failed to save settings"
          );
        }
        return false;
      } finally {
        setSavingSettings(false);
      }
    },
    [settings, marqueeInput, bumpPreview]
  );

  const saveSkill = useCallback(
    async (item: SkillItem, silent = false) => {
      setBusyId(`skill-${item.id}`);
      try {
        const res = await fetch("/api/admin/skills", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        const updated: SkillItem = await res.json();
        if (!res.ok) throw new Error("Failed to save skill");
        setSkills((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        setSavedSkills((prev) =>
          prev.map((s) => (s.id === updated.id ? updated : s))
        );
        bumpPreview();
        if (!silent) toast.success("Capability saved");
        return true;
      } catch (err) {
        if (!silent) {
          toast.error(
            err instanceof Error ? err.message : "Failed to save skill"
          );
        }
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [bumpPreview]
  );

  const saveProject = useCallback(
    async (item: ProjectItem, silent = false) => {
      setBusyId(`proj-${item.id}`);
      try {
        const res = await fetch("/api/admin/projects", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        const updated: ProjectItem = await res.json();
        if (!res.ok) throw new Error("Failed to save community");
        setProjects((prev) =>
          prev.map((p) => (p.id === updated.id ? updated : p))
        );
        setSavedProjects((prev) =>
          prev.map((p) => (p.id === updated.id ? updated : p))
        );
        bumpPreview();
        if (!silent) toast.success("Community saved");
        return true;
      } catch (err) {
        if (!silent) {
          toast.error(
            err instanceof Error ? err.message : "Failed to save community"
          );
        }
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [bumpPreview]
  );

  const saveExperience = useCallback(
    async (item: ExperienceItem, silent = false) => {
      setBusyId(`exp-${item.id}`);
      try {
        const res = await fetch("/api/admin/experiences", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        const updated: ExperienceItem = await res.json();
        if (!res.ok) throw new Error("Failed to save experience");
        setExperiences((prev) =>
          prev.map((e) => (e.id === updated.id ? updated : e))
        );
        setSavedExperiences((prev) =>
          prev.map((e) => (e.id === updated.id ? updated : e))
        );
        bumpPreview();
        if (!silent) toast.success("Experience saved");
        return true;
      } catch (err) {
        if (!silent) {
          toast.error(err instanceof Error ? err.message : "Failed to save");
        }
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [bumpPreview]
  );

  const saveMetric = useCallback(
    async (item: MetricItem, silent = false) => {
      setBusyId(`met-${item.id}`);
      try {
        const res = await fetch("/api/admin/metrics", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        const updated: MetricItem = await res.json();
        if (!res.ok) throw new Error("Failed to save metric");
        setMetrics((prev) =>
          prev.map((m) => (m.id === updated.id ? updated : m))
        );
        setSavedMetrics((prev) =>
          prev.map((m) => (m.id === updated.id ? updated : m))
        );
        bumpPreview();
        if (!silent) toast.success("Metric saved");
        return true;
      } catch (err) {
        if (!silent) {
          toast.error(err instanceof Error ? err.message : "Failed to save");
        }
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [bumpPreview]
  );

  const saveTestimonial = useCallback(
    async (item: TestimonialItem, silent = false) => {
      setBusyId(`rev-${item.id}`);
      try {
        const res = await fetch("/api/admin/testimonials", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        const updated: TestimonialItem = await res.json();
        if (!res.ok) throw new Error("Failed to save review");
        setTestimonials((prev) =>
          prev.map((t) => (t.id === updated.id ? updated : t))
        );
        setSavedTestimonials((prev) =>
          prev.map((t) => (t.id === updated.id ? updated : t))
        );
        bumpPreview();
        if (!silent) toast.success("Review saved");
        return true;
      } catch (err) {
        if (!silent) {
          toast.error(err instanceof Error ? err.message : "Failed to save");
        }
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [bumpPreview]
  );

  const saveAllDirty = useCallback(async () => {
    if (totalDirtyCount === 0 || savingAll) return;
    setSavingAll(true);
    try {
      const jobs: Promise<boolean>[] = [];
      if (settingsDirty) jobs.push(saveSettings(settings, true));
      for (const s of skills) {
        if (dirtySkillIds.has(s.id)) jobs.push(saveSkill(s, true));
      }
      for (const p of projects) {
        if (dirtyProjectIds.has(p.id)) jobs.push(saveProject(p, true));
      }
      for (const e of experiences) {
        if (dirtyExperienceIds.has(e.id)) jobs.push(saveExperience(e, true));
      }
      for (const m of metrics) {
        if (dirtyMetricIds.has(m.id)) jobs.push(saveMetric(m, true));
      }
      for (const t of testimonials) {
        if (dirtyReviewIds.has(t.id)) jobs.push(saveTestimonial(t, true));
      }
      const results = await Promise.all(jobs);
      if (results.every(Boolean)) {
        toast.success(`Published ${results.length} update${results.length === 1 ? "" : "s"} live`);
      } else {
        toast.error("Some updates could not be saved — check highlighted fields");
      }
    } finally {
      setSavingAll(false);
    }
  }, [
    totalDirtyCount,
    savingAll,
    settingsDirty,
    settings,
    skills,
    projects,
    experiences,
    metrics,
    testimonials,
    dirtySkillIds,
    dirtyProjectIds,
    dirtyExperienceIds,
    dirtyMetricIds,
    dirtyReviewIds,
    saveSettings,
    saveSkill,
    saveProject,
    saveExperience,
    saveMetric,
    saveTestimonial,
  ]);

  function discardAllDirty() {
    setSettings(savedSettings);
    setMarqueeInput(savedSettings.marqueeWords.join(", "));
    setSkills(savedSkills);
    setProjects(savedProjects);
    setExperiences(savedExperiences);
    setMetrics(savedMetrics);
    setTestimonials(savedTestimonials);
    toast.success("Reverted unpublished edits");
  }

  // Global Cmd/Ctrl + S shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (totalDirtyCount > 0) {
          void saveAllDirty();
        } else {
          toast.info("All changes are already published");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [totalDirtyCount, saveAllDirty]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    toast.success("Signed out");
    router.refresh();
  }

  function requestDelete(key: string, action: () => Promise<void>) {
    if (confirmDeleteKey === key) {
      setConfirmDeleteKey(null);
      void action();
    } else {
      setConfirmDeleteKey(key);
    }
  }

  // ==================== ADD / DUPLICATE / DELETE / REORDER ====================

  async function addSkill(template?: Partial<SkillItem>) {
    setBusyId("add-skill");
    try {
      const res = await fetch("/api/admin/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: template?.title
            ? `${template.title} (Copy)`
            : "New Capability",
          description:
            template?.description ||
            "Describe how you help Web3 teams grow and stay safe.",
          percentage: template?.percentage ?? 90,
          sortOrder: skills.length,
          visible: template?.visible ?? true,
        }),
      });
      const created: SkillItem = await res.json();
      if (!res.ok) throw new Error("Failed to add skill");
      setSkills((prev) => [...prev, created]);
      setSavedSkills((prev) => [...prev, created]);
      bumpPreview();
      toast.success(template ? "Capability duplicated" : "Capability added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add skill");
    } finally {
      setBusyId(null);
    }
  }

  async function removeSkill(id: number) {
    setBusyId(`skill-del-${id}`);
    try {
      const res = await fetch(`/api/admin/skills?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete skill");
      setSkills((prev) => prev.filter((s) => s.id !== id));
      setSavedSkills((prev) => prev.filter((s) => s.id !== id));
      bumpPreview();
      toast.success("Capability deleted");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete skill"
      );
    } finally {
      setBusyId(null);
    }
  }

  async function moveItem<T extends { id: number }>(
    list: T[],
    setList: React.Dispatch<React.SetStateAction<T[]>>,
    setSavedList: React.Dispatch<React.SetStateAction<T[]>>,
    endpoint: string,
    index: number,
    direction: -1 | 1
  ) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const next = [...list];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    const reindexed = next.map((item, idx) => ({ ...item, sortOrder: idx }));
    setList(reindexed);
    const res = await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: reindexed.map((i) => i.id) }),
    });
    if (res.ok) {
      setSavedList(reindexed);
      bumpPreview();
      toast.success("Order updated");
    } else {
      toast.error("Failed to reorder");
    }
  }

  async function addProject(template?: Partial<ProjectItem>) {
    setBusyId("add-project");
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: template?.name ? `${template.name} (Copy)` : "New Web3 Community",
          role: template?.role || "Community Moderator",
          category: template?.category || "Solana",
          url: template?.url || "https://x.com/ayoonchain_",
          imageUrl: template?.imageUrl || "/images/project-solana-defi.jpg",
          accentColor: template?.accentColor || "#1446F0",
          sortOrder: projects.length,
          visible: template?.visible ?? true,
        }),
      });
      const created: ProjectItem = await res.json();
      if (!res.ok) throw new Error("Failed to add community");
      setProjects((prev) => [...prev, created]);
      setSavedProjects((prev) => [...prev, created]);
      bumpPreview();
      toast.success(template ? "Community duplicated" : "Community added");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to add community"
      );
    } finally {
      setBusyId(null);
    }
  }

  async function removeProject(id: number) {
    setBusyId(`proj-del-${id}`);
    try {
      const res = await fetch(`/api/admin/projects?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete community");
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setSavedProjects((prev) => prev.filter((p) => p.id !== id));
      bumpPreview();
      toast.success("Community deleted");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete community"
      );
    } finally {
      setBusyId(null);
    }
  }

  async function addExperience(template?: Partial<ExperienceItem>) {
    setBusyId("add-exp");
    try {
      const res = await fetch("/api/admin/experiences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: template?.role ? `${template.role} (Copy)` : "Community Moderator",
          company: template?.company || "Web3 Protocol",
          companyUrl: template?.companyUrl || "",
          period: template?.period || "2025 - Present",
          description:
            template?.description ||
            "Managed daily community operations, security bots, and holder onboarding across Discord and Telegram.",
          sortOrder: experiences.length,
          visible: template?.visible ?? true,
        }),
      });
      const created: ExperienceItem = await res.json();
      if (!res.ok) throw new Error("Failed to add experience");
      setExperiences((prev) => [...prev, created]);
      setSavedExperiences((prev) => [...prev, created]);
      bumpPreview();
      toast.success(template ? "Role duplicated" : "Experience role added");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to add experience"
      );
    } finally {
      setBusyId(null);
    }
  }

  async function removeExperience(id: number) {
    setBusyId(`exp-del-${id}`);
    try {
      const res = await fetch(`/api/admin/experiences?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete experience");
      setExperiences((prev) => prev.filter((e) => e.id !== id));
      setSavedExperiences((prev) => prev.filter((e) => e.id !== id));
      bumpPreview();
      toast.success("Experience deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setBusyId(null);
    }
  }

  async function addMetric() {
    setBusyId("add-metric");
    try {
      const res = await fetch("/api/admin/metrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          value: "99%",
          label: "Community satisfaction",
          sortOrder: metrics.length,
          visible: true,
        }),
      });
      const created: MetricItem = await res.json();
      if (!res.ok) throw new Error("Failed to add metric");
      setMetrics((prev) => [...prev, created]);
      setSavedMetrics((prev) => [...prev, created]);
      bumpPreview();
      toast.success("Metric added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add metric");
    } finally {
      setBusyId(null);
    }
  }

  async function removeMetric(id: number) {
    setBusyId(`met-del-${id}`);
    try {
      const res = await fetch(`/api/admin/metrics?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete metric");
      setMetrics((prev) => prev.filter((m) => m.id !== id));
      setSavedMetrics((prev) => prev.filter((m) => m.id !== id));
      bumpPreview();
      toast.success("Metric deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setBusyId(null);
    }
  }

  async function addTestimonial(template?: Partial<TestimonialItem>) {
    setBusyId("add-review");
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: template?.authorName
            ? `${template.authorName} (Copy)`
            : "Teammate Name",
          authorRole: template?.authorRole || "Founder, Project",
          authorUrl: template?.authorUrl || "",
          quote:
            template?.quote ||
            "Ayo kept our community engaged, safe from scams, and well-informed through every major launch.",
          sortOrder: testimonials.length,
          visible: template?.visible ?? true,
        }),
      });
      const created: TestimonialItem = await res.json();
      if (!res.ok) throw new Error("Failed to add review");
      setTestimonials((prev) => [...prev, created]);
      setSavedTestimonials((prev) => [...prev, created]);
      bumpPreview();
      toast.success(template ? "Review duplicated" : "Review added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add review");
    } finally {
      setBusyId(null);
    }
  }

  async function removeTestimonial(id: number) {
    setBusyId(`rev-del-${id}`);
    try {
      const res = await fetch(`/api/admin/testimonials?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete review");
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      setSavedTestimonials((prev) => prev.filter((t) => t.id !== id));
      bumpPreview();
      toast.success("Review deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setBusyId(null);
    }
  }

  async function setInquiryState(
    id: number,
    status: "new" | "read" | "archived"
  ) {
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status } : i))
      );
      toast.success(`Marked as ${status}`);
    }
  }

  async function removeInquiry(id: number) {
    const res = await fetch(`/api/admin/inquiries?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      toast.success("Inquiry deleted");
    }
  }

  async function handlePasswordUpdate(e: React.FormEvent) {
    e.preventDefault();
    setChangingPassword(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update password");
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Admin password updated");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update password"
      );
    } finally {
      setChangingPassword(false);
    }
  }

  function applyFreshPortfolio(fresh: PortfolioData) {
    setSettings(fresh.settings);
    setSavedSettings(fresh.settings);
    setMarqueeInput(fresh.settings.marqueeWords.join(", "));
    setSkills(fresh.skills);
    setSavedSkills(fresh.skills);
    setProjects(fresh.projects);
    setSavedProjects(fresh.projects);
    setExperiences(fresh.experiences);
    setSavedExperiences(fresh.experiences);
    setMetrics(fresh.metrics);
    setSavedMetrics(fresh.metrics);
    setTestimonials(fresh.testimonials);
    setSavedTestimonials(fresh.testimonials);
    bumpPreview();
  }

  async function handleResetDefaults() {
    const res = await fetch("/api/admin/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset" }),
    });
    if (res.ok) {
      const fresh: PortfolioData = await res.json();
      applyFreshPortfolio(fresh);
      toast.success("Restored starter content");
    } else {
      toast.error("Reset failed");
    }
  }

  async function handleImportBackup(file: File | undefined) {
    if (!file) return;
    setImportingBackup(true);
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      const res = await fetch("/api/admin/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import", data: parsed }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || "Backup JSON validation failed");
      }
      applyFreshPortfolio(json as PortfolioData);
      toast.success("Portfolio backup imported and published live");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not import JSON backup"
      );
    } finally {
      setImportingBackup(false);
      if (importInputRef.current) importInputRef.current.value = "";
    }
  }

  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }

  return (
    <div className="min-h-dvh bg-[var(--paper)] text-[var(--ink)]">
      {/* Hidden JSON Import Input */}
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        onChange={(e) => void handleImportBackup(e.target.files?.[0])}
      />

      <div className="mx-auto flex max-w-[1520px] flex-col lg:flex-row">
        {/* Sidebar Navigation */}
        <aside className="border-b border-[var(--line)] bg-[var(--card)] p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[288px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-b-0 lg:p-5">
          <div>
            <div className="flex items-center justify-between gap-2 px-1 py-1">
              <div className="flex flex-col">
                <SignatureLogo label={settings.signatureText} />
                <p className="mt-1 text-[11px] font-medium text-[var(--ink-mute)]">
                  CMS Studio · {username}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <ThemeToggleButton tone="adaptive" />
                <Link
                  href="/"
                  target="_blank"
                  aria-label="Open live portfolio in new tab"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--paper)] px-3 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                >
                  <span>Live</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
              </div>
            </div>

            {/* Live Interactive Preview Trigger */}
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="mt-4 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3.5 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[#1446F0] hover:text-white"
            >
              <Monitor className="h-3.5 w-3.5" strokeWidth={1.9} />
              <span>Open Live Site Preview</span>
            </button>

            <nav
              aria-label="CMS sections"
              className="mt-4 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex min-h-[42px] shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2 text-left text-sm font-semibold transition-colors",
                      active
                        ? "bg-[#1446F0] text-white shadow-[0_10px_24px_-12px_rgba(20,70,240,0.65)]"
                        : "text-[var(--ink-soft)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      <span>{tab.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      {tab.dirty && (
                        <span
                          aria-label="Has unsaved changes"
                          className={cn(
                            "h-2 w-2 rounded-full",
                            active ? "bg-white" : "bg-[#1446F0]"
                          )}
                        />
                      )}
                      {tab.badge !== undefined && tab.badge > 0 && (
                        <span
                          className={cn(
                            "tabular-nums rounded-full px-2 py-0.5 text-[11px] font-bold",
                            active
                              ? "bg-white text-[#1446F0]"
                              : "bg-[#1446F0] text-white"
                          )}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-4 lg:mt-0 lg:flex-col lg:items-stretch">
            <div className="grid flex-1 grid-cols-2 gap-2">
              <a
                href="/api/admin/export"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] px-2.5 text-xs font-semibold text-[var(--ink-soft)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Export</span>
              </a>
              <button
                type="button"
                disabled={importingBackup}
                onClick={() => importInputRef.current?.click()}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] px-2.5 text-xs font-semibold text-[var(--ink-soft)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{importingBackup ? "…" : "Import"}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--ink-soft)] transition-colors hover:border-red-400/60 hover:bg-red-500/10 hover:text-red-500"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-5 pb-32 sm:p-8 sm:pb-32 lg:p-10 lg:pb-32">
          {/* Quick Portfolio Overview Bar */}
          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Communities",
                val: `${projects.filter((p) => p.visible).length}/${projects.length}`,
                sub: "visible live",
                tab: "projects" as TabId,
              },
              {
                label: "Experience roles",
                val: `${experiences.filter((e) => e.visible).length}`,
                sub: `${metrics.length} KPI metrics`,
                tab: "experience" as TabId,
              },
              {
                label: "Client reviews",
                val: `${testimonials.filter((t) => t.visible).length}`,
                sub: "auto-rotating",
                tab: "reviews" as TabId,
              },
              {
                label: "New hire briefs",
                val: `${unreadCount}`,
                sub: `${inquiries.length} total`,
                tab: "inbox" as TabId,
                highlight: unreadCount > 0,
              },
            ].map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={() => setActiveTab(stat.tab)}
                className={cn(
                  "rounded-2xl border p-4 text-left transition-colors",
                  stat.highlight
                    ? "border-[var(--accent)]/40 bg-[var(--accent)]/12 hover:border-[var(--accent)]"
                    : "border-[var(--line)] bg-[var(--card)] hover:border-[var(--accent-ink)]/55"
                )}
              >
                <p className="text-xs font-medium text-[var(--ink-mute)]">
                  {stat.label}
                </p>
                <p
                  className={cn(
                    "font-display num mt-1 text-2xl font-extrabold",
                    stat.highlight ? "text-[var(--accent-ink)]" : "text-[var(--ink)]"
                  )}
                >
                  {stat.val}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--ink-mute)]">
                  {stat.sub}
                </p>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* TAB 1: PROFILE & HERO */}
              {activeTab === "profile" && (
                <div className="max-w-4xl space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
                    <div>
                      <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--ink)]">
                        Profile & Hero
                      </h1>
                      <p className="mt-1 text-sm text-[var(--ink-mute)]">
                        Update Ayo&apos;s identity, hero statement, CTA button, and 3D hero reveal video or portrait.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savingSettings}
                      onClick={() => void saveSettings()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1446F0] px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(20,70,240,0.6)] transition-colors hover:bg-[#0D36C4] disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" strokeWidth={1.75} />
                      <span>
                        {savingSettings ? "Publishing…" : "Publish changes"}
                      </span>
                    </button>
                  </div>

                  {/* Live Mini Hero Preview with Light / Dark Preview Switch */}
                  <div
                    className={cn(
                      "relative overflow-hidden rounded-2xl p-6 text-white shadow-[0_24px_54px_-24px_rgba(6,16,42,0.75)] transition-colors duration-500",
                      heroPreviewDark ? "bg-[#08184D]" : "bg-[#1446F0]"
                    )}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-white/75 uppercase">
                        Live Hero Preview
                      </span>
                      <div className="inline-flex rounded-full border border-white/25 bg-black/15 p-0.5 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setHeroPreviewDark(false)}
                          className={cn(
                            "rounded-full px-2.5 py-0.5 transition-colors",
                            !heroPreviewDark
                              ? "bg-white text-[#06102A]"
                              : "text-white/75 hover:text-white"
                          )}
                        >
                          Light
                        </button>
                        <button
                          type="button"
                          onClick={() => setHeroPreviewDark(true)}
                          className={cn(
                            "rounded-full px-2.5 py-0.5 transition-colors",
                            heroPreviewDark
                              ? "bg-white text-[#06102A]"
                              : "text-white/75 hover:text-white"
                          )}
                        >
                          Dark
                        </button>
                      </div>
                    </div>

                    <p className="text-center text-xs font-medium text-white/80">
                      {settings.roleTitle}
                      {settings.sinceYear ? ` · Since ${settings.sinceYear}` : ""}
                    </p>
                    <div className="relative mx-auto mt-3 flex items-center justify-center py-4">
                      <span className="font-display text-6xl font-black tracking-[-0.05em] text-white/95 sm:text-7xl">
                        {settings.displayName
                          .replace(/^iam/i, "")
                          .normalize("NFD")
                          .replace(/[\u0300-\u036f]/g, "")
                          .replace(/[^a-zA-Z0-9]/g, "")
                          .toUpperCase() || "AYO"}
                      </span>
                      <div
                        className={cn(
                          "absolute aspect-[0.76] w-20 overflow-hidden rounded-full bg-[#06102A] shadow-xl ring-4",
                          heroPreviewDark ? "ring-[#08184D]" : "ring-[#1446F0]"
                        )}
                      >
                        {isVideoMediaUrl(settings.portraitUrl) ? (
                          <video
                            key={settings.portraitUrl}
                            src={settings.portraitUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="size-full object-cover"
                          />
                        ) : (
                          <img
                            src={settings.portraitUrl}
                            alt="Hero preview"
                            className="size-full object-cover"
                          />
                        )}
                      </div>
                    </div>
                    <p className="mx-auto mt-2 max-w-md text-center text-xs leading-relaxed text-white/85">
                      {settings.heroIntro}
                    </p>
                    <div className="mt-4 flex justify-center">
                      <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#06102A]">
                        {settings.heroCtaLabel}
                      </span>
                    </div>
                  </div>

                  {/* Hero Portrait / Video Media Uploader */}
                  <div className={CARD_CLASS}>
                    <MediaUploader
                      label="Hero Centerpiece Portrait / Reveal Video"
                      description="Upload a photo, animated GIF, or short MP4/WebM video (head-down -> raise reveal is pre-loaded)."
                      value={settings.portraitUrl}
                      onChange={(url) =>
                        setSettings((prev) => ({ ...prev, portraitUrl: url }))
                      }
                      allowVideoOrGif
                      aspect="portrait"
                      presets={HERO_PRESETS}
                      defaultUrl="/videos/ayo-hero-reveal.mp4"
                    />
                  </div>

                  {/* Identity Fields */}
                  <div className={cn(CARD_CLASS, "space-y-5")}>
                    <h2 className="text-sm font-bold text-[var(--ink)]">
                      Identity & Metadata
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="s-displayName" className={LABEL_CLASS}>
                          Display name (Wordmark source)
                        </label>
                        <input
                          id="s-displayName"
                          value={settings.displayName}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              displayName: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="s-sig" className={LABEL_CLASS}>
                          Accessible brand label
                        </label>
                        <input
                          id="s-sig"
                          value={settings.signatureText}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              signatureText: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="s-handle" className={LABEL_CLASS}>
                          X handle
                        </label>
                        <input
                          id="s-handle"
                          value={settings.handle}
                          onChange={(e) =>
                            setSettings({ ...settings, handle: e.target.value })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1">
                        <label htmlFor="s-role" className={LABEL_CLASS}>
                          Role title
                        </label>
                        <input
                          id="s-role"
                          value={settings.roleTitle}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              roleTitle: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="s-location" className={LABEL_CLASS}>
                          Ecosystem / Location
                        </label>
                        <input
                          id="s-location"
                          value={settings.location}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              location: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="s-since" className={LABEL_CLASS}>
                          Active since year
                        </label>
                        <input
                          id="s-since"
                          value={settings.sinceYear}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              sinceYear: e.target.value,
                            })
                          }
                          placeholder="2022"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Hero Copy & CTA */}
                  <div className={cn(CARD_CLASS, "space-y-5")}>
                    <h2 className="text-sm font-bold text-[var(--ink)]">
                      Opening Statement & Call to Action
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <label htmlFor="s-hero1" className={LABEL_CLASS}>
                            Display statement line 1
                          </label>
                          <span className="num text-[11px] text-[var(--ink-mute)]">
                            {settings.heroLine1.length}/30
                          </span>
                        </div>
                        <input
                          id="s-hero1"
                          maxLength={30}
                          value={settings.heroLine1}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              heroLine1: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <label htmlFor="s-hero2" className={LABEL_CLASS}>
                            Display statement line 2 (blue accent)
                          </label>
                          <span className="num text-[11px] text-[var(--ink-mute)]">
                            {settings.heroLine2.length}/30
                          </span>
                        </div>
                        <input
                          id="s-hero2"
                          maxLength={30}
                          value={settings.heroLine2}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              heroLine2: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <label htmlFor="s-intro" className={LABEL_CLASS}>
                          Hero introduction paragraph
                        </label>
                        <span className="num text-[11px] text-[var(--ink-mute)]">
                          {settings.heroIntro.length}/400
                        </span>
                      </div>
                      <textarea
                        id="s-intro"
                        rows={3}
                        maxLength={400}
                        value={settings.heroIntro}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            heroIntro: e.target.value,
                          })
                        }
                        className={TEXTAREA_CLASS}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="s-cta" className={LABEL_CLASS}>
                          Primary CTA button label
                        </label>
                        <input
                          id="s-cta"
                          value={settings.heroCtaLabel}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              heroCtaLabel: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="s-avail" className={LABEL_CLASS}>
                          Availability note (shown in Contact & Menu)
                        </label>
                        <input
                          id="s-avail"
                          value={settings.availabilityText}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              availabilityText: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: ABOUT & SKILLS */}
              {activeTab === "about" && (
                <div className="max-w-4xl space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
                    <div>
                      <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--ink)]">
                        About & Expertise
                      </h1>
                      <p className="mt-1 text-sm text-[var(--ink-mute)]">
                        Edit your scroll-highlight quote, bio, and capability scores.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savingSettings}
                      onClick={() => void saveSettings()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1446F0] px-5 text-sm font-semibold text-white hover:bg-[#0D36C4]"
                    >
                      <Save className="h-4 w-4" strokeWidth={1.75} />
                      <span>Save About copy</span>
                    </button>
                  </div>

                  <div className={cn(CARD_CLASS, "space-y-4")}>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="a-heading" className={LABEL_CLASS}>
                        Section label
                      </label>
                      <input
                        id="a-heading"
                        value={settings.aboutHeading}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            aboutHeading: e.target.value,
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <label htmlFor="a-quote" className={LABEL_CLASS}>
                          Scroll-highlight pull quote
                        </label>
                        <span className="num text-[11px] text-[var(--ink-mute)]">
                          {settings.aboutPullQuote.length}/500
                        </span>
                      </div>
                      <textarea
                        id="a-quote"
                        rows={3}
                        maxLength={500}
                        value={settings.aboutPullQuote}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            aboutPullQuote: e.target.value,
                          })
                        }
                        className={TEXTAREA_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <label htmlFor="a-bio" className={LABEL_CLASS}>
                          Bio copy
                        </label>
                        <span className="num text-[11px] text-[var(--ink-mute)]">
                          {settings.aboutBio.length}/2000
                        </span>
                      </div>
                      <textarea
                        id="a-bio"
                        rows={5}
                        maxLength={2000}
                        value={settings.aboutBio}
                        onChange={(e) =>
                          setSettings({ ...settings, aboutBio: e.target.value })
                        }
                        className={TEXTAREA_CLASS}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">
                        Expertise Capabilities ({skills.length})
                      </h2>
                      <button
                        type="button"
                        disabled={busyId === "add-skill"}
                        onClick={() => void addSkill()}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1446F0] px-4 text-xs font-semibold text-white hover:bg-[#0D36C4]"
                      >
                        <Plus className="h-4 w-4" strokeWidth={2} />
                        <span>Add capability</span>
                      </button>
                    </div>

                    {skills.map((skill, idx) => {
                      const isDirty = dirtySkillIds.has(skill.id);
                      const delKey = `skill-${skill.id}`;
                      const confirming = confirmDeleteKey === delKey;
                      return (
                        <div
                          key={skill.id}
                          className={cn(
                            CARD_CLASS,
                            "space-y-4",
                            isDirty && "border-[var(--accent)]/50"
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-[var(--ink-mute)]">
                                Capability #{idx + 1}{" "}
                                {!skill.visible && "(Hidden)"}
                              </span>
                              {isDirty && (
                                <span className="rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-ink)]">
                                  Unsaved
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                aria-label="Move skill up"
                                disabled={idx === 0}
                                onClick={() =>
                                  void moveItem(
                                    skills,
                                    setSkills,
                                    setSavedSkills,
                                    "/api/admin/skills",
                                    idx,
                                    -1
                                  )
                                }
                                className={ICON_BTN_CLASS}
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Move skill down"
                                disabled={idx === skills.length - 1}
                                onClick={() =>
                                  void moveItem(
                                    skills,
                                    setSkills,
                                    setSavedSkills,
                                    "/api/admin/skills",
                                    idx,
                                    1
                                  )
                                }
                                className={ICON_BTN_CLASS}
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Duplicate skill"
                                title="Duplicate capability"
                                onClick={() => void addSkill(skill)}
                                className={ICON_BTN_CLASS}
                              >
                                <CopyPlus className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={
                                  skill.visible ? "Hide skill" : "Show skill"
                                }
                                onClick={() => {
                                  const updated = {
                                    ...skill,
                                    visible: !skill.visible,
                                  };
                                  setSkills((prev) =>
                                    prev.map((s) =>
                                      s.id === skill.id ? updated : s
                                    )
                                  );
                                  void saveSkill(updated);
                                }}
                                className={ICON_BTN_CLASS}
                              >
                                {skill.visible ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                aria-label="Delete skill"
                                onClick={() =>
                                  requestDelete(delKey, () =>
                                    removeSkill(skill.id)
                                  )
                                }
                                className={cn(
                                  "inline-flex h-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors",
                                  confirming
                                    ? "border-red-500 bg-red-500 text-white"
                                    : "border-[var(--line)] bg-[var(--paper)] text-red-500 hover:border-red-400/60 hover:bg-red-500/10"
                                )}
                              >
                                {confirming ? (
                                  "Confirm?"
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_220px]">
                            <div className="flex flex-col gap-1.5">
                              <label
                                htmlFor={`sk-t-${skill.id}`}
                                className={LABEL_CLASS}
                              >
                                Title
                              </label>
                              <input
                                id={`sk-t-${skill.id}`}
                                value={skill.title}
                                onChange={(e) =>
                                  setSkills((prev) =>
                                    prev.map((s) =>
                                      s.id === skill.id
                                        ? { ...s, title: e.target.value }
                                        : s
                                    )
                                  )
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <label
                                htmlFor={`sk-p-${skill.id}`}
                                className={LABEL_CLASS}
                              >
                                Strength ({skill.percentage}%)
                              </label>
                              <div className="flex items-center gap-3">
                                <input
                                  type="range"
                                  min={10}
                                  max={100}
                                  value={skill.percentage}
                                  onChange={(e) =>
                                    setSkills((prev) =>
                                      prev.map((s) =>
                                        s.id === skill.id
                                          ? {
                                              ...s,
                                              percentage: Number(
                                                e.target.value
                                              ),
                                            }
                                          : s
                                      )
                                    )
                                  }
                                  className="flex-1 accent-[#1446F0]"
                                />
                                <input
                                  id={`sk-p-${skill.id}`}
                                  type="number"
                                  min={1}
                                  max={100}
                                  value={skill.percentage}
                                  onChange={(e) =>
                                    setSkills((prev) =>
                                      prev.map((s) =>
                                        s.id === skill.id
                                          ? {
                                              ...s,
                                              percentage: Math.min(
                                                100,
                                                Math.max(
                                                  1,
                                                  Number(e.target.value) || 1
                                                )
                                              ),
                                            }
                                          : s
                                      )
                                    )
                                  }
                                  className={cn(
                                    INPUT_CLASS,
                                    "w-20 tabular-nums text-center"
                                  )}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor={`sk-d-${skill.id}`}
                              className={LABEL_CLASS}
                            >
                              Description
                            </label>
                            <textarea
                              id={`sk-d-${skill.id}`}
                              rows={2}
                              value={skill.description}
                              onChange={(e) =>
                                setSkills((prev) =>
                                  prev.map((s) =>
                                    s.id === skill.id
                                      ? { ...s, description: e.target.value }
                                      : s
                                  )
                                )
                              }
                              className={TEXTAREA_CLASS}
                            />
                          </div>

                          <div className="flex justify-end">
                            <button
                              type="button"
                              disabled={busyId === `skill-${skill.id}`}
                              onClick={() => void saveSkill(skill)}
                              className={cn(
                                "inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white transition-colors",
                                isDirty
                                  ? "bg-[#1446F0] hover:bg-[#0D36C4]"
                                  : "bg-[#06102A] hover:bg-[#1446F0]"
                              )}
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>Save capability</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: COMMUNITIES / PROJECTS */}
              {activeTab === "projects" && (
                <div className="max-w-5xl space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
                    <div>
                      <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--ink)]">
                        Communities & Projects ({projects.length})
                      </h1>
                      <p className="mt-1 text-sm text-[var(--ink-mute)]">
                        Upload or paste cover artwork, reorder communities, duplicate entries, and update links.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === "add-project"}
                      onClick={() => void addProject()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1446F0] px-4 text-sm font-semibold text-white hover:bg-[#0D36C4]"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} />
                      <span>Add community</span>
                    </button>
                  </div>

                  {/* Section Heading + Quick Search */}
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div
                      className={cn(
                        CARD_CLASS,
                        "flex flex-col gap-3 sm:flex-row sm:items-end lg:col-span-7"
                      )}
                    >
                      <div className="flex flex-1 flex-col gap-1.5">
                        <label
                          htmlFor="p-section-heading"
                          className={LABEL_CLASS}
                        >
                          Work section heading
                        </label>
                        <input
                          id="p-section-heading"
                          value={settings.projectsHeading}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              projectsHeading: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <button
                        type="button"
                        disabled={savingSettings}
                        onClick={() => void saveSettings()}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1446F0] px-4 text-xs font-semibold text-white hover:bg-[#0D36C4]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save heading</span>
                      </button>
                    </div>

                    <div
                      className={cn(
                        CARD_CLASS,
                        "flex flex-col justify-end gap-1.5 lg:col-span-5"
                      )}
                    >
                      <label htmlFor="p-search" className={LABEL_CLASS}>
                        Filter communities
                      </label>
                      <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-mute)]" />
                        <input
                          id="p-search"
                          type="search"
                          value={projectSearch}
                          onChange={(e) => setProjectSearch(e.target.value)}
                          placeholder="Search name, role, or category…"
                          className={cn(INPUT_CLASS, "pl-10")}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                    {filteredProjects.map((proj) => {
                      const idx = projects.findIndex((p) => p.id === proj.id);
                      const isDirty = dirtyProjectIds.has(proj.id);
                      const delKey = `proj-${proj.id}`;
                      const confirming = confirmDeleteKey === delKey;
                      return (
                        <div
                          key={proj.id}
                          className={cn(
                            CARD_CLASS,
                            "flex flex-col gap-5",
                            isDirty && "border-[var(--accent)]/50"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-[var(--ink-mute)]">
                                Community #{idx + 1}{" "}
                                {!proj.visible && "(Hidden)"}
                              </span>
                              {isDirty && (
                                <span className="rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-ink)]">
                                  Unsaved
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                aria-label="Move project up"
                                disabled={idx <= 0 || Boolean(projectSearch)}
                                onClick={() =>
                                  void moveItem(
                                    projects,
                                    setProjects,
                                    setSavedProjects,
                                    "/api/admin/projects",
                                    idx,
                                    -1
                                  )
                                }
                                className={ICON_BTN_CLASS}
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Move project down"
                                disabled={
                                  idx >= projects.length - 1 ||
                                  Boolean(projectSearch)
                                }
                                onClick={() =>
                                  void moveItem(
                                    projects,
                                    setProjects,
                                    setSavedProjects,
                                    "/api/admin/projects",
                                    idx,
                                    1
                                  )
                                }
                                className={ICON_BTN_CLASS}
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Duplicate project"
                                title="Duplicate community"
                                onClick={() => void addProject(proj)}
                                className={ICON_BTN_CLASS}
                              >
                                <CopyPlus className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={
                                  proj.visible ? "Hide project" : "Show project"
                                }
                                onClick={() => {
                                  const updated = {
                                    ...proj,
                                    visible: !proj.visible,
                                  };
                                  setProjects((prev) =>
                                    prev.map((p) =>
                                      p.id === proj.id ? updated : p
                                    )
                                  );
                                  void saveProject(updated);
                                }}
                                className={ICON_BTN_CLASS}
                              >
                                {proj.visible ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                aria-label="Delete project"
                                onClick={() =>
                                  requestDelete(delKey, () =>
                                    removeProject(proj.id)
                                  )
                                }
                                className={cn(
                                  "inline-flex h-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors",
                                  confirming
                                    ? "border-red-500 bg-red-500 text-white"
                                    : "border-[var(--line)] bg-[var(--paper)] text-red-500 hover:border-red-400/60 hover:bg-red-500/10"
                                )}
                              >
                                {confirming ? (
                                  "Confirm?"
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          <MediaUploader
                            label="Cover Artwork"
                            value={proj.imageUrl}
                            onChange={(url) =>
                              setProjects((prev) =>
                                prev.map((p) =>
                                  p.id === proj.id ? { ...p, imageUrl: url } : p
                                )
                              )
                            }
                            aspect="card"
                            presets={PROJECT_PRESETS}
                            defaultUrl="/images/project-solana-defi.jpg"
                          />

                          <div className="grid grid-cols-1 gap-3">
                            <div className="flex flex-col gap-1">
                              <label
                                htmlFor={`p-name-${proj.id}`}
                                className={LABEL_CLASS}
                              >
                                Community / Project name
                              </label>
                              <input
                                id={`p-name-${proj.id}`}
                                value={proj.name}
                                onChange={(e) =>
                                  setProjects((prev) =>
                                    prev.map((p) =>
                                      p.id === proj.id
                                        ? { ...p, name: e.target.value }
                                        : p
                                    )
                                  )
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="flex flex-col gap-1">
                                <label
                                  htmlFor={`p-role-${proj.id}`}
                                  className={LABEL_CLASS}
                                >
                                  Your role
                                </label>
                                <input
                                  id={`p-role-${proj.id}`}
                                  value={proj.role}
                                  onChange={(e) =>
                                    setProjects((prev) =>
                                      prev.map((p) =>
                                        p.id === proj.id
                                          ? { ...p, role: e.target.value }
                                          : p
                                      )
                                    )
                                  }
                                  className={INPUT_CLASS}
                                />
                              </div>
                              <div className="flex flex-col gap-1">
                                <label
                                  htmlFor={`p-cat-${proj.id}`}
                                  className={LABEL_CLASS}
                                >
                                  Category
                                </label>
                                <input
                                  id={`p-cat-${proj.id}`}
                                  value={proj.category}
                                  onChange={(e) =>
                                    setProjects((prev) =>
                                      prev.map((p) =>
                                        p.id === proj.id
                                          ? { ...p, category: e.target.value }
                                          : p
                                      )
                                    )
                                  }
                                  className={INPUT_CLASS}
                                />
                              </div>
                            </div>
                            <div className="flex flex-col gap-1">
                              <label
                                htmlFor={`p-url-${proj.id}`}
                                className={LABEL_CLASS}
                              >
                                Project link (X or website)
                              </label>
                              <input
                                id={`p-url-${proj.id}`}
                                value={proj.url}
                                onChange={(e) =>
                                  setProjects((prev) =>
                                    prev.map((p) =>
                                      p.id === proj.id
                                        ? { ...p, url: e.target.value }
                                        : p
                                    )
                                  )
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                          </div>

                          <div className="mt-auto flex justify-end pt-1">
                            <button
                              type="button"
                              disabled={busyId === `proj-${proj.id}`}
                              onClick={() => void saveProject(proj)}
                              className={cn(
                                "inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white transition-colors",
                                isDirty
                                  ? "bg-[#1446F0] hover:bg-[#0D36C4]"
                                  : "bg-[#06102A] hover:bg-[#1446F0]"
                              )}
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>Save community</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 4: EXPERIENCE & METRICS */}
              {activeTab === "experience" && (
                <div className="max-w-4xl space-y-10">
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
                      <div>
                        <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--ink)]">
                          Work Experience ({experiences.length})
                        </h1>
                        <p className="mt-1 text-sm text-[var(--ink-mute)]">
                          Add moderation roles, update dates, reorder entries, duplicate, or toggle visibility.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === "add-exp"}
                        onClick={() => void addExperience()}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1446F0] px-4 text-sm font-semibold text-white hover:bg-[#0D36C4]"
                      >
                        <Plus className="h-4 w-4" strokeWidth={2} />
                        <span>Add experience</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      <div
                        className={cn(
                          CARD_CLASS,
                          "flex flex-col gap-3 sm:flex-row sm:items-end lg:col-span-7"
                        )}
                      >
                        <div className="flex flex-1 flex-col gap-1.5">
                          <label
                            htmlFor="ex-section-heading"
                            className={LABEL_CLASS}
                          >
                            Experience section heading
                          </label>
                          <input
                            id="ex-section-heading"
                            value={settings.experienceHeading}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                experienceHeading: e.target.value,
                              })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                        <button
                          type="button"
                          disabled={savingSettings}
                          onClick={() => void saveSettings()}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1446F0] px-4 text-xs font-semibold text-white hover:bg-[#0D36C4]"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Save heading</span>
                        </button>
                      </div>
                      <div
                        className={cn(
                          CARD_CLASS,
                          "flex flex-col justify-end gap-1.5 lg:col-span-5"
                        )}
                      >
                        <label htmlFor="ex-search" className={LABEL_CLASS}>
                          Filter roles
                        </label>
                        <div className="relative">
                          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-mute)]" />
                          <input
                            id="ex-search"
                            type="search"
                            value={expSearch}
                            onChange={(e) => setExpSearch(e.target.value)}
                            placeholder="Search role or company…"
                            className={cn(INPUT_CLASS, "pl-10")}
                          />
                        </div>
                      </div>
                    </div>

                    {filteredExperiences.map((exp) => {
                      const idx = experiences.findIndex((e) => e.id === exp.id);
                      const isDirty = dirtyExperienceIds.has(exp.id);
                      const delKey = `exp-${exp.id}`;
                      const confirming = confirmDeleteKey === delKey;
                      return (
                        <div
                          key={exp.id}
                          className={cn(
                            CARD_CLASS,
                            "space-y-4",
                            isDirty && "border-[var(--accent)]/50"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-[var(--ink-mute)]">
                                Role #{idx + 1} {!exp.visible && "(Hidden)"}
                              </span>
                              {isDirty && (
                                <span className="rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-ink)]">
                                  Unsaved
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                aria-label="Move experience up"
                                disabled={idx <= 0 || Boolean(expSearch)}
                                onClick={() =>
                                  void moveItem(
                                    experiences,
                                    setExperiences,
                                    setSavedExperiences,
                                    "/api/admin/experiences",
                                    idx,
                                    -1
                                  )
                                }
                                className={ICON_BTN_CLASS}
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Move experience down"
                                disabled={
                                  idx >= experiences.length - 1 ||
                                  Boolean(expSearch)
                                }
                                onClick={() =>
                                  void moveItem(
                                    experiences,
                                    setExperiences,
                                    setSavedExperiences,
                                    "/api/admin/experiences",
                                    idx,
                                    1
                                  )
                                }
                                className={ICON_BTN_CLASS}
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Duplicate experience"
                                title="Duplicate role"
                                onClick={() => void addExperience(exp)}
                                className={ICON_BTN_CLASS}
                              >
                                <CopyPlus className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={
                                  exp.visible
                                    ? "Hide experience"
                                    : "Show experience"
                                }
                                onClick={() => {
                                  const updated = {
                                    ...exp,
                                    visible: !exp.visible,
                                  };
                                  setExperiences((prev) =>
                                    prev.map((e) =>
                                      e.id === exp.id ? updated : e
                                    )
                                  );
                                  void saveExperience(updated);
                                }}
                                className={ICON_BTN_CLASS}
                              >
                                {exp.visible ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                aria-label="Delete experience"
                                onClick={() =>
                                  requestDelete(delKey, () =>
                                    removeExperience(exp.id)
                                  )
                                }
                                className={cn(
                                  "inline-flex h-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors",
                                  confirming
                                    ? "border-red-500 bg-red-500 text-white"
                                    : "border-[var(--line)] bg-[var(--paper)] text-red-500 hover:border-red-400/60 hover:bg-red-500/10"
                                )}
                              >
                                {confirming ? (
                                  "Confirm?"
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                              <label
                                htmlFor={`ex-role-${exp.id}`}
                                className={LABEL_CLASS}
                              >
                                Role title
                              </label>
                              <input
                                id={`ex-role-${exp.id}`}
                                value={exp.role}
                                onChange={(e) =>
                                  setExperiences((prev) =>
                                    prev.map((item) =>
                                      item.id === exp.id
                                        ? { ...item, role: e.target.value }
                                        : item
                                    )
                                  )
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <label
                                htmlFor={`ex-comp-${exp.id}`}
                                className={LABEL_CLASS}
                              >
                                Project / Company
                              </label>
                              <input
                                id={`ex-comp-${exp.id}`}
                                value={exp.company}
                                onChange={(e) =>
                                  setExperiences((prev) =>
                                    prev.map((item) =>
                                      item.id === exp.id
                                        ? { ...item, company: e.target.value }
                                        : item
                                    )
                                  )
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <label
                                htmlFor={`ex-per-${exp.id}`}
                                className={LABEL_CLASS}
                              >
                                Date range
                              </label>
                              <input
                                id={`ex-per-${exp.id}`}
                                value={exp.period}
                                onChange={(e) =>
                                  setExperiences((prev) =>
                                    prev.map((item) =>
                                      item.id === exp.id
                                        ? { ...item, period: e.target.value }
                                        : item
                                    )
                                  )
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <label
                                htmlFor={`ex-url-${exp.id}`}
                                className={LABEL_CLASS}
                              >
                                Project link (optional)
                              </label>
                              <input
                                id={`ex-url-${exp.id}`}
                                value={exp.companyUrl}
                                onChange={(e) =>
                                  setExperiences((prev) =>
                                    prev.map((item) =>
                                      item.id === exp.id
                                        ? {
                                            ...item,
                                            companyUrl: e.target.value,
                                          }
                                        : item
                                    )
                                  )
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor={`ex-desc-${exp.id}`}
                              className={LABEL_CLASS}
                            >
                              Impact & responsibilities
                            </label>
                            <textarea
                              id={`ex-desc-${exp.id}`}
                              rows={3}
                              value={exp.description}
                              onChange={(e) =>
                                setExperiences((prev) =>
                                  prev.map((item) =>
                                    item.id === exp.id
                                      ? { ...item, description: e.target.value }
                                      : item
                                  )
                                )
                              }
                              className={TEXTAREA_CLASS}
                            />
                          </div>

                          <div className="flex justify-end">
                            <button
                              type="button"
                              disabled={busyId === `exp-${exp.id}`}
                              onClick={() => void saveExperience(exp)}
                              className={cn(
                                "inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white transition-colors",
                                isDirty
                                  ? "bg-[#1446F0] hover:bg-[#0D36C4]"
                                  : "bg-[#06102A] hover:bg-[#1446F0]"
                              )}
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>Save experience</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* KPI Metrics Strip */}
                  <div className="space-y-4 border-t border-[var(--line)] pt-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">
                          Metrics Strip
                        </h2>
                        <p className="text-xs text-[var(--ink-mute)]">
                          Displayed below About (e.g. active since, response time, daily hours).
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === "add-metric"}
                        onClick={() => void addMetric()}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add metric</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {metrics.map((metric) => {
                        const isDirty = dirtyMetricIds.has(metric.id);
                        const delKey = `met-${metric.id}`;
                        const confirming = confirmDeleteKey === delKey;
                        return (
                          <div
                            key={metric.id}
                            className={cn(
                              CARD_CLASS,
                              "space-y-3 p-4",
                              isDirty && "border-[var(--accent)]/50"
                            )}
                          >
                            <div className="flex flex-col gap-1">
                              <label
                                htmlFor={`m-val-${metric.id}`}
                                className={LABEL_CLASS}
                              >
                                Figure
                              </label>
                              <input
                                id={`m-val-${metric.id}`}
                                value={metric.value}
                                onChange={(e) =>
                                  setMetrics((prev) =>
                                    prev.map((m) =>
                                      m.id === metric.id
                                        ? { ...m, value: e.target.value }
                                        : m
                                    )
                                  )
                                }
                                className={cn(
                                  INPUT_CLASS,
                                  "tabular-nums font-bold text-[var(--accent-ink)]"
                                )}
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label
                                htmlFor={`m-lbl-${metric.id}`}
                                className={LABEL_CLASS}
                              >
                                Label
                              </label>
                              <input
                                id={`m-lbl-${metric.id}`}
                                value={metric.label}
                                onChange={(e) =>
                                  setMetrics((prev) =>
                                    prev.map((m) =>
                                      m.id === metric.id
                                        ? { ...m, label: e.target.value }
                                        : m
                                    )
                                  )
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  requestDelete(delKey, () =>
                                    removeMetric(metric.id)
                                  )
                                }
                                aria-label="Delete metric"
                                className={cn(
                                  "inline-flex h-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors",
                                  confirming
                                    ? "border-red-500 bg-red-500 text-white"
                                    : "border-[var(--line)] bg-[var(--paper)] text-red-500 hover:border-red-400/60 hover:bg-red-500/10"
                                )}
                              >
                                {confirming ? (
                                  "Confirm?"
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => void saveMetric(metric)}
                                className={cn(
                                  "inline-flex min-h-[34px] items-center gap-1 rounded-lg px-3 text-xs font-semibold text-white transition-colors",
                                  isDirty
                                    ? "bg-[#1446F0] hover:bg-[#0D36C4]"
                                    : "bg-[#06102A] hover:bg-[#1446F0]"
                                )}
                              >
                                <Save className="h-3 w-3" />
                                <span>Save</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: REVIEWS */}
              {activeTab === "reviews" && (
                <div className="max-w-4xl space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
                    <div>
                      <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--ink)]">
                        Reviews & Endorsements ({testimonials.length})
                      </h1>
                      <p className="mt-1 text-sm text-[var(--ink-mute)]">
                        Quotes rotate automatically on your live portfolio.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === "add-review"}
                      onClick={() => void addTestimonial()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1446F0] px-4 text-sm font-semibold text-white hover:bg-[#0D36C4]"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} />
                      <span>Add review</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div
                      className={cn(
                        CARD_CLASS,
                        "flex flex-col gap-3 sm:flex-row sm:items-end lg:col-span-7"
                      )}
                    >
                      <div className="flex flex-1 flex-col gap-1.5">
                        <label
                          htmlFor="rv-section-heading"
                          className={LABEL_CLASS}
                        >
                          Reviews section heading
                        </label>
                        <input
                          id="rv-section-heading"
                          value={settings.reviewsHeading}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              reviewsHeading: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <button
                        type="button"
                        disabled={savingSettings}
                        onClick={() => void saveSettings()}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1446F0] px-4 text-xs font-semibold text-white hover:bg-[#0D36C4]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save heading</span>
                      </button>
                    </div>

                    <div
                      className={cn(
                        CARD_CLASS,
                        "flex flex-col justify-end gap-1.5 lg:col-span-5"
                      )}
                    >
                      <label htmlFor="rv-search" className={LABEL_CLASS}>
                        Filter reviews
                      </label>
                      <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-mute)]" />
                        <input
                          id="rv-search"
                          type="search"
                          value={reviewSearch}
                          onChange={(e) => setReviewSearch(e.target.value)}
                          placeholder="Search author or quote…"
                          className={cn(INPUT_CLASS, "pl-10")}
                        />
                      </div>
                    </div>
                  </div>

                  {filteredReviews.map((review) => {
                    const idx = testimonials.findIndex(
                      (r) => r.id === review.id
                    );
                    const isDirty = dirtyReviewIds.has(review.id);
                    const delKey = `rev-${review.id}`;
                    const confirming = confirmDeleteKey === delKey;
                    return (
                      <div
                        key={review.id}
                        className={cn(
                          CARD_CLASS,
                          "space-y-4",
                          isDirty && "border-[var(--accent)]/50"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[var(--ink-mute)]">
                              Review #{idx + 1}{" "}
                              {!review.visible && "(Hidden)"}
                            </span>
                            {isDirty && (
                              <span className="rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-ink)]">
                                Unsaved
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label="Move review up"
                              disabled={idx <= 0 || Boolean(reviewSearch)}
                              onClick={() =>
                                void moveItem(
                                  testimonials,
                                  setTestimonials,
                                  setSavedTestimonials,
                                  "/api/admin/testimonials",
                                  idx,
                                  -1
                                )
                              }
                              className={ICON_BTN_CLASS}
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Move review down"
                              disabled={
                                idx >= testimonials.length - 1 ||
                                Boolean(reviewSearch)
                              }
                              onClick={() =>
                                void moveItem(
                                  testimonials,
                                  setTestimonials,
                                  setSavedTestimonials,
                                  "/api/admin/testimonials",
                                  idx,
                                  1
                                )
                              }
                              className={ICON_BTN_CLASS}
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Duplicate review"
                              title="Duplicate review"
                              onClick={() => void addTestimonial(review)}
                              className={ICON_BTN_CLASS}
                            >
                              <CopyPlus className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={
                                review.visible ? "Hide review" : "Show review"
                              }
                              onClick={() => {
                                const updated = {
                                  ...review,
                                  visible: !review.visible,
                                };
                                setTestimonials((prev) =>
                                  prev.map((t) =>
                                    t.id === review.id ? updated : t
                                  )
                                );
                                void saveTestimonial(updated);
                              }}
                              className={ICON_BTN_CLASS}
                            >
                              {review.visible ? (
                                <Eye className="h-3.5 w-3.5" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              aria-label="Delete review"
                              onClick={() =>
                                requestDelete(delKey, () =>
                                  removeTestimonial(review.id)
                                )
                              }
                              className={cn(
                                "inline-flex h-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors",
                                confirming
                                  ? "border-red-500 bg-red-500 text-white"
                                  : "border-[var(--line)] bg-[var(--paper)] text-red-500 hover:border-red-400/60 hover:bg-red-500/10"
                              )}
                            >
                              {confirming ? (
                                "Confirm?"
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor={`rv-n-${review.id}`}
                              className={LABEL_CLASS}
                            >
                              Reviewer name
                            </label>
                            <input
                              id={`rv-n-${review.id}`}
                              value={review.authorName}
                              onChange={(e) =>
                                setTestimonials((prev) =>
                                  prev.map((t) =>
                                    t.id === review.id
                                      ? { ...t, authorName: e.target.value }
                                      : t
                                  )
                                )
                              }
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor={`rv-r-${review.id}`}
                              className={LABEL_CLASS}
                            >
                              Role & project
                            </label>
                            <input
                              id={`rv-r-${review.id}`}
                              value={review.authorRole}
                              onChange={(e) =>
                                setTestimonials((prev) =>
                                  prev.map((t) =>
                                    t.id === review.id
                                      ? { ...t, authorRole: e.target.value }
                                      : t
                                  )
                                )
                              }
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor={`rv-u-${review.id}`}
                              className={LABEL_CLASS}
                            >
                              X / Profile URL
                            </label>
                            <input
                              id={`rv-u-${review.id}`}
                              value={review.authorUrl}
                              onChange={(e) =>
                                setTestimonials((prev) =>
                                  prev.map((t) =>
                                    t.id === review.id
                                      ? { ...t, authorUrl: e.target.value }
                                      : t
                                  )
                                )
                              }
                              className={INPUT_CLASS}
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor={`rv-q-${review.id}`}
                            className={LABEL_CLASS}
                          >
                            Quote
                          </label>
                          <textarea
                            id={`rv-q-${review.id}`}
                            rows={3}
                            value={review.quote}
                            onChange={(e) =>
                              setTestimonials((prev) =>
                                prev.map((t) =>
                                  t.id === review.id
                                    ? { ...t, quote: e.target.value }
                                    : t
                                )
                              )
                            }
                            className={TEXTAREA_CLASS}
                          />
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={busyId === `rev-${review.id}`}
                            onClick={() => void saveTestimonial(review)}
                            className={cn(
                              "inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white transition-colors",
                              isDirty
                                ? "bg-[#1446F0] hover:bg-[#0D36C4]"
                                : "bg-[#06102A] hover:bg-[#1446F0]"
                            )}
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>Save review</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 6: CONTACT, THEME & SECURITY */}
              {activeTab === "appearance" && (
                <div className="max-w-4xl space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
                    <div>
                      <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--ink)]">
                        Contact, Theme & Security
                      </h1>
                      <p className="mt-1 text-sm text-[var(--ink-mute)]">
                        Configure social links, brand colors, section visibility, JSON backups, and CMS password.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savingSettings}
                      onClick={() => void saveSettings()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1446F0] px-5 text-sm font-semibold text-white hover:bg-[#0D36C4]"
                    >
                      <Save className="h-4 w-4" strokeWidth={1.75} />
                      <span>
                        {savingSettings ? "Saving…" : "Publish settings"}
                      </span>
                    </button>
                  </div>

                  <div className={cn(CARD_CLASS, "space-y-4")}>
                    <h2 className="text-sm font-bold text-[var(--ink)]">
                      Contact & Social Links
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="c-heading" className={LABEL_CLASS}>
                          Contact section heading
                        </label>
                        <input
                          id="c-heading"
                          value={settings.contactHeading}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              contactHeading: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="c-email" className={LABEL_CLASS}>
                          Email address
                        </label>
                        <input
                          id="c-email"
                          type="email"
                          value={settings.contactEmail}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              contactEmail: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="c-prompt" className={LABEL_CLASS}>
                        Contact intro prompt
                      </label>
                      <input
                        id="c-prompt"
                        value={settings.contactPrompt}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            contactPrompt: e.target.value,
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="c-x" className={LABEL_CLASS}>
                          X (Twitter) URL
                        </label>
                        <input
                          id="c-x"
                          value={settings.xUrl}
                          onChange={(e) =>
                            setSettings({ ...settings, xUrl: e.target.value })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="c-tg" className={LABEL_CLASS}>
                          Telegram URL
                        </label>
                        <input
                          id="c-tg"
                          value={settings.telegramUrl}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              telegramUrl: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="c-dc" className={LABEL_CLASS}>
                          Discord URL
                        </label>
                        <input
                          id="c-dc"
                          value={settings.discordUrl}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              discordUrl: e.target.value,
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>

                  <div className={cn(CARD_CLASS, "space-y-4")}>
                    <h2 className="text-sm font-bold text-[var(--ink)]">
                      Brand Palette, Theme & Keyword Ticker
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="t-light" className={LABEL_CLASS}>
                          Primary royal blue accent
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            id="t-light"
                            type="color"
                            value={settings.accentLight}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                accentLight: e.target.value,
                              })
                            }
                            className="h-11 w-12 cursor-pointer rounded-xl border border-[var(--line)] bg-[var(--card)] p-1"
                          />
                          <input
                            value={settings.accentLight}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                accentLight: e.target.value,
                              })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="t-dark" className={LABEL_CLASS}>
                          Deep midnight navy
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            id="t-dark"
                            type="color"
                            value={settings.accentDark}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                accentDark: e.target.value,
                              })
                            }
                            className="h-11 w-12 cursor-pointer rounded-xl border border-[var(--line)] bg-[var(--card)] p-1"
                          />
                          <input
                            value={settings.accentDark}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                accentDark: e.target.value,
                              })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <span className={LABEL_CLASS}>Preferred default theme</span>
                        <div className="grid h-11 grid-cols-2 gap-1 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-1">
                          {(["light", "dark"] as const).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() =>
                                setSettings({ ...settings, defaultTheme: m })
                              }
                              className={cn(
                                "rounded-lg text-xs font-semibold capitalize transition-colors",
                                settings.defaultTheme === m
                                  ? "bg-[#1446F0] text-white"
                                  : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                              )}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="t-marquee" className={LABEL_CLASS}>
                        Ticker keywords (comma-separated)
                      </label>
                      <input
                        id="t-marquee"
                        value={marqueeInput}
                        onChange={(e) => setMarqueeInput(e.target.value)}
                        placeholder="MODERATION, ENGAGEMENT, SECURITY, GROWTH"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className={cn(CARD_CLASS, "space-y-4")}>
                    <h2 className="text-sm font-bold text-[var(--ink)]">
                      Section Visibility
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        {
                          key: "showProjects",
                          label: "Show Communities / Projects",
                        },
                        { key: "showExperience", label: "Show Experience" },
                        { key: "showMetrics", label: "Show Metrics Strip" },
                        { key: "showMarquee", label: "Show Keyword Marquee" },
                        { key: "showReviews", label: "Show Client Reviews" },
                        {
                          key: "showContactForm",
                          label: "Show Hire Brief Form",
                        },
                      ].map((toggle) => {
                        const checked = Boolean(
                          settings[toggle.key as keyof SiteSettings]
                        );
                        return (
                          <label
                            key={toggle.key}
                            className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--paper)] px-4 text-sm font-medium text-[var(--ink)]"
                          >
                            <span>{toggle.label}</span>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setSettings({
                                  ...settings,
                                  [toggle.key]: e.target.checked,
                                })
                              }
                              className="h-4 w-4 accent-[#1446F0]"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Backup Export & Restore */}
                  <div className={cn(CARD_CLASS, "space-y-4")}>
                    <h2 className="text-sm font-bold text-[var(--ink)]">
                      JSON Backup & Restore
                    </h2>
                    <p className="text-xs leading-relaxed text-[var(--ink-mute)]">
                      Download a complete snapshot of your Neon portfolio database or restore from a previously exported JSON backup file.
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      <a
                        href="/api/admin/export"
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] px-4 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download JSON backup</span>
                      </a>
                      <button
                        type="button"
                        disabled={importingBackup}
                        onClick={() => importInputRef.current?.click()}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#1446F0] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0D36C4] disabled:opacity-60"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {importingBackup
                            ? "Importing backup…"
                            : "Import & restore JSON"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <form
                    onSubmit={handlePasswordUpdate}
                    className={cn(CARD_CLASS, "space-y-4")}
                  >
                    <h2 className="text-sm font-bold text-[var(--ink)]">
                      CMS Password & Starter Reset
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="pw-curr" className={LABEL_CLASS}>
                          Current password
                        </label>
                        <input
                          id="pw-curr"
                          type="password"
                          required
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="pw-new" className={LABEL_CLASS}>
                          New password (min 8 chars)
                        </label>
                        <input
                          id="pw-new"
                          type="password"
                          required
                          minLength={8}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          requestDelete("reset-defaults", handleResetDefaults)
                        }
                        className={cn(
                          "inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors",
                          confirmDeleteKey === "reset-defaults"
                            ? "border-red-500 bg-red-500 text-white"
                            : "border-red-400/35 bg-red-500/10 text-red-500 hover:bg-red-500/20"
                        )}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>
                          {confirmDeleteKey === "reset-defaults"
                            ? "Click again to confirm reset"
                            : "Reset starter content"}
                        </span>
                      </button>
                      <button
                        type="submit"
                        disabled={changingPassword}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#06102A] px-4 text-xs font-semibold text-white hover:bg-[#1446F0]"
                      >
                        <span>
                          {changingPassword ? "Updating…" : "Update password"}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 7: HIRE INBOX */}
              {activeTab === "inbox" && (
                <div className="max-w-4xl space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
                    <div>
                      <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[var(--ink)]">
                        Hire Inbox ({inquiries.length})
                      </h1>
                      <p className="mt-1 text-sm text-[var(--ink-mute)]">
                        Briefs submitted from your live portfolio appear here immediately.
                      </p>
                    </div>

                    {/* Status Filter Pills */}
                    <div className="flex flex-wrap gap-1.5">
                      {(["all", "new", "read", "archived"] as const).map(
                        (status) => {
                          const count =
                            status === "all"
                              ? inquiries.length
                              : inquiries.filter((i) => i.status === status)
                                  .length;
                          const active = inboxFilter === status;
                          return (
                            <button
                              key={status}
                              type="button"
                              onClick={() => setInboxFilter(status)}
                              className={cn(
                                "rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors",
                                active
                                  ? "bg-[#1446F0] text-white"
                                  : "border border-[var(--line)] bg-[var(--card)] text-[var(--ink-soft)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                              )}
                            >
                              {status} ({count})
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* Inbox Search */}
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-mute)]" />
                    <input
                      type="search"
                      value={inboxSearch}
                      onChange={(e) => setInboxSearch(e.target.value)}
                      placeholder="Search sender, handle, project, or message…"
                      className={cn(INPUT_CLASS, "bg-[var(--card)] pl-10")}
                    />
                  </div>

                  {filteredInquiries.length === 0 ? (
                    <div className={cn(CARD_CLASS, "p-10 text-center")}>
                      <p className="text-sm font-semibold text-[var(--ink)]">
                        No briefs in this view
                      </p>
                      <p className="mt-1 text-xs text-[var(--ink-mute)]">
                        When Web3 teams fill out the brief form on your live site, they will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredInquiries.map((inq) => {
                        const reply = getReplyHref(inq.contact);
                        const delKey = `inq-${inq.id}`;
                        const confirming = confirmDeleteKey === delKey;
                        return (
                          <article
                            key={inq.id}
                            className={cn(
                              CARD_CLASS,
                              inq.status === "new" &&
                                "border-[var(--accent)]/45 ring-1 ring-[var(--accent)]/15"
                            )}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2.5">
                                  <h2 className="text-base font-bold text-[var(--ink)]">
                                    {inq.name}
                                  </h2>
                                  {inq.status === "new" && (
                                    <span className="rounded-full bg-[#1446F0] px-2.5 py-0.5 text-[11px] font-bold text-white">
                                      New
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 text-sm font-medium text-[var(--ink-soft)]">
                                  {inq.contact}
                                  {inq.projectName
                                    ? ` · ${inq.projectName}`
                                    : ""}
                                </p>
                              </div>
                              <span className="tabular-nums text-xs font-medium text-[var(--ink-mute)]">
                                {new Date(inq.createdAt).toLocaleDateString(
                                  "en-US",
                                  {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  }
                                )}
                              </span>
                            </div>

                            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[var(--ink-soft)]">
                              {inq.message}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-3">
                              {reply && (
                                <a
                                  href={reply.href}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#1446F0] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#0D36C4]"
                                >
                                  <Send className="h-3.5 w-3.5" />
                                  <span>{reply.label}</span>
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  void copyText(inq.contact, "Contact")
                                }
                                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                              >
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy contact</span>
                              </button>
                              {inq.status !== "read" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void setInquiryState(inq.id, "read")
                                  }
                                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 text-xs font-semibold text-[var(--ink-soft)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Mark read</span>
                                </button>
                              )}
                              {inq.status !== "archived" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void setInquiryState(inq.id, "archived")
                                  }
                                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 text-xs font-semibold text-[var(--ink-mute)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                                >
                                  <span>Archive</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  requestDelete(delKey, () =>
                                    removeInquiry(inq.id)
                                  )
                                }
                                className={cn(
                                  "ml-auto inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors",
                                  confirming
                                    ? "border-red-500 bg-red-500 text-white"
                                    : "border-red-400/35 text-red-500 hover:bg-red-500/10"
                                )}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>{confirming ? "Confirm?" : "Delete"}</span>
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Slide-over Live Site Interactive Preview Drawer */}
      <AnimatePresence>
        {previewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex justify-end bg-[#04091A]/65 backdrop-blur-xs"
            onClick={() => setPreviewOpen(false)}
          >
            <motion.div
              initial={reduce ? false : { x: "100%" }}
              animate={{ x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "100%" }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-dvh w-full max-w-[960px] flex-col border-l border-[var(--line)] bg-[var(--card)] shadow-2xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[var(--ink)]">
                    Live Site Preview
                  </span>
                  <span className="rounded-full bg-[var(--accent)]/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-ink)]">
                    LIVE
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="inline-flex rounded-lg border border-[var(--line)] bg-[var(--paper)] p-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewMode("desktop")}
                      aria-label="Desktop preview"
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
                        previewMode === "desktop"
                          ? "bg-[#1446F0] text-white"
                          : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                      )}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Desktop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode("mobile")}
                      aria-label="Mobile preview"
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
                        previewMode === "mobile"
                          ? "bg-[#1446F0] text-white"
                          : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                      )}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Mobile</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={bumpPreview}
                    aria-label="Refresh preview"
                    className={ICON_BTN_CLASS}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(false)}
                    aria-label="Close preview"
                    className={ICON_BTN_CLASS}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-1 items-center justify-center overflow-auto bg-[var(--paper)] p-4">
                <iframe
                  key={previewNonce}
                  title="Live iamÅyo portfolio preview"
                  src={`/?preview=${previewNonce}`}
                  className={cn(
                    "h-full rounded-2xl border border-[var(--line)] bg-white shadow-xl transition-all duration-300",
                    previewMode === "mobile"
                      ? "w-[390px] max-w-full"
                      : "w-full"
                  )}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Global Unsaved Changes Bar (Cmd/Ctrl + S supported) */}
      <AnimatePresence>
        {totalDirtyCount > 0 && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: 24, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#06102A] px-5 py-3.5 text-white shadow-[0_24px_60px_-16px_rgba(6,16,42,0.82)] ring-1 ring-white/15"
          >
            <div className="flex items-center gap-2.5 text-sm font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-[#6BA1FF]" />
              <span>
                {totalDirtyCount} unpublished{" "}
                {totalDirtyCount === 1 ? "change" : "changes"}
              </span>
              <span className="hidden rounded-md border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-white/65 sm:inline">
                ⌘S / Ctrl+S
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={discardAllDirty}
                className="inline-flex min-h-9 items-center rounded-xl border border-white/18 px-3.5 text-xs font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                Discard
              </button>
              <button
                type="button"
                disabled={savingAll || savingSettings}
                onClick={() => void saveAllDirty()}
                className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-xl bg-[#1446F0] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2558FF] disabled:opacity-60"
              >
                <Save className="size-3.5" />
                <span>
                  {savingAll || savingSettings
                    ? "Publishing…"
                    : "Save all live"}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AdminDashboard(props: Props) {
  return (
    <ThemeProvider>
      <AdminStudioWorkspace {...props} />
    </ThemeProvider>
  );
}
