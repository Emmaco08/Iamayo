import React from "react";

function splitSignature(label: string): { prefix: string; core: string } {
  const trimmed = label.trim() || "iamÅyo";
  const match = trimmed.match(/^(iam)(.+)$/i);
  if (match) {
    return { prefix: match[1].toLowerCase(), core: match[2] };
  }
  return { prefix: "", core: trimmed };
}

export function BrandWordmark({
  label = "iamÅyo",
  inverted = false,
}: {
  label?: string;
  inverted?: boolean;
}) {
  const { prefix, core } = splitSignature(label);

  return (
    <span className="group inline-flex items-center gap-2.5 select-none">
      {/* Geometric Å Monogram Emblem */}
      <span
        className={`relative grid size-9 shrink-0 place-items-center rounded-[11px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 ${
          inverted
            ? "bg-white text-[var(--accent)] shadow-[0_8px_22px_-8px_rgba(6,16,42,0.45)]"
            : "bg-[var(--accent)] text-white shadow-[0_8px_20px_-8px_rgba(20,70,240,0.45)]"
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="size-[19px]" fill="none">
          {/* Nordic / Onchain Halo Ring */}
          <circle
            cx="12"
            cy="4.6"
            r="1.65"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          {/* Architectural A-Delta Frame */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 8L19 20.5H15.35L14.05 17.9H9.95L8.65 20.5H5L12 8ZM10.95 15.1H13.05L12 12.85L10.95 15.1Z"
            fill="currentColor"
          />
        </svg>
      </span>

      {/* Two-tone Custom Logotype */}
      <span
        className={`inline-flex items-baseline text-[1.22rem] leading-none ${
          inverted ? "text-white" : "text-[var(--ink)]"
        }`}
      >
        {prefix && (
          <span
            className={`font-medium tracking-[-0.02em] ${
              inverted ? "text-white/75" : "text-[var(--ink-soft)]"
            }`}
          >
            {prefix}
          </span>
        )}
        <span className="font-display font-black tracking-[-0.04em]">
          {core}
        </span>
        <span
          aria-hidden="true"
          className={`ml-0.5 inline-block size-1.5 rounded-full ${
            inverted ? "bg-white/80" : "bg-[var(--accent)]"
          }`}
        />
      </span>
    </span>
  );
}

export function MenuTriggerButton({
  onClick,
  tone = "light",
  expanded = false,
  controlsId = "site-menu-drawer",
}: {
  onClick: () => void;
  tone?: "light" | "dark";
  expanded?: boolean;
  controlsId?: string;
}) {
  const isLight = tone === "light";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open navigation menu"
      aria-expanded={expanded}
      aria-controls={controlsId}
      className={`group inline-flex h-11 items-center gap-2.5 rounded-full pl-4 pr-1.5 text-[0.9375rem] font-semibold tracking-[-0.01em] transition-[background-color,color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
        isLight
          ? "bg-white/14 text-white ring-1 ring-white/25 backdrop-blur-md hover:bg-white hover:text-[var(--accent)]"
          : "bg-[var(--navy)] text-white shadow-[0_8px_24px_-10px_rgba(6,16,42,0.45)] hover:bg-[var(--accent)]"
      }`}
    >
      <span>Menu</span>
      <span
        aria-hidden="true"
        className={`grid size-8 place-items-center rounded-full transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isLight
            ? "bg-white text-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white"
            : "bg-white/14 text-white group-hover:bg-white group-hover:text-[var(--accent)]"
        }`}
      >
        <svg viewBox="0 0 18 18" className="size-4" fill="none">
          <line
            x1="3.25"
            y1="6.25"
            x2="14.75"
            y2="6.25"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[1px]"
          />
          <line
            x1="3.25"
            y1="11.75"
            x2="10.5"
            y2="11.75"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[2px]"
          />
          <circle
            cx="13.6"
            cy="11.75"
            r="1.2"
            fill="currentColor"
            className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-[9.5px]"
          />
        </svg>
      </span>
    </button>
  );
}

export const SignatureLogo = BrandWordmark;
