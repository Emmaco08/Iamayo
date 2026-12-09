"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { motion, useReducedMotion } from "motion/react";

export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "color-scheme";

type ThemeContextValue = {
  theme: ResolvedTheme;
  mounted: boolean;
  toggleTheme: (e?: MouseEvent<HTMLElement>, explicit?: ResolvedTheme) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  mounted: false,
  toggleTheme: () => {},
});

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredOverride(): ResolvedTheme | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "dark" || v === "light" ? v : null;
  } catch {
    return null;
  }
}

function writeThemeToDom(resolved: ResolvedTheme, override: ResolvedTheme | null) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = resolved;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = override ?? "light dark";
  }
}

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ResolvedTheme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const sync = () => {
      const override = readStoredOverride();
      const resolved = override ?? getSystemTheme();
      writeThemeToDom(resolved, override);
      setTheme(resolved);
    };

    sync();
    setMounted(true);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onMediaChange = () => {
      // Only react to OS changes when user has not pinned a literal override
      if (readStoredOverride() === null) {
        const next = getSystemTheme();
        writeThemeToDom(next, null);
        setTheme(next);
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) sync();
    };

    mq.addEventListener("change", onMediaChange);
    window.addEventListener("storage", onStorage);
    return () => {
      mq.removeEventListener("change", onMediaChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggleTheme = useCallback(
    (e?: MouseEvent<HTMLElement>, explicit?: ResolvedTheme) => {
      const target: ResolvedTheme =
        explicit ?? (theme === "dark" ? "light" : "dark");
      if (explicit && explicit === theme) return;

      const sys = getSystemTheme();
      const nextOverride: ResolvedTheme | null = target === sys ? null : target;

      const persistAndApply = () => {
        try {
          if (nextOverride) localStorage.setItem(STORAGE_KEY, nextOverride);
          else localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Storage disabled; still apply live theme
        }
        writeThemeToDom(target, nextOverride);
        setTheme(target);
      };

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const doc = document as ViewTransitionDoc;
      if (!doc.startViewTransition || prefersReduced) {
        if (!prefersReduced) {
          document.documentElement.classList.add("theme-crossfade");
          persistAndApply();
          window.setTimeout(() => {
            document.documentElement.classList.remove("theme-crossfade");
          }, 560);
        } else {
          persistAndApply();
        }
        return;
      }

      // Compute radial eclipse ripple center straight from clicked toggle button
      let x = window.innerWidth / 2;
      let y = 36;
      if (e?.currentTarget) {
        const rect = e.currentTarget.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      } else if (e && (e.clientX || e.clientY)) {
        x = e.clientX;
        y = e.clientY;
      }
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      document.documentElement.dataset.themeTransition = "ripple";
      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          persistAndApply();
        });
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            [
              {
                clipPath: `circle(0px at ${x}px ${y}px)`,
                opacity: 0.62,
                offset: 0,
              },
              {
                clipPath: `circle(${Math.round(endRadius * 0.24)}px at ${x}px ${y}px)`,
                opacity: 1,
                offset: 0.22,
              },
              {
                clipPath: `circle(${endRadius}px at ${x}px ${y}px)`,
                opacity: 1,
                offset: 1,
              },
            ],
            {
              duration: 760,
              easing: "cubic-bezier(0.65, 0, 0.35, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );

          document.documentElement.animate(
            [
              { opacity: 1 },
              { opacity: 0.9 },
            ],
            {
              duration: 760,
              easing: "cubic-bezier(0.65, 0, 0.35, 1)",
              pseudoElement: "::view-transition-old(root)",
            }
          );
        })
        .catch(() => {});

      transition.finished
        .catch(() => {})
        .finally(() => {
          delete document.documentElement.dataset.themeTransition;
        });
    },
    [theme]
  );

  return (
    <ThemeContext.Provider value={{ theme, mounted, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

/* ================================================================== */
/* Morphing Eclipse Sun <-> Moon SVG Icon                              */
/* ================================================================== */

function EclipseThemeIcon({ isDark }: { isDark: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-[18px] overflow-visible"
    >
      {/* Sun rays fade & rotate smoothly away as moon eclipse settles */}
      <g
        style={{
          transformOrigin: "12px 12px",
          transform: isDark ? "rotate(-45deg) scale(0.45)" : "rotate(0deg) scale(1)",
          opacity: isDark ? 0 : 1,
          transition:
            "transform 0.42s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease",
        }}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <line x1="12" y1="2.2" x2="12" y2="4.4" />
        <line x1="12" y1="19.6" x2="12" y2="21.8" />
        <line x1="2.2" y1="12" x2="4.4" y2="12" />
        <line x1="19.6" y1="12" x2="21.8" y2="12" />
        <line x1="5.07" y1="5.07" x2="6.63" y2="6.63" />
        <line x1="17.37" y1="17.37" x2="18.93" y2="18.93" />
        <line x1="18.93" y1="5.07" x2="17.37" y2="6.63" />
        <line x1="6.63" y1="17.37" x2="5.07" y2="18.93" />
      </g>

      {/* Sun core / crescent moon orb */}
      <g
        style={{
          transformOrigin: "12px 12px",
          transform: isDark ? "rotate(-18deg) scale(1.12)" : "rotate(0deg) scale(1)",
          transition: "transform 0.48s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {isDark ? (
          <path
            d="M19.2 14.6A7.6 7.6 0 0 1 9.4 4.8a7.8 7.8 0 1 0 9.8 9.8Z"
            fill="currentColor"
          />
        ) : (
          <circle cx="12" cy="12" r="4.6" fill="currentColor" />
        )}
      </g>
    </svg>
  );
}

/* ================================================================== */
/* Compact Circular Theme Toggle Button (Hero Bar, Docked Bar, Mobile) */
/* ================================================================== */

export function ThemeToggleButton({
  tone = "light",
}: {
  tone?: "light" | "adaptive";
}) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted ? theme === "dark" : false;

  const cls =
    tone === "light"
      ? "border-white/28 bg-white/10 text-white hover:border-white/55 hover:bg-white/20 focus-visible:outline-white"
      : isDark
        ? "border-[#84AEFF]/25 bg-white/[0.07] text-[#CFE0FF] hover:border-[#6BA1FF]/60 hover:bg-[#1446F0] hover:text-white focus-visible:outline-[#6BA1FF]"
        : "border-[#06102A]/14 bg-[#F3F6FE] text-[#06102A] hover:border-[#1446F0]/45 hover:bg-[#1446F0] hover:text-white focus-visible:outline-[#1446F0]";

  return (
    <button
      type="button"
      onClick={(e) => toggleTheme(e)}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.94] focus-visible:outline-2 ${cls}`}
    >
      <EclipseThemeIcon isDark={isDark} />
    </button>
  );
}

/* ================================================================== */
/* Tactile Segmented Light / Dark Switch (Inside Redesigned Menu)      */
/* ================================================================== */

export function ThemeSegmentedSwitch() {
  const { theme, mounted, toggleTheme } = useTheme();
  const reduce = useReducedMotion();
  const isDark = mounted ? theme === "dark" : false;

  return (
    <div
      role="group"
      aria-label="Color theme"
      className={`inline-flex items-center rounded-full border p-1 ${
        isDark
          ? "border-white/16 bg-white/[0.06]"
          : "border-[#06102A]/12 bg-white/80 shadow-xs"
      }`}
    >
      {(["light", "dark"] as const).map((mode) => {
        const active = (isDark ? "dark" : "light") === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={(e) => toggleTheme(e, mode)}
            aria-pressed={active}
            className={`relative inline-flex min-h-8 items-center gap-1.5 rounded-full px-3.5 text-[0.76rem] font-bold tracking-[0.06em] uppercase transition-colors duration-200 ${
              active
                ? "text-white"
                : isDark
                  ? "text-white/62 hover:text-white"
                  : "text-[#435274] hover:text-[#06102A]"
            }`}
          >
            {active && (
              <motion.span
                layoutId="menu-theme-pill"
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 380, damping: 32 }
                }
                className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0F38D6] via-[#1446F0] to-[#3E7BFF] shadow-[0_6px_16px_-4px_rgba(20,70,240,0.65)]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {mode === "light" ? "Light" : "Dark"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
