import React from "react";

export function BrandWordmark({
  label = "iamÅyo",
  inverted = false,
}: {
  label?: string;
  inverted?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`relative flex h-8 w-8 items-center justify-center rounded-[10px] ${
          inverted ? "bg-white text-[var(--accent)]" : "bg-[var(--accent)] text-white"
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
          <path
            d="M12 3.5L19.5 19.5H15.6L14.1 16H9.9L8.4 19.5H4.5L12 3.5ZM11.1 12.8H12.9L12 10.2L11.1 12.8Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span
        className={`font-display text-[1.25rem] font-extrabold tracking-[-0.03em] ${
          inverted ? "text-white" : "text-[var(--ink)]"
        }`}
      >
        {label}
      </span>
    </span>
  );
}

export const SignatureLogo = BrandWordmark;
