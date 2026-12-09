"use client";

import React, { useId, useRef, useState } from "react";
import {
  Check,
  Film,
  Image as ImageIcon,
  Link2,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  isAnimatedGifUrl,
  isVideoMediaUrl,
  processUploadedMedia,
} from "@/lib/image-upload";
import { cn } from "@/lib/utils";

export interface MediaPreset {
  label: string;
  url: string;
  badge?: string;
}

interface MediaUploaderProps {
  label: string;
  description?: string;
  value: string;
  onChange: (nextUrl: string) => void;
  allowVideoOrGif?: boolean;
  aspect?: "portrait" | "card";
  presets?: MediaPreset[];
  defaultUrl?: string;
}

export function MediaUploader({
  label,
  description,
  value,
  onChange,
  allowVideoOrGif = false,
  aspect = "card",
  presets = [],
  defaultUrl,
}: MediaUploaderProps) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showUrlField, setShowUrlField] = useState(false);
  const [urlDraft, setUrlDraft] = useState(
    value.startsWith("data:") ? "" : value
  );
  const [metaText, setMetaText] = useState<string | null>(null);

  const isVideo = isVideoMediaUrl(value);
  const isGif = isAnimatedGifUrl(value);
  const isDataUrl = value.startsWith("data:");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setProcessing(true);
    try {
      const result = await processUploadedMedia(file, { allowVideoOrGif });
      onChange(result.dataUrl);
      setUrlDraft("");
      setMetaText(
        [result.kind.toUpperCase(), result.dimensions, result.sizeLabel]
          .filter(Boolean)
          .join(" · ")
      );
      toast.success(
        `${result.kind === "video" ? "Video clip" : "Media"} uploaded (${result.sizeLabel}) — save to publish`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not process media file"
      );
    } finally {
      setProcessing(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLDivElement>) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void handleFile(file);
          return;
        }
      }
    }
  }

  function applyUrl() {
    const trimmed = urlDraft.trim();
    if (!trimmed) {
      toast.error("Paste a valid image or video URL first");
      return;
    }
    onChange(trimmed);
    setMetaText(null);
    setShowUrlField(false);
    toast.success("Media URL updated — save to publish");
  }

  return (
    <div className="space-y-3" onPaste={handlePaste}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[var(--ink)]">{label}</p>
          {description && (
            <p className="mt-0.5 text-xs text-[var(--ink-mute)]">
              {description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-ink)]">
            {isVideo ? (
              <>
                <Film className="size-3" />
                <span>Video</span>
              </>
            ) : isGif ? (
              <>
                <Sparkles className="size-3" />
                <span>GIF</span>
              </>
            ) : (
              <>
                <ImageIcon className="size-3" />
                <span>Image</span>
              </>
            )}
          </span>
          {metaText && (
            <span className="text-[11px] font-medium text-[var(--ink-mute)]">
              {metaText}
            </span>
          )}
        </div>
      </div>

      {/* Preview + Drag-and-Drop / Clipboard-Paste Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col gap-4 rounded-xl border-2 border-dashed p-4 transition-colors sm:flex-row sm:items-center",
          dragging
            ? "border-[var(--accent)] bg-[var(--accent)]/10"
            : "border-[var(--line)] bg-[var(--paper)] hover:border-[var(--accent-ink)]/55"
        )}
      >
        {/* Live Media Thumbnail */}
        <div
          className={cn(
            "relative shrink-0 overflow-hidden bg-[#06102A] shadow-sm ring-1 ring-[var(--line)]",
            aspect === "portrait"
              ? "mx-auto aspect-[0.76] w-24 rounded-full sm:mx-0"
              : "aspect-[16/10] w-full rounded-lg sm:w-44"
          )}
        >
          {isVideo ? (
            <video
              key={value}
              src={value}
              autoPlay
              loop
              muted
              playsInline
              className="size-full object-cover"
            />
          ) : (
            <img
              src={value}
              alt={label}
              className="size-full object-cover"
            />
          )}
          {processing && (
            <div className="absolute inset-0 grid place-items-center bg-[#06102A]/70 text-xs font-semibold text-white backdrop-blur-xs">
              Optimizing…
            </div>
          )}
        </div>

        {/* Upload Actions */}
        <div className="flex-1 space-y-2.5">
          <div>
            <p className="text-sm font-semibold text-[var(--ink)]">
              {dragging
                ? "Drop file to upload"
                : "Drag & drop, paste, or choose a file"}
            </p>
            <p className="mt-0.5 text-xs text-[var(--ink-mute)]">
              {allowVideoOrGif
                ? "JPG, PNG, WebP (auto-compressed), animated GIF, or MP4/WebM clip (up to 3 MB, or paste URL)."
                : "JPG, PNG, WebP (auto-optimized), or animated GIF (up to 3 MB, or paste directly)."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={inputId}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#1446F0] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0D36C4]"
            >
              <Upload className="size-3.5" strokeWidth={2} />
              <span>{processing ? "Uploading…" : "Browse file"}</span>
              <input
                ref={fileRef}
                id={inputId}
                type="file"
                accept={
                  allowVideoOrGif
                    ? "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm"
                    : "image/png,image/jpeg,image/webp,image/gif"
                }
                className="sr-only"
                onChange={(e) => void handleFile(e.target.files?.[0])}
              />
            </label>

            <button
              type="button"
              onClick={() => {
                setUrlDraft(isDataUrl ? "" : value);
                setShowUrlField((s) => !s);
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
            >
              <Link2 className="size-3.5" />
              <span>Paste URL</span>
            </button>

            {defaultUrl && value !== defaultUrl && (
              <button
                type="button"
                onClick={() => {
                  onChange(defaultUrl);
                  setMetaText(null);
                  toast.success("Restored default artwork — save to publish");
                }}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-[var(--ink-mute)] transition-colors hover:bg-[var(--card)] hover:text-[var(--ink)]"
              >
                <RotateCcw className="size-3.5" />
                <span>Default</span>
              </button>
            )}
          </div>

          {isDataUrl && (
            <p className="text-[11px] font-medium text-[var(--accent-ink)]">
              Stored directly in Neon CMS database
            </p>
          )}
        </div>
      </div>

      {/* Optional Direct URL Editor */}
      {showUrlField && (
        <div className="flex gap-2">
          <input
            type="text"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyUrl();
              }
            }}
            placeholder="https://... or /images/..."
            className="min-h-10 flex-1 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-mute)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="button"
            onClick={applyUrl}
            className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-[#1446F0] px-3.5 text-xs font-semibold text-white hover:bg-[#0D36C4]"
          >
            <Check className="size-3.5" />
            <span>Apply</span>
          </button>
        </div>
      )}

      {/* Quick Presets Strip */}
      {presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-[var(--ink-mute)]">
            Quick presets:
          </span>
          {presets.map((preset) => {
            const selected = value === preset.url;
            return (
              <button
                key={preset.url}
                type="button"
                onClick={() => {
                  onChange(preset.url);
                  setMetaText(null);
                  toast.success(`Selected "${preset.label}" — save to publish`);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  selected
                    ? "border-[#1446F0] bg-[#1446F0] text-white"
                    : "border-[var(--line)] bg-[var(--card)] text-[var(--ink-soft)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]"
                )}
              >
                <span>{preset.label}</span>
                {preset.badge && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.2 text-[10px]",
                      selected
                        ? "bg-white/20 text-white"
                        : "bg-[var(--accent)]/12 text-[var(--accent-ink)]"
                    )}
                  >
                    {preset.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
