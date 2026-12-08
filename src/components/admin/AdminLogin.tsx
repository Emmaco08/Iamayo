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
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#06102A] via-[#0B1E54] to-[#1446F0] px-5 py-12 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_50%_20%,rgba(255,255,255,0.14)_0%,transparent_72%)]"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/18 bg-white/95 p-8 text-[#06102A] shadow-[0_32px_80px_-24px_rgba(6,16,42,0.75)] backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <SignatureLogo label="iamÅyo" />
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-[#435274] transition-colors hover:bg-[#EEF3FF] hover:text-[#1446F0]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Back to site</span>
          </Link>
        </div>

        <h1 className="font-display mt-8 text-2xl font-extrabold tracking-[-0.03em] text-[#06102A]">
          CMS Studio
        </h1>
        <p className="mt-1.5 text-sm text-[#5B6B8C]">
          Sign in to edit copy, upload hero videos or artwork, manage experience, and read hire briefs.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-username" className="text-xs font-semibold text-[#06102A]">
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
              className="min-h-[46px] w-full rounded-xl border border-[#D5E0F5] bg-[#F8FAFF] px-3.5 text-sm text-[#06102A] transition-colors focus:border-[#1446F0] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-password" className="text-xs font-semibold text-[#06102A]">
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
                className="min-h-[46px] w-full rounded-xl border border-[#D5E0F5] bg-[#F8FAFF] pr-12 pl-3.5 text-sm text-[#06102A] transition-colors focus:border-[#1446F0] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#5B6B8C] transition-colors hover:bg-[#EEF3FF] hover:text-[#1446F0]"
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
              <p role="alert" className="text-sm font-medium text-red-600">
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
