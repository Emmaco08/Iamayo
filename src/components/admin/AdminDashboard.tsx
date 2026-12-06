"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Check,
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
  Upload,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { fileToCompressedDataUrl } from "@/lib/image-upload";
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
  "min-h-[44px] w-full rounded-[10px] border border-white/12 bg-[#111113] px-3.5 text-sm text-[#f0f0f0] placeholder:text-white/35 transition-colors focus:border-[#3b82f6] focus:outline-none";

const TEXTAREA_CLASS =
  "w-full rounded-[10px] border border-white/12 bg-[#111113] p-3.5 text-sm leading-relaxed text-[#f0f0f0] placeholder:text-white/35 transition-colors focus:border-[#3b82f6] focus:outline-none";

const LABEL_CLASS = "text-xs font-medium text-white/70";

export function AdminDashboard({ initialData, initialInquiries, username }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("profile");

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

  const [savingSettings, setSavingSettings] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const unreadCount = inquiries.filter((i) => i.status === "new").length;

  const tabs: { id: TabId; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; badge?: number }[] = [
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
          parsedWords.length >= 2 ? parsedWords : ["MODERATION", "ENGAGEMENT", "SECURITY", "GROWTH"],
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
      toast.success("Site settings published");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    toast.success("Signed out");
    router.refresh();
  }

  async function handleImagePick(
    e: React.ChangeEvent<HTMLInputElement>,
    onResult: (dataUrl: string) => void
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      onResult(dataUrl);
      toast.success("Image ready — save to publish");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not process image");
    } finally {
      e.target.value = "";
    }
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
          description: "Describe how you help Web3 teams grow and stay safe.",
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
      const res = await fetch(`/api/admin/skills?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete skill");
      setSkills((prev) => prev.filter((s) => s.id !== id));
      toast.success("Skill deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete skill");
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
          accentColor: "#1F67F1",
          sortOrder: projects.length,
          visible: true,
        }),
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.error || "Failed to add project");
      setProjects((prev) => [...prev, created]);
      toast.success("Community added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add project");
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
      if (!res.ok) throw new Error(updated.error || "Failed to save project");
      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      toast.success("Community saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save project");
    } finally {
      setBusyId(null);
    }
  }

  async function removeProject(id: number) {
    setBusyId(`proj-del-${id}`);
    try {
      const res = await fetch(`/api/admin/projects?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete project");
      setProjects((prev) => prev.filter((p) => p.id !== id));
      toast.success("Community removed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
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
          company: "Protocol Name",
          companyUrl: "",
          period: "2025 - Present",
          description:
            "Moderate Discord and Telegram channels, support members, host events, and share community feedback with the core team.",
          sortOrder: 0,
          visible: true,
        }),
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.error || "Failed to add experience");
      setExperiences((prev) => [created, ...prev]);
      toast.success("Work experience added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add experience");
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
      if (!res.ok) throw new Error(updated.error || "Failed to save experience");
      setExperiences((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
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
      const res = await fetch(`/api/admin/experiences?id=${id}`, { method: "DELETE" });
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
          value: "100%",
          label: "Positive feedback rate",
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
    setBusyId(`metric-${item.id}`);
    try {
      const res = await fetch("/api/admin/metrics", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error || "Failed to save metric");
      setMetrics((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      toast.success("Metric saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setBusyId(null);
    }
  }

  async function removeMetric(id: number) {
    setBusyId(`metric-del-${id}`);
    try {
      const res = await fetch(`/api/admin/metrics?id=${id}`, { method: "DELETE" });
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
      setTestimonials((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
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
      const res = await fetch(`/api/admin/testimonials?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete review");
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      toast.success("Review deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setBusyId(null);
    }
  }

  async function setInquiryState(id: number, status: "new" | "read" | "archived") {
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      toast.success(`Marked as ${status}`);
    }
  }

  async function removeInquiry(id: number) {
    const res = await fetch(`/api/admin/inquiries?id=${id}`, { method: "DELETE" });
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
      toast.error(err instanceof Error ? err.message : "Could not update password");
    } finally {
      setChangingPassword(false);
    }
  }

  async function handleResetDefaults() {
    if (!window.confirm("Reset all portfolio sections back to starter defaults?")) {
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

  return (
    <div className="min-h-dvh bg-[#111113] text-[#f0f0f0]">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="border-b border-white/10 bg-[#151518] p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[264px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-b-0 lg:p-5">
          <div>
            <div className="flex items-center justify-between px-2 py-1">
              <div>
                <p className="text-sm font-semibold text-white">{settings.displayName}</p>
                <p className="text-xs text-white/50">CMS Studio · {username}</p>
              </div>
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-xs font-medium text-white/80 transition-colors hover:bg-white/8 hover:text-white"
              >
                <span>Live</span>
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </div>

            <nav aria-label="CMS sections" className="mt-5 flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex min-h-[38px] shrink-0 items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors",
                      active
                        ? "bg-white/10 text-white"
                        : "text-white/60 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                      <span>{tab.label}</span>
                    </span>
                    {tab.badge !== undefined && tab.badge > 0 && (
                      <span className="tabular-nums rounded-full bg-[#1F67F1] px-2 py-0.5 text-[11px] font-semibold text-white">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4 lg:mt-0 lg:flex-col lg:items-stretch">
            <a
              href="/api/admin/export"
              className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-white/10 px-3 text-xs font-medium text-white/75 transition-colors hover:bg-white/6 hover:text-white"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Export JSON backup</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-white/10 px-3 text-xs font-medium text-white/75 transition-colors hover:bg-white/6 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-5 sm:p-8 lg:p-10">
          {/* TAB 1: PROFILE & HERO */}
          {activeTab === "profile" && (
            <div className="max-w-3xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <h1 className="text-xl font-semibold text-white">Profile & Hero</h1>
                  <p className="mt-1 text-sm text-white/55">
                    Adjust your display name, monumental hero lines, intro statement, and centerpiece portrait.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => saveSettings()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-[10px] bg-[#f0f0f0] px-4 text-sm font-semibold text-[#121212] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" strokeWidth={1.75} />
                  <span>{savingSettings ? "Saving..." : "Save changes"}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="s-displayName" className={LABEL_CLASS}>Display name</label>
                  <input
                    id="s-displayName"
                    value={settings.displayName}
                    onChange={(e) => setSettings({ ...settings, displayName: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="s-handle" className={LABEL_CLASS}>X handle</label>
                  <input
                    id="s-handle"
                    value={settings.handle}
                    onChange={(e) => setSettings({ ...settings, handle: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="s-role" className={LABEL_CLASS}>Role title (SEO & metadata)</label>
                  <input
                    id="s-role"
                    value={settings.roleTitle}
                    onChange={(e) => setSettings({ ...settings, roleTitle: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="s-location" className={LABEL_CLASS}>Ecosystem / location</label>
                  <input
                    id="s-location"
                    value={settings.location}
                    onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#17171a] p-5 space-y-5">
                <h2 className="text-sm font-semibold text-white">Hero Typography & CTA</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="s-hero1" className={LABEL_CLASS}>Hero Line 1 (giant display)</label>
                    <input
                      id="s-hero1"
                      value={settings.heroLine1}
                      onChange={(e) => setSettings({ ...settings, heroLine1: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="s-hero2" className={LABEL_CLASS}>Hero Line 2 (giant display)</label>
                    <input
                      id="s-hero2"
                      value={settings.heroLine2}
                      onChange={(e) => setSettings({ ...settings, heroLine2: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="s-intro" className={LABEL_CLASS}>Hero introduction</label>
                  <textarea
                    id="s-intro"
                    rows={3}
                    value={settings.heroIntro}
                    onChange={(e) => setSettings({ ...settings, heroIntro: e.target.value })}
                    className={TEXTAREA_CLASS}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="s-cta" className={LABEL_CLASS}>Primary CTA label</label>
                    <input
                      id="s-cta"
                      value={settings.heroCtaLabel}
                      onChange={(e) => setSettings({ ...settings, heroCtaLabel: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="s-avail" className={LABEL_CLASS}>Availability line</label>
                    <input
                      id="s-avail"
                      value={settings.availabilityText}
                      onChange={(e) => setSettings({ ...settings, availabilityText: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#17171a] p-5">
                <h2 className="text-sm font-semibold text-white">Centerpiece Portrait</h2>
                <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="aspect-[3/4.1] w-28 shrink-0 overflow-hidden rounded-full border border-white/15 bg-[#111113]">
                    <img
                      src={settings.portraitUrl}
                      alt="Hero portrait preview"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="s-portrait" className={LABEL_CLASS}>Portrait URL or uploaded image</label>
                      <input
                        id="s-portrait"
                        value={settings.portraitUrl.startsWith("data:") ? "(Uploaded image stored in database)" : settings.portraitUrl}
                        onChange={(e) => setSettings({ ...settings, portraitUrl: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-white/15 px-3.5 text-xs font-medium text-white/85 transition-colors hover:bg-white/8">
                        <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Upload new portrait</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) =>
                            handleImagePick(e, (url) =>
                              setSettings((prev) => ({ ...prev, portraitUrl: url }))
                            )
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setSettings((prev) => ({
                            ...prev,
                            portraitUrl: "/images/ayo-portrait.jpg",
                          }))
                        }
                        className="inline-flex min-h-[38px] items-center rounded-lg border border-white/10 px-3 text-xs text-white/60 hover:text-white"
                      >
                        Use default artwork
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ABOUT & SKILLS */}
          {activeTab === "about" && (
            <div className="max-w-3xl space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <h1 className="text-xl font-semibold text-white">About & Core Skills</h1>
                  <p className="mt-1 text-sm text-white/55">
                    Edit your sticky pull quote, bio, and solid-accent skill cards.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => saveSettings()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-[10px] bg-[#f0f0f0] px-4 text-sm font-semibold text-[#121212] hover:opacity-90"
                >
                  <Save className="h-4 w-4" strokeWidth={1.75} />
                  <span>Save About copy</span>
                </button>
              </div>

              <div className="space-y-4 rounded-xl border border-white/10 bg-[#17171a] p-5">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="a-heading" className={LABEL_CLASS}>Section heading</label>
                  <input
                    id="a-heading"
                    value={settings.aboutHeading}
                    onChange={(e) => setSettings({ ...settings, aboutHeading: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="a-quote" className={LABEL_CLASS}>Sticky left pull quote</label>
                  <textarea
                    id="a-quote"
                    rows={3}
                    value={settings.aboutPullQuote}
                    onChange={(e) => setSettings({ ...settings, aboutPullQuote: e.target.value })}
                    className={TEXTAREA_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="a-bio" className={LABEL_CLASS}>Bio paragraphs (use blank lines for new paragraphs)</label>
                  <textarea
                    id="a-bio"
                    rows={5}
                    value={settings.aboutBio}
                    onChange={(e) => setSettings({ ...settings, aboutBio: e.target.value })}
                    className={TEXTAREA_CLASS}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-white">Skill Cards ({skills.length})</h2>
                  <button
                    type="button"
                    disabled={busyId === "add-skill"}
                    onClick={addSkill}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1F67F1] px-3.5 text-xs font-semibold text-white hover:opacity-92"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} />
                    <span>Add skill</span>
                  </button>
                </div>

                {skills.map((skill, idx) => (
                  <div
                    key={skill.id}
                    className="space-y-4 rounded-xl border border-white/10 bg-[#17171a] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-white/50">
                        Card #{idx + 1} {!skill.visible && "(Hidden)"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Move skill up"
                          disabled={idx === 0}
                          onClick={() => moveItem(skills, setSkills, "/api/admin/skills", idx, -1)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move skill down"
                          disabled={idx === skills.length - 1}
                          onClick={() => moveItem(skills, setSkills, "/api/admin/skills", idx, 1)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={skill.visible ? "Hide skill" : "Show skill"}
                          onClick={() => {
                            const updated = { ...skill, visible: !skill.visible };
                            setSkills((prev) => prev.map((s) => (s.id === skill.id ? updated : s)));
                            saveSkill(updated);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white"
                        >
                          {skill.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          aria-label="Delete skill"
                          onClick={() => removeSkill(skill.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_140px]">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`sk-t-${skill.id}`} className={LABEL_CLASS}>Title</label>
                        <input
                          id={`sk-t-${skill.id}`}
                          value={skill.title}
                          onChange={(e) =>
                            setSkills((prev) =>
                              prev.map((s) => (s.id === skill.id ? { ...s, title: e.target.value } : s))
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`sk-p-${skill.id}`} className={LABEL_CLASS}>
                          Score ({skill.percentage}%)
                        </label>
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
                                  ? { ...s, percentage: Math.min(100, Math.max(1, Number(e.target.value) || 1)) }
                                  : s
                              )
                            )
                          }
                          className={cn(INPUT_CLASS, "tabular-nums")}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`sk-d-${skill.id}`} className={LABEL_CLASS}>Description</label>
                      <textarea
                        id={`sk-d-${skill.id}`}
                        rows={2}
                        value={skill.description}
                        onChange={(e) =>
                          setSkills((prev) =>
                            prev.map((s) => (s.id === skill.id ? { ...s, description: e.target.value } : s))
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
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white px-3.5 text-xs font-semibold text-[#121212] hover:opacity-90"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save skill</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: COMMUNITIES / PROJECTS */}
          {activeTab === "projects" && (
            <div className="max-w-4xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <h1 className="text-xl font-semibold text-white">Communities & Projects</h1>
                  <p className="mt-1 text-sm text-white/55">
                    Add protocols, DAOs, or servers you moderate, upload their artwork, and link directly to their X or site.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === "add-project"}
                  onClick={addProject}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-[10px] bg-[#1F67F1] px-4 text-sm font-semibold text-white hover:opacity-92"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  <span>Add community</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {projects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#17171a] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-white/50">
                        Project #{idx + 1} {!proj.visible && "(Hidden)"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Move project up"
                          disabled={idx === 0}
                          onClick={() => moveItem(projects, setProjects, "/api/admin/projects", idx, -1)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move project down"
                          disabled={idx === projects.length - 1}
                          onClick={() => moveItem(projects, setProjects, "/api/admin/projects", idx, 1)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={proj.visible ? "Hide project" : "Show project"}
                          onClick={() => {
                            const updated = { ...proj, visible: !proj.visible };
                            setProjects((prev) => prev.map((p) => (p.id === proj.id ? updated : p)));
                            saveProject(updated);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white"
                        >
                          {proj.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          aria-label="Delete project"
                          onClick={() => removeProject(proj.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10 bg-[#111113]">
                      <img
                        src={proj.imageUrl}
                        alt={proj.name}
                        className="h-full w-full object-cover"
                      />
                      <label className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-black/75 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm hover:bg-black">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Replace image</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) =>
                            handleImagePick(e, (url) =>
                              setProjects((prev) =>
                                prev.map((p) => (p.id === proj.id ? { ...p, imageUrl: url } : p))
                              )
                            )
                          }
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <div className="flex flex-col gap-1">
                        <label htmlFor={`p-name-${proj.id}`} className={LABEL_CLASS}>Community / Project name</label>
                        <input
                          id={`p-name-${proj.id}`}
                          value={proj.name}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((p) => (p.id === proj.id ? { ...p, name: e.target.value } : p))
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label htmlFor={`p-role-${proj.id}`} className={LABEL_CLASS}>Your role</label>
                          <input
                            id={`p-role-${proj.id}`}
                            value={proj.role}
                            onChange={(e) =>
                              setProjects((prev) =>
                                prev.map((p) => (p.id === proj.id ? { ...p, role: e.target.value } : p))
                              )
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label htmlFor={`p-cat-${proj.id}`} className={LABEL_CLASS}>Category</label>
                          <input
                            id={`p-cat-${proj.id}`}
                            value={proj.category}
                            onChange={(e) =>
                              setProjects((prev) =>
                                prev.map((p) => (p.id === proj.id ? { ...p, category: e.target.value } : p))
                              )
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label htmlFor={`p-url-${proj.id}`} className={LABEL_CLASS}>Project link (X or website)</label>
                        <input
                          id={`p-url-${proj.id}`}
                          value={proj.url}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((p) => (p.id === proj.id ? { ...p, url: e.target.value } : p))
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label htmlFor={`p-img-${proj.id}`} className={LABEL_CLASS}>Image URL</label>
                        <input
                          id={`p-img-${proj.id}`}
                          value={proj.imageUrl.startsWith("data:") ? "(Uploaded image stored in database)" : proj.imageUrl}
                          onChange={(e) =>
                            setProjects((prev) =>
                              prev.map((p) => (p.id === proj.id ? { ...p, imageUrl: e.target.value } : p))
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        disabled={busyId === `proj-${proj.id}`}
                        onClick={() => saveProject(proj)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white px-3.5 text-xs font-semibold text-[#121212] hover:opacity-90"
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
            <div className="max-w-3xl space-y-10">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <h1 className="text-xl font-semibold text-white">Work Experience</h1>
                    <p className="mt-1 text-sm text-white/55">
                      Add new moderation roles, update dates, reorder entries, or toggle visibility anytime.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === "add-exp"}
                    onClick={addExperience}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-[10px] bg-[#1F67F1] px-4 text-sm font-semibold text-white hover:opacity-92"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} />
                    <span>Add experience</span>
                  </button>
                </div>

                {experiences.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="space-y-4 rounded-xl border border-white/10 bg-[#17171a] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-white/50">
                        Role #{idx + 1} {!exp.visible && "(Hidden)"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Move experience up"
                          disabled={idx === 0}
                          onClick={() =>
                            moveItem(experiences, setExperiences, "/api/admin/experiences", idx, -1)
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move experience down"
                          disabled={idx === experiences.length - 1}
                          onClick={() =>
                            moveItem(experiences, setExperiences, "/api/admin/experiences", idx, 1)
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={exp.visible ? "Hide experience" : "Show experience"}
                          onClick={() => {
                            const updated = { ...exp, visible: !exp.visible };
                            setExperiences((prev) => prev.map((e) => (e.id === exp.id ? updated : e)));
                            saveExperience(updated);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white"
                        >
                          {exp.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          aria-label="Delete experience"
                          onClick={() => removeExperience(exp.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`ex-role-${exp.id}`} className={LABEL_CLASS}>Role title</label>
                        <input
                          id={`ex-role-${exp.id}`}
                          value={exp.role}
                          onChange={(e) =>
                            setExperiences((prev) =>
                              prev.map((item) => (item.id === exp.id ? { ...item, role: e.target.value } : item))
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`ex-comp-${exp.id}`} className={LABEL_CLASS}>Project / Company</label>
                        <input
                          id={`ex-comp-${exp.id}`}
                          value={exp.company}
                          onChange={(e) =>
                            setExperiences((prev) =>
                              prev.map((item) => (item.id === exp.id ? { ...item, company: e.target.value } : item))
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`ex-per-${exp.id}`} className={LABEL_CLASS}>Date range</label>
                        <input
                          id={`ex-per-${exp.id}`}
                          value={exp.period}
                          onChange={(e) =>
                            setExperiences((prev) =>
                              prev.map((item) => (item.id === exp.id ? { ...item, period: e.target.value } : item))
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`ex-url-${exp.id}`} className={LABEL_CLASS}>Project link (optional)</label>
                        <input
                          id={`ex-url-${exp.id}`}
                          value={exp.companyUrl}
                          onChange={(e) =>
                            setExperiences((prev) =>
                              prev.map((item) => (item.id === exp.id ? { ...item, companyUrl: e.target.value } : item))
                            )
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`ex-desc-${exp.id}`} className={LABEL_CLASS}>Impact & responsibilities</label>
                      <textarea
                        id={`ex-desc-${exp.id}`}
                        rows={3}
                        value={exp.description}
                        onChange={(e) =>
                          setExperiences((prev) =>
                            prev.map((item) => (item.id === exp.id ? { ...item, description: e.target.value } : item))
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
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white px-3.5 text-xs font-semibold text-[#121212] hover:opacity-90"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save experience</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* KPI Metrics Strip */}
              <div className="space-y-4 border-t border-white/10 pt-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-white">Metrics Strip</h2>
                    <p className="text-xs text-white/55">Shown below Experience (e.g. response time, daily hours).</p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === "add-metric"}
                    onClick={addMetric}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-medium text-white hover:bg-white/8"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add metric</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {metrics.map((metric) => (
                    <div
                      key={metric.id}
                      className="space-y-3 rounded-xl border border-white/10 bg-[#17171a] p-4"
                    >
                      <div className="flex flex-col gap-1">
                        <label htmlFor={`m-val-${metric.id}`} className={LABEL_CLASS}>Figure</label>
                        <input
                          id={`m-val-${metric.id}`}
                          value={metric.value}
                          onChange={(e) =>
                            setMetrics((prev) =>
                              prev.map((m) => (m.id === metric.id ? { ...m, value: e.target.value } : m))
                            )
                          }
                          className={cn(INPUT_CLASS, "tabular-nums font-semibold")}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label htmlFor={`m-lbl-${metric.id}`} className={LABEL_CLASS}>Label</label>
                        <input
                          id={`m-lbl-${metric.id}`}
                          value={metric.label}
                          onChange={(e) =>
                            setMetrics((prev) =>
                              prev.map((m) => (m.id === metric.id ? { ...m, label: e.target.value } : m))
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
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => saveMetric(metric)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-white px-3 text-xs font-semibold text-[#121212]"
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
            <div className="max-w-3xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <h1 className="text-xl font-semibold text-white">Reviews & Endorsements</h1>
                  <p className="mt-1 text-sm text-white/55">
                    Feature quotes from founders, marketing leads, and fellow moderators.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === "add-review"}
                  onClick={addTestimonial}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-[10px] bg-[#1F67F1] px-4 text-sm font-semibold text-white hover:opacity-92"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  <span>Add review</span>
                </button>
              </div>

              {testimonials.map((review, idx) => (
                <div
                  key={review.id}
                  className="space-y-4 rounded-xl border border-white/10 bg-[#17171a] p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-white/50">
                      Review #{idx + 1} {!review.visible && "(Hidden)"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Move review up"
                        disabled={idx === 0}
                        onClick={() =>
                          moveItem(testimonials, setTestimonials, "/api/admin/testimonials", idx, -1)
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move review down"
                        disabled={idx === testimonials.length - 1}
                        onClick={() =>
                          moveItem(testimonials, setTestimonials, "/api/admin/testimonials", idx, 1)
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={review.visible ? "Hide review" : "Show review"}
                        onClick={() => {
                          const updated = { ...review, visible: !review.visible };
                          setTestimonials((prev) => prev.map((t) => (t.id === review.id ? updated : t)));
                          saveTestimonial(updated);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:text-white"
                      >
                        {review.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        aria-label="Delete review"
                        onClick={() => removeTestimonial(review.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`rv-n-${review.id}`} className={LABEL_CLASS}>Reviewer name</label>
                      <input
                        id={`rv-n-${review.id}`}
                        value={review.authorName}
                        onChange={(e) =>
                          setTestimonials((prev) =>
                            prev.map((t) => (t.id === review.id ? { ...t, authorName: e.target.value } : t))
                          )
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`rv-r-${review.id}`} className={LABEL_CLASS}>Role & project</label>
                      <input
                        id={`rv-r-${review.id}`}
                        value={review.authorRole}
                        onChange={(e) =>
                          setTestimonials((prev) =>
                            prev.map((t) => (t.id === review.id ? { ...t, authorRole: e.target.value } : t))
                          )
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`rv-u-${review.id}`} className={LABEL_CLASS}>X / Profile URL</label>
                      <input
                        id={`rv-u-${review.id}`}
                        value={review.authorUrl}
                        onChange={(e) =>
                          setTestimonials((prev) =>
                            prev.map((t) => (t.id === review.id ? { ...t, authorUrl: e.target.value } : t))
                          )
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`rv-q-${review.id}`} className={LABEL_CLASS}>Quote</label>
                    <textarea
                      id={`rv-q-${review.id}`}
                      rows={3}
                      value={review.quote}
                      onChange={(e) =>
                        setTestimonials((prev) =>
                          prev.map((t) => (t.id === review.id ? { ...t, quote: e.target.value } : t))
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
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white px-3.5 text-xs font-semibold text-[#121212] hover:opacity-90"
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
            <div className="max-w-3xl space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <h1 className="text-xl font-semibold text-white">Contact, Theme & Sections</h1>
                  <p className="mt-1 text-sm text-white/55">
                    Customize social channels, accent colors, section headings, visibility, and admin password.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => saveSettings()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-[10px] bg-[#f0f0f0] px-4 text-sm font-semibold text-[#121212] hover:opacity-90"
                >
                  <Save className="h-4 w-4" strokeWidth={1.75} />
                  <span>{savingSettings ? "Saving..." : "Save all settings"}</span>
                </button>
              </div>

              {/* Contact & Socials */}
              <div className="space-y-4 rounded-xl border border-white/10 bg-[#17171a] p-5">
                <h2 className="text-sm font-semibold text-white">Contact & Social Links</h2>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="c-prompt" className={LABEL_CLASS}>Contact prompt</label>
                  <input
                    id="c-prompt"
                    value={settings.contactPrompt}
                    onChange={(e) => setSettings({ ...settings, contactPrompt: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="c-email" className={LABEL_CLASS}>Email address</label>
                    <input
                      id="c-email"
                      type="email"
                      value={settings.contactEmail}
                      onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="c-x" className={LABEL_CLASS}>X (Twitter) URL</label>
                    <input
                      id="c-x"
                      value={settings.xUrl}
                      onChange={(e) => setSettings({ ...settings, xUrl: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="c-tg" className={LABEL_CLASS}>Telegram URL</label>
                    <input
                      id="c-tg"
                      value={settings.telegramUrl}
                      onChange={(e) => setSettings({ ...settings, telegramUrl: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="c-dc" className={LABEL_CLASS}>Discord invite / profile URL</label>
                    <input
                      id="c-dc"
                      value={settings.discordUrl}
                      onChange={(e) => setSettings({ ...settings, discordUrl: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              {/* Theme & Ticker */}
              <div className="space-y-4 rounded-xl border border-white/10 bg-[#17171a] p-5">
                <h2 className="text-sm font-semibold text-white">Theme Colors & Marquee</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="t-light" className={LABEL_CLASS}>Light mode accent</label>
                    <div className="flex items-center gap-2">
                      <input
                        id="t-light"
                        type="color"
                        value={settings.accentLight}
                        onChange={(e) => setSettings({ ...settings, accentLight: e.target.value })}
                        className="h-11 w-12 cursor-pointer rounded-lg border border-white/15 bg-transparent p-1"
                      />
                      <input
                        value={settings.accentLight}
                        onChange={(e) => setSettings({ ...settings, accentLight: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="t-dark" className={LABEL_CLASS}>Dark mode accent</label>
                    <div className="flex items-center gap-2">
                      <input
                        id="t-dark"
                        type="color"
                        value={settings.accentDark}
                        onChange={(e) => setSettings({ ...settings, accentDark: e.target.value })}
                        className="h-11 w-12 cursor-pointer rounded-lg border border-white/15 bg-transparent p-1"
                      />
                      <input
                        value={settings.accentDark}
                        onChange={(e) => setSettings({ ...settings, accentDark: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="t-default" className={LABEL_CLASS}>Default theme</label>
                    <select
                      id="t-default"
                      value={settings.defaultTheme}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          defaultTheme: e.target.value === "dark" ? "dark" : "light",
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="light">Light (Gallery + Electric Blue)</option>
                      <option value="dark">Dark (Obsidian + Chartreuse)</option>
                    </select>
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

              {/* Section Visibility & Headings */}
              <div className="space-y-4 rounded-xl border border-white/10 bg-[#17171a] p-5">
                <h2 className="text-sm font-semibold text-white">Section Visibility</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { key: "showProjects", label: "Show Communities / Projects" },
                    { key: "showExperience", label: "Show Experience" },
                    { key: "showMetrics", label: "Show Metrics Strip" },
                    { key: "showMarquee", label: "Show Kinetic Keyword Ticker" },
                    { key: "showReviews", label: "Show Reviews" },
                    { key: "showContactForm", label: "Show Hire Brief Form" },
                  ].map((toggle) => {
                    const checked = Boolean(settings[toggle.key as keyof SiteSettings]);
                    return (
                      <label
                        key={toggle.key}
                        className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-[#111113] px-3.5 text-sm text-white/85"
                      >
                        <span>{toggle.label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSettings({ ...settings, [toggle.key]: e.target.checked })
                          }
                          className="h-4 w-4 accent-[#1F67F1]"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Change Admin Password */}
              <form
                onSubmit={handlePasswordUpdate}
                className="space-y-4 rounded-xl border border-white/10 bg-[#17171a] p-5"
              >
                <h2 className="text-sm font-semibold text-white">Change CMS Password</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="pw-curr" className={LABEL_CLASS}>Current password</label>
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
                    <label htmlFor="pw-new" className={LABEL_CLASS}>New password (min 8 chars)</label>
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
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-500/30 px-3.5 text-xs font-medium text-red-300 hover:bg-red-500/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset starter content</span>
                  </button>
                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white px-4 text-xs font-semibold text-[#121212] hover:opacity-90"
                  >
                    <span>{changingPassword ? "Updating..." : "Update password"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 7: HIRE INBOX */}
          {activeTab === "inbox" && (
            <div className="max-w-3xl space-y-6">
              <div className="border-b border-white/10 pb-5">
                <h1 className="text-xl font-semibold text-white">Hire Inbox ({inquiries.length})</h1>
                <p className="mt-1 text-sm text-white/55">
                  Messages submitted through the contact form on your portfolio appear here immediately.
                </p>
              </div>

              {inquiries.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#17171a] p-10 text-center">
                  <p className="text-sm font-medium text-white">No inquiries yet</p>
                  <p className="mt-1 text-xs text-white/55">
                    When teams fill out the brief form on your live site, they will show up here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <article
                      key={inq.id}
                      className={cn(
                        "rounded-xl border p-5",
                        inq.status === "new"
                          ? "border-[#1F67F1]/50 bg-[#171b26]"
                          : "border-white/10 bg-[#17171a]"
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <h2 className="text-base font-semibold text-white">{inq.name}</h2>
                            {inq.status === "new" && (
                              <span className="rounded-full bg-[#1F67F1] px-2 py-0.5 text-[11px] font-semibold text-white">
                                New
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-sm text-white/70">
                            {inq.contact}
                            {inq.projectName ? ` · ${inq.projectName}` : ""}
                          </p>
                        </div>
                        <span className="tabular-nums text-xs text-white/45">
                          {new Date(inq.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-white/85">
                        {inq.message}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/8 pt-3">
                        {inq.status !== "read" && (
                          <button
                            type="button"
                            onClick={() => setInquiryState(inq.id, "read")}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/12 px-3 text-xs font-medium text-white/80 hover:bg-white/8"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Mark read</span>
                          </button>
                        )}
                        {inq.status !== "archived" && (
                          <button
                            type="button"
                            onClick={() => setInquiryState(inq.id, "archived")}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/12 px-3 text-xs font-medium text-white/70 hover:bg-white/8"
                          >
                            <span>Archive</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeInquiry(inq.id)}
                          className="ml-auto inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs font-medium text-red-400 hover:bg-red-500/10"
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
    </div>
  );
}
