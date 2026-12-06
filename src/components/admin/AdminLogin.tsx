"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";
import { toast } from "sonner";
import { SignatureLogo } from "@/components/SignatureLogo";

export function AdminLogin() {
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
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#121212] px-5 py-12 text-[#f0f0f0]">
      <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#18181a] p-8 shadow-xl">
        <div className="flex items-center justify-between">
          <SignatureLogo label="iamÅyo CMS" className="h-8 w-auto text-white" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-white/60 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Live site</span>
          </Link>
        </div>

        <h1 className="mt-8 text-2xl font-semibold tracking-[-0.02em] text-white">
          Portfolio CMS Studio
        </h1>
        <p className="mt-2 text-sm text-white/60">
          Sign in to edit copy, experience, projects, theme colors, and view hire briefs.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-username" className="text-sm font-medium text-white/85">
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
              className="min-h-[48px] w-full rounded-[10px] border border-white/15 bg-[#111113] px-3.5 text-base text-white focus:border-[#1F67F1]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-password" className="text-sm font-medium text-white/85">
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
                className="min-h-[48px] w-full rounded-[10px] border border-white/15 bg-[#111113] pr-12 pl-3.5 text-base text-white focus:border-[#1F67F1]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-white/60 transition-colors hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div aria-live="polite" className="min-h-[20px]">
            {error && (
              <p role="alert" className="text-sm font-medium text-red-400">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#f0f0f0] px-5 text-sm font-semibold text-[#121212] transition-opacity hover:opacity-92 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{loading ? "Signing in..." : "Sign in"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
