"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";
import { toast } from "sonner";
import { SignatureLogo } from "@/components/SignatureLogo";
import { ThemeProvider, ThemeToggleButton } from "@/components/ThemeSystem";

function AdminLoginCard() {
  const router = useRouter();
  const [username, setUsername] = useState("ayo");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Sign in failed");
      }
      toast.success("Signed in to CMS Studio");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign in failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#04091A] via-[#0A1C4E] to-[#1446F0] px-5 py-12 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_50%_20%,rgba(128,178,255,0.22)_0%,transparent_72%)]"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--card)]/96 p-8 text-[var(--ink)] shadow-[0_32px_80px_-24px_rgba(3,8,24,0.82)] backdrop-blur-xl">
        <div className="flex items-center justify-between gap-2">
          <SignatureLogo label="iamÅyo" />
          <div className="flex items-center gap-1.5">
            <ThemeToggleButton tone="adaptive" />
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--line)] px-3 text-xs font-semibold text-[var(--ink-soft)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
            >
              <ArrowLeft
                className="h-3.5 w-3.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Site</span>
            </Link>
          </div>
        </div>

        <h1 className="font-display mt-8 text-2xl font-extrabold tracking-[-0.03em] text-[var(--ink)]">
          CMS Studio
        </h1>
        <p className="mt-1.5 text-sm text-[var(--ink-mute)]">
          Sign in to edit copy, upload hero videos or artwork, manage experience,
          preview live updates, and read hire briefs.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-username"
              className="text-xs font-semibold text-[var(--ink)]"
            >
              Username
            </label>
            <input
              id="admin-username"
              name="username"
              type="text"
              required
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 text-sm text-[var(--ink)] transition-colors focus:border-[var(--accent)] focus:bg-[var(--card)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-password"
              className="text-xs font-semibold text-[var(--ink)]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] pr-12 pl-3.5 text-sm text-[var(--ink)] transition-colors focus:border-[var(--accent)] focus:bg-[var(--card)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--ink-mute)] transition-colors hover:bg-[var(--accent)]/12 hover:text-[var(--accent-ink)]"
              >
                {showPassword ? (
                  <EyeOff
                    className="h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : (
                  <Eye
                    className="h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>
          </div>

          <div aria-live="polite" className="min-h-[20px]">
            {error && (
              <p role="alert" className="text-sm font-medium text-red-500">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#1446F0] px-5 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(20,70,240,0.65)] transition-colors hover:bg-[#0D36C4] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{loading ? "Signing in…" : "Sign in to studio"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminLogin() {
  return (
    <ThemeProvider>
      <AdminLoginCard />
    </ThemeProvider>
  );
}
