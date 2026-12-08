"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_DROP = [0.55, 0.02, 0.92, 0.42] as const;

const BOTTOM_WORD = ["O", "N", "C", "H", "A", "I", "N"];
const MIDDLE_WORD = ["i", "a", "m", "Å", "y", "o"];
const TOP_KICKER = [
  { char: "W", rotate: -8, x: "-4%", y: "4%" },
  { char: "E", rotate: 6, x: "1%", y: "-5%" },
  { char: "B", rotate: -5, x: "0%", y: "2%" },
  { char: "3", rotate: 10, x: "4%", y: "6%" },
];

type Phase = "build" | "open" | "done";

export function IntroPreloader({ onFinish }: { onFinish: () => void }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("build");

  useEffect(() => {
    if (reduce) {
      setPhase("done");
      onFinish();
      return;
    }

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    // Beat 1–4 (0s -> 2.48s): bottom split belt expands -> ONCHAIN drops -> upper slab drops -> iamÅyo & WEB3 drop cleanly into stack
    // Beat 5 (2.48s -> 3.38s): bottom belt splits at dead center into hinged trapdoor flaps swinging downward while each stacked tier cascades straight down through the gap!
    const openTimer = window.setTimeout(() => {
      setPhase("open");
    }, 2480);

    // Beat 6 (3.38s): lockup has fallen cleanly off bottom edge -> dissolve overlay into Hero & trigger 60fps portrait head-raise
    const doneTimer = window.setTimeout(() => {
      setPhase("done");
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      onFinish();
    }, 3380);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(doneTimer);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [reduce, onFinish]);

  function handleSkip() {
    setPhase("done");
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    onFinish();
  }

  const isOpening = phase === "open";

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          role="status"
          aria-label="Loading Ayo portfolio"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.45, ease: EASE_OUT },
          }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center overflow-hidden bg-[#F5F8FF] px-4 text-[#06102A] select-none"
        >
          {/* Subtle studio radial wash */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(58%_48%_at_50%_52%,rgba(20,70,240,0.08)_0%,rgba(245,248,255,0)_74%)]"
          />

          {/* Stage: 3-tier stacked typographic lockup resting above hinged split trapdoor belt */}
          <div className="relative z-10 flex w-full max-w-[74rem] flex-col items-center">
            {/* Tier 3: WEB3 small playful kicker — drops last through trapdoor */}
            <motion.div
              animate={
                isOpening
                  ? { y: "115vh", rotate: -4, opacity: 0.9 }
                  : { y: "0vh", rotate: 0, opacity: 1 }
              }
              transition={{
                duration: 0.72,
                delay: isOpening ? 0.18 : 0,
                ease: EASE_DROP,
              }}
              className="relative z-20 mb-3 flex items-end justify-center gap-[0.2em] font-display text-[clamp(1.4rem,3.6vw,3.15rem)] font-bold tracking-[-0.02em] text-[#06102A] will-change-transform md:mb-4"
              aria-hidden
            >
              {TOP_KICKER.map((item, i) => (
                <motion.span
                  key={`${item.char}-${i}`}
                  className="inline-block origin-bottom will-change-transform"
                  initial={{ y: "-62vh", opacity: 0, rotate: item.rotate * 2 }}
                  animate={{
                    y: ["-62vh", "0%", "-12%", "0%"],
                    opacity: [0, 1, 1, 1],
                    rotate: [
                      item.rotate * 2,
                      item.rotate * 0.4,
                      item.rotate * 1.3,
                      item.rotate,
                    ],
                  }}
                  transition={{
                    duration: 0.62,
                    delay: 1.5 + i * 0.065,
                    times: [0, 0.56, 0.78, 1],
                    ease: EASE_OUT,
                  }}
                  style={{ translateX: item.x, translateY: item.y }}
                >
                  {item.char}
                </motion.span>
              ))}
            </motion.div>

            {/* Tier 2: iamÅyo — crisp descender clearance above upper dotted bar */}
            <motion.div
              animate={
                isOpening
                  ? { y: "112vh", rotate: 2 }
                  : { y: "0vh", rotate: 0 }
              }
              transition={{
                duration: 0.72,
                delay: isOpening ? 0.13 : 0,
                ease: EASE_DROP,
              }}
              className="relative z-10 flex items-baseline justify-center pb-[0.14em] font-display text-[clamp(3.1rem,11.2vw,9.8rem)] font-black leading-[0.88] tracking-[-0.05em] text-[#1446F0] will-change-transform"
              aria-hidden
            >
              {MIDDLE_WORD.map((char, i) => {
                const tilt = i % 2 === 0 ? -7 : 6;
                return (
                  <motion.span
                    key={`${char}-${i}`}
                    className="inline-block origin-bottom will-change-transform"
                    initial={{ y: "-78vh", opacity: 0, rotate: tilt }}
                    animate={{
                      y: ["-78vh", "0%", "-10%", "0%"],
                      opacity: [0, 1, 1, 1],
                      rotate: [tilt, -tilt * 0.3, tilt * 0.18, 0],
                    }}
                    transition={{
                      duration: 0.64,
                      delay: 1.06 + i * 0.05,
                      times: [0, 0.56, 0.78, 1],
                      ease: EASE_OUT,
                    }}
                  >
                    {char}
                  </motion.span>
                );
              })}
            </motion.div>

            {/* Upper Divider Slab (.islab) — drops onto ONCHAIN, then chases it down through trapdoor */}
            <motion.div
              animate={
                isOpening
                  ? { y: "110vh", rotate: -2 }
                  : { y: "0vh", rotate: 0 }
              }
              transition={{
                duration: 0.7,
                delay: isOpening ? 0.09 : 0,
                ease: EASE_DROP,
              }}
              className="relative z-10 mt-1.5 will-change-transform md:mt-2.5"
            >
              <motion.div
                initial={{ y: "-68vh", opacity: 0 }}
                animate={{
                  y: ["-68vh", "0%", "-6%", "0%"],
                  opacity: [0, 1, 1, 1],
                }}
                transition={{
                  duration: 0.52,
                  delay: 0.82,
                  times: [0, 0.62, 0.82, 1],
                  ease: EASE_OUT,
                }}
                className="conveyor-track h-[11px] w-[76vw] max-w-[52rem] md:h-[13px]"
              >
                <div className="conveyor-dots size-full" />
              </motion.div>
            </motion.div>

            {/* Tier 1: Giant ONCHAIN — drops FIRST straight down as the trapdoor swings open */}
            <motion.div
              animate={
                isOpening
                  ? { y: "108vh", rotate: 1.5 }
                  : { y: "0vh", rotate: 0 }
              }
              transition={{
                duration: 0.68,
                delay: isOpening ? 0.04 : 0,
                ease: EASE_DROP,
              }}
              className="mt-2 flex items-baseline justify-center font-display text-[clamp(3rem,12.5vw,10.8rem)] font-black leading-[0.84] tracking-[-0.055em] text-[#06102A] will-change-transform md:mt-2.5"
              aria-hidden
            >
              {BOTTOM_WORD.map((char, i) => {
                const tilt = (i % 2 === 0 ? -1 : 1) * (4 + (i % 3) * 2);
                return (
                  <motion.span
                    key={`${char}-${i}`}
                    className="inline-block origin-bottom will-change-transform"
                    initial={{ y: "-82vh", opacity: 0, rotate: tilt * 1.3 }}
                    animate={{
                      y: ["-82vh", "0%", "-12%", "0%"],
                      opacity: [0, 1, 1, 1],
                      rotate: [tilt * 1.3, -tilt * 0.35, tilt * 0.25, 0],
                    }}
                    transition={{
                      duration: 0.68,
                      delay: 0.28 + i * 0.048,
                      times: [0, 0.56, 0.78, 1],
                      ease: EASE_OUT,
                    }}
                  >
                    {char}
                  </motion.span>
                );
              })}
            </motion.div>

            {/* Hinged Split Bottom Trapdoor Belt (.ibelt -> .ih.l + .ih.r) */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.42, delay: 0.04, ease: EASE_OUT }}
              className="relative z-10 mt-2.5 flex h-[12px] w-[92vw] max-w-[66rem] origin-left items-center md:mt-3 md:h-[14px]"
            >
              {/* Left Trapdoor Half — hinged at outer left tip (0 50%), swings clockwise downward */}
              <motion.div
                style={{ transformOrigin: "0% 50%" }}
                animate={
                  isOpening
                    ? { rotate: [0, 102, 92, 95] }
                    : { rotate: 0 }
                }
                transition={{
                  duration: 0.66,
                  times: [0, 0.46, 0.78, 1],
                  ease: [0.34, 1.35, 0.64, 1],
                }}
                className="trapdoor-half-left relative h-full w-1/2 will-change-transform"
              >
                <div className="conveyor-dots size-full" />
              </motion.div>

              {/* Right Trapdoor Half — hinged at outer right tip (100% 50%), swings counter-clockwise downward */}
              <motion.div
                style={{ transformOrigin: "100% 50%" }}
                animate={
                  isOpening
                    ? { rotate: [0, -102, -92, -95] }
                    : { rotate: 0 }
                }
                transition={{
                  duration: 0.66,
                  times: [0, 0.46, 0.78, 1],
                  ease: [0.34, 1.35, 0.64, 1],
                }}
                className="trapdoor-half-right relative h-full w-1/2 will-change-transform"
              >
                <div className="conveyor-dots size-full" />
              </motion.div>
            </motion.div>
          </div>

          {/* Discreet Skip button */}
          <motion.button
            type="button"
            onClick={handleSkip}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.35 }}
            className="fixed bottom-6 right-6 z-30 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#06102A]/16 bg-white/85 px-4 py-1.5 text-[0.8125rem] font-semibold text-[#06102A]/75 shadow-xs transition-colors hover:border-[#1446F0] hover:text-[#1446F0]"
          >
            <span>Skip</span>
            <span aria-hidden>→</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
