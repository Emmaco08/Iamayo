import React from "react";

export function SparkIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 1C17.2 10.6 21.4 14.8 31 16C21.4 17.2 17.2 21.4 16 31C14.8 21.4 10.6 17.2 1 16C10.6 14.8 14.8 10.6 16 1Z" />
    </svg>
  );
}
