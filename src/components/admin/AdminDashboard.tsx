"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  Inbox,
  LogOut,
  MessageSquareQuote,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { SignatureLogo } from "@/components/SignatureLogo";
import { MediaUploader, type MediaPreset } from "@/components/admin/MediaUploader";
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
  "min-h-[44px] w-full rounded-xl border border-[#D5E0F5] bg-[#F8FAFF] px-3.5 text-sm text-[#06102A] placeholder:text-[#8A98B5] transition-colors focus:border-[#1446F0] focus:bg-white focus:outline-none";

const TEXTAREA_CLASS =
  "w-full rounded-xl border border-[#D5E0F5] bg-[#F8FAFF] p-3.5 text-sm leading-relaxed text-[#06102A] placeholder:text-[#8A98B5] transition-colors focus:border-[#1446F0] focus:bg-white focus:outline-none";

const LABEL_CLASS = "text-xs font-semibold text-[#06102A]";
const CARD_CLASS =
  "rounded-2xl border border-[#DCE5F7] bg-white p-5 shadow-[0_10px_30px_-24px_rgba(6,16,42,0.18)] sm:p-6";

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

export function AdminDashboard({
  initialData,
  initialInquiries,
  username,
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("profile");

  const [savedSnapshot, setSavedSnapshot] = useState(
    JSON.stringify(initialData.settings)
  );
  const [settings, setSettings] = useState<SiteSettings>(initialData.settings);
  const [marqueeInput, setMarqueeInput] = useState(
    initialData.settings.marqueeWords.join(", ")
  );
  const [skills, setSkills] = useState<SkillItem[]>(initialData.skills);
  const [projects, setProjects] = useState<ProjectItem[]>(initialData.projects);
  const [experiences, setExperiences] = useState<ExperienceItem[]>(
    initialData.experiences
  );
  const [metrics, setMetrics] = useState<MetricItem[]>(initialData.metrics);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(
    initialData.testimonials
  );
  const [inquiries, setInquiries] = useState<InquiryItem[]>(initialInquiries);
  const [inboxFilter, setInboxFilter] = useState<"all" | "new" | "read" | "archived">("all");

  const [savingSettings, setSavingSettings] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const unreadCount = inquiries.filter((i) => i.status === "new").length;
  const settingsDirty = useMemo(() => {
    const parsedWords = marqueeInput
      .split(",")
      .map((w) => w.trim().toUpperCase())
      .filter(Boolean);
    const normalized = {
      ...settings,
      marqueeWords:
        parsedWords.length >= 2
          ? parsedWords
          : settings.marqueeWords,
    };
    return JSON.stringify(normalized) !== savedSnapshot;
  }, [settings, marqueeInput, savedSnapshot]);

  const filteredInquiries = useMemo(() => {
    if (inboxFilter === "all") return inquiries;
    return inquiries.filter((inq) => inq.status === inboxFilter);
  }, [inquiries, inboxFilter]);

  const tabs: {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    badge?: number;
  }[] = [
    { id: "profile", label: "Profile & Hero", icon: User },
    { id: "about", label: "About & Skills", icon: Sparkles },
    { id: "projects", label: "Communities", icon: FolderKanban },
    { id: "experience", label: "Experience & Metrics", icon: Briefcase },
    { id: "reviews", label: "Reviews", icon: MessageSquareQuote },
    { id: "appearance", label: "Contact, Theme & Security", icon: Palette },
    { id: "inbox", label: "Hire Inbox", icon: Inbox, badge: unreadCount },
  ];

  async function saveSettings(nextSettings: SiteSettings = settings) {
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
      setMarqueeInput(data.marqueeWords.join(", "));
      setSavedSnapshot(JSON.stringify(data));
      toast.success("Site settings published live");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save settings"
      );
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    toast.success("Signed out");
    router.refresh();
  }

  // ==================== GENERIC CRUD HELPERS ====================

  async function addSkill() {
    setBusyId("add-skill");
    try {
      const res = await fetch("/api/admin/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "New Capability",
          description:
            "Describe how you help Web3 teams grow and stay safe.",
          percentage: 90,
          sortOrder: skills.length,
          visible: true,
        }),
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.error || "Failed to add skill");
      setSkills((prev) => [...prev, created]);
      toast.success("Skill added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add skill");
    } finally {
      setBusyId(null);
    }
  }

  async function saveSkill(item: SkillItem) {
    setBusyId(`skill-${item.id}`);
    try {
      const res = await fetch("/api/admin/skills", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error || "Failed to save skill");
      setSkills((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      toast.success("Skill saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save skill");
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
      toast.success("Skill deleted");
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
    endpoint: string,
    index: number,
    direction: -1 | 1
  ) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const next = [...list];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setList(next);
    const res = await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((i) => i.id) }),
    });
    if (res.ok) {
      toast.success("Order updated");
    } else {
      toast.error("Failed to reorder");
    }
  }

  async function addProject() {
    setBusyId("add-project");
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "New Web3 Community",
          role: "Community Moderator",
          category: "Solana",
          url: "https://x.com/ayoonchain_",
          imageUrl: "/images/project-solana-defi.jpg",
          accentColor: "#1446F0",
          sortOrder: projects.length,
          visible: true,
        }),
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.error || "Failed to add community");
      setProjects((prev) => [...prev, created]);
      toast.success("Community added");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to add community"
      );
    } finally {
      setBusyId(null);
    }
  }

  async function saveProject(item: ProjectItem) {
    setBusyId(`proj-${item.id}`);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error || "Failed to save community");
      setProjects((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      toast.success("Community saved");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save community"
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
      toast.success("Community deleted");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete community"
      );
    } finally {
      setBusyId(null);
    }
  }

  async function addExperience() {
    setBusyId("add-exp");
    try {
      const res = await fetch("/api/admin/experiences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "Community Moderator",
          company: "Web3 Protocol",
          companyUrl: "",
          period: "2025 - Present",
          description:
            "Managed daily community operations, security bots, and holder onboarding across Discord and Telegram.",
          sortOrder: experiences.length,
          visible: true,
        }),
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.error || "Failed to add experience");
      setExperiences((prev) => [...prev, created]);
      toast.success("Experience role added");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to add experience"
      );
    } finally {
      setBusyId(null);
    }
  }

  async function saveExperience(item: ExperienceItem) {
    setBusyId(`exp-${item.id}`);
    try {
      const res = await fetch("/api/admin/experiences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      const updated = await res.json();
      if (!res.ok)
        throw new Error(updated.error || "Failed to save experience");
      setExperiences((prev) =>
        prev.map((e) => (e.id === updated.id ? updated : e))
      );
      toast.success("Experience saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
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
      const created = await res.json();
      if (!res.ok) throw new Error(created.error || "Failed to add metric");
      setMetrics((prev) => [...prev, created]);
      toast.success("Metric added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add metric");
    } finally {
      setBusyId(null);
    }
  }

  async function saveMetric(item: MetricItem) {
    setBusyId(`met-${item.id}`);
    try {
      const res = await fetch("/api/admin/metrics", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error || "Failed to save metric");
      setMetrics((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m))
      );
      toast.success("Metric saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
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
      toast.success("Metric deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setBusyId(null);
    }
  }

  async function addTestimonial() {
    setBusyId("add-review");
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: "Teammate Name",
          authorRole: "Founder, Project",
          authorUrl: "",
          quote:
            "Ayo kept our community engaged, safe from scams, and well-informed through every major launch.",
          sortOrder: testimonials.length,
          visible: true,
        }),
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.error || "Failed to add review");
      setTestimonials((prev) => [...prev, created]);
      toast.success("Review added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add review");
    } finally {
      setBusyId(null);
    }
  }

  async function saveTestimonial(item: TestimonialItem) {
    setBusyId(`rev-${item.id}`);
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error || "Failed to save review");
      setTestimonials((prev) =>
        prev.map((t) => (t.id === updated.id ? updated : t))
      );
      toast.success("Review saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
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

  async function handleResetDefaults() {
    if (
      !window.confirm(
        "Reset all portfolio sections back to starter defaults?"
      )
    ) {
      return;
    }
    const res = await fetch("/api/admin/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset" }),
    });
    if (res.ok) {
      const fresh: PortfolioData = await res.json();
      setSettings(fresh.settings);
      setSavedSnapshot(JSON.stringify(fresh.settings));
      setMarqueeInput(fresh.settings.marqueeWords.join(", "));
      setSkills(fresh.skills);
      setProjects(fresh.projects);
      setExperiences(fresh.experiences);
      setMetrics(fresh.metrics);
      setTestimonials(fresh.testimonials);
      toast.success("Restored starter content");
    } else {
      toast.error("Reset failed");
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
    <div className="min-h-dvh bg-[#F4F7FF] text-[#06102A]">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Sidebar Navigation */}
        <aside className="border-b border-[#DCE5F7] bg-white p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[276px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-b-0 lg:p-5">
          <div>
            <div className="flex items-center justify-between gap-2 px-1 py-1">
              <div className="flex flex-col">
                <SignatureLogo label={settings.signatureText} />
                <p className="mt-1 text-[11px] font-medium text-[#5B6B8C]">
                  CMS Studio · {username}
                </p>
              </div>
              <Link
                href="/"
                target="_blank"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#D5E0F5] bg-[#F8FAFF] px-3 text-xs font-semibold text-[#06102A] transition-colors hover:border-[#1446F0] hover:text-[#1446F0]"
              >
                <span>Live</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>

            <nav
              aria-label="CMS sections"
              className="mt-5 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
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
                        : "text-[#435274] hover:bg-[#EEF3FF] hover:text-[#06102A]"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      <span>{tab.label}</span>
                    </span>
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
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[#E6ECF8] pt-4 lg:mt-0 lg:flex-col lg:items-stretch">
            <a
              href="/api/admin/export"
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[#D5E0F5] bg-[#F8FAFF] px-3 text-xs font-semibold text-[#435274] transition-colors hover:border-[#1446F0] hover:text-[#1446F0]"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Export JSON backup</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[#D5E0F5] bg-white px-3 text-xs font-semibold text-[#435274] transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-5 pb-28 sm:p-8 sm:pb-28 lg:p-10 lg:pb-28">
          {/* Quick Portfolio Overview Bar */}
          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Communities",
                val: `${projects.filter((p) => p.visible).length}/${projects.length}`,
                tab: "projects" as TabId,
              },
              {
                label: "Experience roles",
                val: `${experiences.filter((e) => e.visible).length}`,
                tab: "experience" as TabId,
              },
              {
                label: "Client reviews",
                val: `${testimonials.filter((t) => t.visible).length}`,
                tab: "reviews" as TabId,
              },
              {
                label: "New hire briefs",
                val: `${unreadCount}`,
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
                    ? "border-[#1446F0]/30 bg-[#EEF3FF] hover:border-[#1446F0]"
                    : "border-[#DCE5F7] bg-white hover:border-[#9EB7F5]"
                )}
              >
                <p className="text-xs font-medium text-[#5B6B8C]">
                  {stat.label}
                </p>
                <p
                  className={cn(
                    "font-display num mt-1 text-2xl font-extrabold",
                    stat.highlight ? "text-[#1446F0]" : "text-[#06102A]"
                  )}
                >
                  {stat.val}
                </p>
              </button>
            ))}
          </div>

          {/* TAB 1: PROFILE & HERO */}
          {activeTab === "profile" && (
            <div className="max-w-4xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5F7] pb-5">
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#06102A]">
                    Profile & Hero
                  </h1>
                  <p className="mt-1 text-sm text-[#5B6B8C]">
                    Update Ayo&apos;s identity, hero statement, CTA button, and 3D hero reveal video or portrait.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => saveSettings()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1446F0] px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(20,70,240,0.6)] transition-colors hover:bg-[#0D36C4] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" strokeWidth={1.75} />
                  <span>{savingSettings ? "Publishing…" : "Publish changes"}</span>
                </button>
              </div>

              {/* Live Mini Hero Preview */}
              <div className="overflow-hidden rounded-2xl bg-[#1446F0] p-6 text-white shadow-[0_20px_50px_-24px_rgba(20,70,240,0.6)]">
                <p className="text-center text-xs font-medium text-white/80">
                  {settings.roleTitle}
                  {settings.sinceYear ? ` · Since ${settings.sinceYear}` : ""}
                </p>
                <div className="relative mx-auto mt-3 flex items-center justify-center py-4">
                  <span className="font-display text-6xl font-black tracking-[-0.05em] text-white/95 sm:text-7xl">
                    {settings.displayName.replace(/^iam/i, "").toUpperCase() || "AYO"}
                  </span>
                  <div className="absolute aspect-[0.76] w-20 overflow-hidden rounded-full bg-[#06102A] shadow-xl ring-4 ring-[#1446F0]">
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
              </div>

              {/* Hero Portrait / Video Media Uploader */}
              <div className={CARD_CLASS}>
                <MediaUploader
                  label="Hero Centerpiece Portrait / Reveal Video"
                  description="Upload a new photo, animated GIF, or short MP4/WebM video (head-down -> raise reveal is pre-loaded)."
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
                <h2 className="text-sm font-bold text-[#06102A]">Identity & Metadata</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="s-displayName" className={LABEL_CLASS}>
                      Display name (Wordmark source)
                    </label>
                    <input
                      id="s-displayName"
                      value={settings.displayName}
                      onChange={(e) =>
                        setSettings({ ...settings, displayName: e.target.value })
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
                        setSettings({ ...settings, signatureText: e.target.value })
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
                        setSettings({ ...settings, roleTitle: e.target.value })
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
                        setSettings({ ...settings, location: e.target.value })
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
                        setSettings({ ...settings, sinceYear: e.target.value })
                      }
                      placeholder="2022"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              {/* Hero Copy & CTA */}
              <div className={cn(CARD_CLASS, "space-y-5")}>
                <h2 className="text-sm font-bold text-[#06102A]">
                  Opening Statement & Call to Action
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="s-hero1" className={LABEL_CLASS}>
                      Display statement line 1
                    </label>
                    <input
                      id="s-hero1"
                      value={settings.heroLine1}
                      onChange={(e) =>
                        setSettings({ ...settings, heroLine1: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="s-hero2" className={LABEL_CLASS}>
                      Display statement line 2 (blue accent)
                    </label>
                    <input
                      id="s-hero2"
                      value={settings.heroLine2}
                      onChange={(e) =>
                        setSettings({ ...settings, heroLine2: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="s-intro" className={LABEL_CLASS}>
                    Hero introduction paragraph
                  </label>
                  <textarea
                    id="s-intro"
                    rows={3}
                    value={settings.heroIntro}
                    onChange={(e) =>
                      setSettings({ ...settings, heroIntro: e.target.value })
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
                      Availability note (shown in Contact)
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
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5F7] pb-5">
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#06102A]">
                    About & Expertise
                  </h1>
                  <p className="mt-1 text-sm text-[#5B6B8C]">
                    Edit your scroll-highlight quote, bio, and capability scores.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => saveSettings()}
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
                      setSettings({ ...settings, aboutHeading: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="a-quote" className={LABEL_CLASS}>
                    Scroll-highlight pull quote
                  </label>
                  <textarea
                    id="a-quote"
                    rows={3}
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
                  <label htmlFor="a-bio" className={LABEL_CLASS}>
                    Bio copy
                  </label>
                  <textarea
                    id="a-bio"
                    rows={5}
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
                  <h2 className="font-display text-lg font-extrabold text-[#06102A]">
                    Expertise Capabilities ({skills.length})
                  </h2>
                  <button
                    type="button"
                    disabled={busyId === "add-skill"}
                    onClick={addSkill}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1446F0] px-4 text-xs font-semibold text-white hover:bg-[#0D36C4]"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} />
                    <span>Add capability</span>
                  </button>
                </div>

                {skills.map((skill, idx) => (
                  <div key={skill.id} className={cn(CARD_CLASS, "space-y-4")}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#5B6B8C]">
                        Capability #{idx + 1} {!skill.visible && "(Hidden)"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Move skill up"
                          disabled={idx === 0}
                          onClick={() =>
                            moveItem(skills, setSkills, "/api/admin/skills", idx, -1)
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move skill down"
                          disabled={idx === skills.length - 1}
                          onClick={() =>
                            moveItem(skills, setSkills, "/api/admin/skills", idx, 1)
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={skill.visible ? "Hide skill" : "Show skill"}
                          onClick={() => {
                            const updated = { ...skill, visible: !skill.visible };
                            setSkills((prev) =>
                              prev.map((s) => (s.id === skill.id ? updated : s))
                            );
                            void saveSkill(updated);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0]"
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
                          onClick={() => removeSkill(skill.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-red-500 hover:border-red-300 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_200px]">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`sk-t-${skill.id}`} className={LABEL_CLASS}>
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
                        <label htmlFor={`sk-p-${skill.id}`} className={LABEL_CLASS}>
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
                                    ? { ...s, percentage: Number(e.target.value) }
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
                                          Math.max(1, Number(e.target.value) || 1)
                                        ),
                                      }
                                    : s
                                )
                              )
                            }
                            className={cn(INPUT_CLASS, "w-20 tabular-nums text-center")}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`sk-d-${skill.id}`} className={LABEL_CLASS}>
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
                        onClick={() => saveSkill(skill)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#06102A] px-4 text-xs font-semibold text-white hover:bg-[#1446F0]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save capability</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: COMMUNITIES / PROJECTS */}
          {activeTab === "projects" && (
            <div className="max-w-5xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5F7] pb-5">
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#06102A]">
                    Communities & Projects
                  </h1>
                  <p className="mt-1 text-sm text-[#5B6B8C]">
                    Drag and drop cover images or GIFs, reorder communities, and update direct links.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === "add-project"}
                  onClick={addProject}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1446F0] px-4 text-sm font-semibold text-white hover:bg-[#0D36C4]"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  <span>Add community</span>
                </button>
              </div>

              {/* Section Heading Control */}
              <div className={cn(CARD_CLASS, "flex flex-col gap-3 sm:flex-row sm:items-end")}>
                <div className="flex-1 flex flex-col gap-1.5">
                  <label htmlFor="p-section-heading" className={LABEL_CLASS}>
                    Work section heading
                  </label>
                  <input
                    id="p-section-heading"
                    value={settings.projectsHeading}
                    onChange={(e) =>
                      setSettings({ ...settings, projectsHeading: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => saveSettings()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#06102A] px-4 text-xs font-semibold text-white hover:bg-[#1446F0]"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save heading</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {projects.map((proj, idx) => (
                  <div key={proj.id} className={cn(CARD_CLASS, "flex flex-col gap-5")}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#5B6B8C]">
                        Community #{idx + 1} {!proj.visible && "(Hidden)"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Move project up"
                          disabled={idx === 0}
                          onClick={() =>
                            moveItem(projects, setProjects, "/api/admin/projects", idx, -1)
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move project down"
                          disabled={idx === projects.length - 1}
                          onClick={() =>
                            moveItem(projects, setProjects, "/api/admin/projects", idx, 1)
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={proj.visible ? "Hide project" : "Show project"}
                          onClick={() => {
                            const updated = { ...proj, visible: !proj.visible };
                            setProjects((prev) =>
                              prev.map((p) => (p.id === proj.id ? updated : p))
                            );
                            void saveProject(updated);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0]"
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
                          onClick={() => removeProject(proj.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-red-500 hover:border-red-300 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
                        <label htmlFor={`p-name-${proj.id}`} className={LABEL_CLASS}>
                          Community / Project name
                        </label>
                        <input
                          id={`p-name-${proj.id}`}
                          value={proj.name}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((p) =>
                                p.id === proj.id ? { ...p, name: e.target.value } : p
                              )
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label htmlFor={`p-role-${proj.id}`} className={LABEL_CLASS}>
                            Your role
                          </label>
                          <input
                            id={`p-role-${proj.id}`}
                            value={proj.role}
                            onChange={(e) =>
                              setProjects((prev) =>
                                prev.map((p) =>
                                  p.id === proj.id ? { ...p, role: e.target.value } : p
                                )
                              )
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label htmlFor={`p-cat-${proj.id}`} className={LABEL_CLASS}>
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
                        <label htmlFor={`p-url-${proj.id}`} className={LABEL_CLASS}>
                          Project link (X or website)
                        </label>
                        <input
                          id={`p-url-${proj.id}`}
                          value={proj.url}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((p) =>
                                p.id === proj.id ? { ...p, url: e.target.value } : p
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
                        onClick={() => saveProject(proj)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#06102A] px-4 text-xs font-semibold text-white hover:bg-[#1446F0]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save community</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: EXPERIENCE & METRICS */}
          {activeTab === "experience" && (
            <div className="max-w-4xl space-y-10">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5F7] pb-5">
                  <div>
                    <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#06102A]">
                      Work Experience
                    </h1>
                    <p className="mt-1 text-sm text-[#5B6B8C]">
                      Add moderation roles, update dates, reorder entries, or toggle visibility.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === "add-exp"}
                    onClick={addExperience}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1446F0] px-4 text-sm font-semibold text-white hover:bg-[#0D36C4]"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} />
                    <span>Add experience</span>
                  </button>
                </div>

                <div className={cn(CARD_CLASS, "flex flex-col gap-3 sm:flex-row sm:items-end")}>
                  <div className="flex-1 flex flex-col gap-1.5">
                    <label htmlFor="ex-section-heading" className={LABEL_CLASS}>
                      Experience section heading
                    </label>
                    <input
                      id="ex-section-heading"
                      value={settings.experienceHeading}
                      onChange={(e) =>
                        setSettings({ ...settings, experienceHeading: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={savingSettings}
                    onClick={() => saveSettings()}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#06102A] px-4 text-xs font-semibold text-white hover:bg-[#1446F0]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save heading</span>
                  </button>
                </div>

                {experiences.map((exp, idx) => (
                  <div key={exp.id} className={cn(CARD_CLASS, "space-y-4")}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#5B6B8C]">
                        Role #{idx + 1} {!exp.visible && "(Hidden)"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Move experience up"
                          disabled={idx === 0}
                          onClick={() =>
                            moveItem(
                              experiences,
                              setExperiences,
                              "/api/admin/experiences",
                              idx,
                              -1
                            )
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move experience down"
                          disabled={idx === experiences.length - 1}
                          onClick={() =>
                            moveItem(
                              experiences,
                              setExperiences,
                              "/api/admin/experiences",
                              idx,
                              1
                            )
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={exp.visible ? "Hide experience" : "Show experience"}
                          onClick={() => {
                            const updated = { ...exp, visible: !exp.visible };
                            setExperiences((prev) =>
                              prev.map((e) => (e.id === exp.id ? updated : e))
                            );
                            void saveExperience(updated);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0]"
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
                          onClick={() => removeExperience(exp.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-red-500 hover:border-red-300 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`ex-role-${exp.id}`} className={LABEL_CLASS}>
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
                        <label htmlFor={`ex-comp-${exp.id}`} className={LABEL_CLASS}>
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
                        <label htmlFor={`ex-per-${exp.id}`} className={LABEL_CLASS}>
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
                        <label htmlFor={`ex-url-${exp.id}`} className={LABEL_CLASS}>
                          Project link (optional)
                        </label>
                        <input
                          id={`ex-url-${exp.id}`}
                          value={exp.companyUrl}
                          onChange={(e) =>
                            setExperiences((prev) =>
                              prev.map((item) =>
                                item.id === exp.id
                                  ? { ...item, companyUrl: e.target.value }
                                  : item
                              )
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`ex-desc-${exp.id}`} className={LABEL_CLASS}>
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
                        onClick={() => saveExperience(exp)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#06102A] px-4 text-xs font-semibold text-white hover:bg-[#1446F0]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save experience</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* KPI Metrics Strip */}
              <div className="space-y-4 border-t border-[#DCE5F7] pt-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-[#06102A]">
                      Metrics Strip
                    </h2>
                    <p className="text-xs text-[#5B6B8C]">
                      Displayed below About (e.g. active since, response time, daily hours).
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === "add-metric"}
                    onClick={addMetric}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D5E0F5] bg-white px-3.5 text-xs font-semibold text-[#06102A] hover:border-[#1446F0] hover:text-[#1446F0]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add metric</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {metrics.map((metric) => (
                    <div key={metric.id} className={cn(CARD_CLASS, "space-y-3 p-4")}>
                      <div className="flex flex-col gap-1">
                        <label htmlFor={`m-val-${metric.id}`} className={LABEL_CLASS}>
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
                          className={cn(INPUT_CLASS, "tabular-nums font-bold text-[#1446F0]")}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label htmlFor={`m-lbl-${metric.id}`} className={LABEL_CLASS}>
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
                          onClick={() => removeMetric(metric.id)}
                          aria-label="Delete metric"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-red-500 hover:border-red-300 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => saveMetric(metric)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#06102A] px-3 text-xs font-semibold text-white hover:bg-[#1446F0]"
                        >
                          <Save className="h-3 w-3" />
                          <span>Save</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: REVIEWS */}
          {activeTab === "reviews" && (
            <div className="max-w-4xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5F7] pb-5">
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#06102A]">
                    Reviews & Endorsements
                  </h1>
                  <p className="mt-1 text-sm text-[#5B6B8C]">
                    Quotes rotate automatically on your live portfolio.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === "add-review"}
                  onClick={addTestimonial}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1446F0] px-4 text-sm font-semibold text-white hover:bg-[#0D36C4]"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  <span>Add review</span>
                </button>
              </div>

              <div className={cn(CARD_CLASS, "flex flex-col gap-3 sm:flex-row sm:items-end")}>
                <div className="flex-1 flex flex-col gap-1.5">
                  <label htmlFor="rv-section-heading" className={LABEL_CLASS}>
                    Reviews section heading
                  </label>
                  <input
                    id="rv-section-heading"
                    value={settings.reviewsHeading}
                    onChange={(e) =>
                      setSettings({ ...settings, reviewsHeading: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => saveSettings()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#06102A] px-4 text-xs font-semibold text-white hover:bg-[#1446F0]"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save heading</span>
                </button>
              </div>

              {testimonials.map((review, idx) => (
                <div key={review.id} className={cn(CARD_CLASS, "space-y-4")}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#5B6B8C]">
                      Review #{idx + 1} {!review.visible && "(Hidden)"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Move review up"
                        disabled={idx === 0}
                        onClick={() =>
                          moveItem(
                            testimonials,
                            setTestimonials,
                            "/api/admin/testimonials",
                            idx,
                            -1
                          )
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move review down"
                        disabled={idx === testimonials.length - 1}
                        onClick={() =>
                          moveItem(
                            testimonials,
                            setTestimonials,
                            "/api/admin/testimonials",
                            idx,
                            1
                          )
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={review.visible ? "Hide review" : "Show review"}
                        onClick={() => {
                          const updated = { ...review, visible: !review.visible };
                          setTestimonials((prev) =>
                            prev.map((t) => (t.id === review.id ? updated : t))
                          );
                          void saveTestimonial(updated);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0]"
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
                        onClick={() => removeTestimonial(review.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D5E0F5] text-red-500 hover:border-red-300 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`rv-n-${review.id}`} className={LABEL_CLASS}>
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
                      <label htmlFor={`rv-r-${review.id}`} className={LABEL_CLASS}>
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
                      <label htmlFor={`rv-u-${review.id}`} className={LABEL_CLASS}>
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
                    <label htmlFor={`rv-q-${review.id}`} className={LABEL_CLASS}>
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
                      onClick={() => saveTestimonial(review)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#06102A] px-4 text-xs font-semibold text-white hover:bg-[#1446F0]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save review</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 6: CONTACT, THEME & SECURITY */}
          {activeTab === "appearance" && (
            <div className="max-w-4xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5F7] pb-5">
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#06102A]">
                    Contact, Theme & Security
                  </h1>
                  <p className="mt-1 text-sm text-[#5B6B8C]">
                    Configure social links, brand blue colors, section visibility, and CMS login password.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => saveSettings()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1446F0] px-5 text-sm font-semibold text-white hover:bg-[#0D36C4]"
                >
                  <Save className="h-4 w-4" strokeWidth={1.75} />
                  <span>{savingSettings ? "Saving…" : "Publish settings"}</span>
                </button>
              </div>

              <div className={cn(CARD_CLASS, "space-y-4")}>
                <h2 className="text-sm font-bold text-[#06102A]">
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
                        setSettings({ ...settings, contactHeading: e.target.value })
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
                        setSettings({ ...settings, contactEmail: e.target.value })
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
                      setSettings({ ...settings, contactPrompt: e.target.value })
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
                        setSettings({ ...settings, telegramUrl: e.target.value })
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
                        setSettings({ ...settings, discordUrl: e.target.value })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className={cn(CARD_CLASS, "space-y-4")}>
                <h2 className="text-sm font-bold text-[#06102A]">
                  Brand Palette & Keyword Ticker
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                          setSettings({ ...settings, accentLight: e.target.value })
                        }
                        className="h-11 w-12 cursor-pointer rounded-xl border border-[#D5E0F5] bg-white p-1"
                      />
                      <input
                        value={settings.accentLight}
                        onChange={(e) =>
                          setSettings({ ...settings, accentLight: e.target.value })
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
                          setSettings({ ...settings, accentDark: e.target.value })
                        }
                        className="h-11 w-12 cursor-pointer rounded-xl border border-[#D5E0F5] bg-white p-1"
                      />
                      <input
                        value={settings.accentDark}
                        onChange={(e) =>
                          setSettings({ ...settings, accentDark: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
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
                <h2 className="text-sm font-bold text-[#06102A]">
                  Section Visibility
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { key: "showProjects", label: "Show Communities / Projects" },
                    { key: "showExperience", label: "Show Experience" },
                    { key: "showMetrics", label: "Show Metrics Strip" },
                    { key: "showMarquee", label: "Show Keyword Marquee" },
                    { key: "showReviews", label: "Show Client Reviews" },
                    { key: "showContactForm", label: "Show Hire Brief Form" },
                  ].map((toggle) => {
                    const checked = Boolean(
                      settings[toggle.key as keyof SiteSettings]
                    );
                    return (
                      <label
                        key={toggle.key}
                        className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl border border-[#DCE5F7] bg-[#F8FAFF] px-4 text-sm font-medium text-[#06102A]"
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

              <form onSubmit={handlePasswordUpdate} className={cn(CARD_CLASS, "space-y-4")}>
                <h2 className="text-sm font-bold text-[#06102A]">
                  CMS Password & Reset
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
                    onClick={handleResetDefaults}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset starter content</span>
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
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE5F7] pb-5">
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#06102A]">
                    Hire Inbox ({inquiries.length})
                  </h1>
                  <p className="mt-1 text-sm text-[#5B6B8C]">
                    Briefs submitted from your live portfolio appear here immediately.
                  </p>
                </div>

                {/* Status Filter Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {(["all", "new", "read", "archived"] as const).map((status) => {
                    const count =
                      status === "all"
                        ? inquiries.length
                        : inquiries.filter((i) => i.status === status).length;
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
                            : "border border-[#D5E0F5] bg-white text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0]"
                        )}
                      >
                        {status} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredInquiries.length === 0 ? (
                <div className={cn(CARD_CLASS, "p-10 text-center")}>
                  <p className="text-sm font-semibold text-[#06102A]">
                    No briefs in this view
                  </p>
                  <p className="mt-1 text-xs text-[#5B6B8C]">
                    When Web3 teams fill out the brief form on your live site, they will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredInquiries.map((inq) => (
                    <article
                      key={inq.id}
                      className={cn(
                        CARD_CLASS,
                        inq.status === "new" &&
                          "border-[#1446F0]/45 bg-[#F8FAFF]"
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <h2 className="text-base font-bold text-[#06102A]">
                              {inq.name}
                            </h2>
                            {inq.status === "new" && (
                              <span className="rounded-full bg-[#1446F0] px-2.5 py-0.5 text-[11px] font-bold text-white">
                                New
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-sm font-medium text-[#435274]">
                            {inq.contact}
                            {inq.projectName ? ` · ${inq.projectName}` : ""}
                          </p>
                        </div>
                        <span className="tabular-nums text-xs font-medium text-[#5B6B8C]">
                          {new Date(inq.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#263452]">
                        {inq.message}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E6ECF8] pt-3">
                        <button
                          type="button"
                          onClick={() => copyText(inq.contact, "Contact")}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D5E0F5] bg-white px-3 text-xs font-semibold text-[#06102A] hover:border-[#1446F0] hover:text-[#1446F0]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy contact</span>
                        </button>
                        {inq.status !== "read" && (
                          <button
                            type="button"
                            onClick={() => setInquiryState(inq.id, "read")}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D5E0F5] bg-white px-3 text-xs font-semibold text-[#435274] hover:border-[#1446F0] hover:text-[#1446F0]"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Mark read</span>
                          </button>
                        )}
                        {inq.status !== "archived" && (
                          <button
                            type="button"
                            onClick={() => setInquiryState(inq.id, "archived")}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D5E0F5] bg-white px-3 text-xs font-semibold text-[#5B6B8C] hover:border-[#06102A] hover:text-[#06102A]"
                          >
                            <span>Archive</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeInquiry(inq.id)}
                          className="ml-auto inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Floating Unsaved Settings Bar */}
      {settingsDirty && (
        <div className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-2xl bg-[#06102A] px-5 py-3.5 text-white shadow-[0_24px_60px_-16px_rgba(6,16,42,0.75)] ring-1 ring-white/15">
          <div className="text-sm font-medium">
            You have unpublished settings changes
          </div>
          <button
            type="button"
            disabled={savingSettings}
            onClick={() => saveSettings()}
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl bg-[#1446F0] px-4 text-xs font-semibold text-white hover:bg-[#2558FF] disabled:opacity-60"
          >
            <Save className="size-3.5" />
            <span>{savingSettings ? "Publishing…" : "Publish live"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
