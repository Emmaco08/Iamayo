"use client";

import React, { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { getContrastText } from "@/lib/utils";

export function BrandAccentProvider({
  children,
  accentColor = "#0F52EE",
}: {
  children: React.ReactNode;
  accentColor?: string;
}) {
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent", accentColor);
    root.style.setProperty("--accent-fg", getContrastText(accentColor));
  }, [accentColor]);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
