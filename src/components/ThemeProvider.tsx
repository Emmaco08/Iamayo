"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getContrastText } from "@/lib/utils";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  children,
  defaultTheme = "light",
  accentLight = "#1F67F1",
  accentDark = "#E0F11F",
}: {
  children: React.ReactNode;
  defaultTheme?: Theme;
  accentLight?: string;
  accentDark?: string;
}) {
  const [theme, setThemeState] = useState<Theme>(defaultTheme);

  useEffect(() => {
    const stored = window.localStorage.getItem("iamayo-theme");
    if (stored === "light" || stored === "dark") {
      setThemeState(stored);
    } else {
      setThemeState(defaultTheme);
    }
  }, [defaultTheme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    const accent = theme === "dark" ? accentDark : accentLight;
    root.style.setProperty("--accent", accent);
    root.style.setProperty("--accent-fg", getContrastText(accent));
  }, [theme, accentLight, accentDark]);

  const setTheme = (next: Theme) => {
    setThemeState(next);
    window.localStorage.setItem("iamayo-theme", next);
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
