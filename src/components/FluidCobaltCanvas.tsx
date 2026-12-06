"use client";

import React, { useEffect, useRef } from "react";

/**
 * Lightweight 60fps interactive cobalt silk-ribbon Canvas 2D backdrop.
 * Reacts smoothly to pointer position, pauses off-screen and under prefers-reduced-motion.
 */
export function FluidCobaltCanvas({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;

    const pointer = { x: 0.65, y: 0.4, tx: 0.65, ty: 0.4 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointer.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        pointer.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const drawFrame = (time: number) => {
      const t = time * 0.00038;
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      // Luminous cobalt atmospheric veil following pointer softly
      const gx = width * (0.25 + pointer.x * 0.55);
      const gy = height * (0.18 + pointer.y * 0.52);
      const rad = Math.max(width, height) * 0.55;
      const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, rad);
      grad.addColorStop(0, "rgba(0, 71, 255, 0.11)");
      grad.addColorStop(0.45, "rgba(0, 71, 255, 0.04)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Sculptural architectural cobalt contour ribbons
      const ribbonCount = 5;
      for (let r = 0; r < ribbonCount; r++) {
        ctx.beginPath();
        const baseY = height * (0.28 + r * 0.13);
        const amp = 26 + r * 12;
        const freq = 0.0024 + r * 0.00045;
        const phase = t * (1.2 + r * 0.22) + pointer.x * 1.4;

        for (let x = -20; x <= width + 20; x += 24) {
          const wave =
            Math.sin(x * freq + phase) * amp +
            Math.cos(x * freq * 0.6 - phase * 0.7) * (amp * 0.45) +
            (pointer.y - 0.5) * 34;
          const y = baseY + wave;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle =
          r % 2 === 0
            ? "rgba(0, 71, 255, 0.14)"
            : "rgba(4, 13, 38, 0.055)";
        ctx.lineWidth = r === 2 ? 1.5 : 1;
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      if (isVisible) {
        drawFrame(now);
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    drawFrame(1200);
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
