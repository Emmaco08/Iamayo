import React from "react";

export function SignatureLogo({
  label = "iamÅyo",
  className = "h-8 w-auto",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 116 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M12 33C17 20 26 8 33 7C37 6.5 34 22 30 33C29 36 33 25 41 21C46 18.5 47 26 45 31C44 33 50 23 56 20C60 18 61 25 60 30C59.5 32.5 64 25 71 21C76 18.5 76 28 74 33C73 35.5 77 37 83 28C88 21 94 17 98 20C102 23 99 31 92 31C87 31 87 24 93 21C98 18.5 104 20 109 24"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="33" cy="3.5" r="2" fill="var(--accent)" />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
