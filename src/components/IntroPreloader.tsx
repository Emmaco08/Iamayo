"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const BOTTOM_WORD = ["O", "N", "C", "H", "A", "I", "N"];
const MIDDLE_WORD = ["i", "a", "m", "Å", "y", "o"];
const TOP_KICKER = [
  { char: "W", rotate: -9, x: "-4%", y: "4%" },
  { char: "E", rotate: 6, x: "2%", y: "-6%" },
  { char: "B", rotate: -5, x: "0%", y: "2%" },
  { char: "3", rotate: 11, x: "4%", y: "10%" },
];

export function IntroPreloader({ onFinish }: { onFinish: () => void }) {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (reduce) {
      setVisible(false);
      onFinish();
      return;
    }

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      setVisible(false);
      document.documentElement.style.overflow = prevOverflow;
      onFinish();
    }, 3150);

    return () => {
      window.clearTimeout(timer);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [reduce, onFinish]);

  function handleSkip() {
    setVisible(false);
    document.documentElement.style.overflow = "";
    onFinish();
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-label="Loading Ayo portfolio"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: "-4%",
            transition: { duration: 0.58, ease: EASE_OUT },
          }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center overflow-hidden bg-[#F5F8FF] px-4 text-[#06102A] select-none"
        >
          {/* Subtle drafting ambient wash */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_52%,rgba(20,70,240,0.08)_0%,rgba(245,248,255,0)_74%)]"
          />

          {/* Stacked Dual Conveyor Physics Typography Stage (Yanndo-inspired) */}
          <div className="relative z-10 flex w-full max-w-[74rem] flex-col items-center">
            {/* Upper tier: playful tilted WEB3 resting cleanly above iamÅyo */}
            <div className="relative flex flex-col items-center">
              {/* Small stacked kicker letters dropping onto iamÅyo */}
              <div
                className="relative z-20 mb-1.5 flex items-end justify-center gap-[0.18em] font-display text-[clamp(1.5rem,4.2vw,3.6rem)] font-bold tracking-[-0.02em] text-[#06102A] md:mb-2"
                aria-hidden
              >
                {TOP_KICKER.map((item, i) => (
                  <motion.span
                    key={`${item.char}-${i}`}
                    className="inline-block origin-bottom will-change-transform"
                    initial={{ y: "-62vh", opacity: 0, rotate: item.rotate * 2 }}
                    animate={{
                      y: ["-62vh", "0%", "-14%", "0%"],
                      opacity: [0, 1, 1, 1],
                      rotate: [
                        item.rotate * 2,
                        item.rotate * 0.4,
                        item.rotate * 1.35,
                        item.rotate,
                      ],
                    }}
                    transition={{
                      duration: 0.72,
                      delay: 1.58 + i * 0.075,
                      times: [0, 0.56, 0.78, 1],
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ translateX: item.x, translateY: item.y }}
                  >
                    {item.char}
                  </motion.span>
                ))}
              </div>

              {/* Middle word: iamÅyo dropping onto the upper dotted pill track */}
              <div
                className="relative z-10 flex items-baseline justify-center font-display text-[clamp(3.3rem,12.5vw,10.8rem)] font-black leading-[0.84] tracking-[-0.055em] text-[#1446F0]"
                aria-hidden
              >
                {MIDDLE_WORD.map((char, i) => {
                  const bounceTilt = i % 2 === 0 ? -7 : 6;
                  return (
                    <motion.span
                      key={`${char}-${i}`}
                      className="inline-block origin-bottom will-change-transform"
                      initial={{ y: "-78vh", opacity: 0, rotate: bounceTilt }}
                      animate={{
                        y: ["-78vh", "0%", "-11%", "0%"],
                        opacity: [0, 1, 1, 1],
                        rotate: [bounceTilt, -bounceTilt * 0.35, bounceTilt * 0.2, 0],
                      }}
                      transition={{
                        duration: 0.72,
                        delay: 1.08 + i * 0.055,
                        times: [0, 0.56, 0.78, 1],
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {char}
                    </motion.span>
                  );
                })}
              </div>

              {/* Upper dotted conveyor track (narrower than bottom track) */}
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.44, delay: 0.94, ease: EASE_OUT }}
                className="conveyor-track mt-1.5 h-[11px] w-[78vw] max-w-[54rem] origin-center md:h-[13px]"
              >
                <div className="conveyor-dots size-full" />
              </motion.div>
            </div>

            {/* Lower tier: giant ONCHAIN letters dropping & physics-bouncing on bottom track */}
            <div className="relative mt-2 flex w-full flex-col items-center md:mt-3">
              <div
                className="flex items-baseline justify-center font-display text-[clamp(3.2rem,13.5vw,11.6rem)] font-black leading-[0.82] tracking-[-0.055em] text-[#06102A]"
                aria-hidden
              >
                {BOTTOM_WORD.map((char, i) => {
                  const tilt = (i % 2 === 0 ? -1 : 1) * (4 + (i % 3) * 2.5);
                  return (
                    <motion.span
                      key={`${char}-${i}`}
                      className="inline-block origin-bottom will-change-transform"
                      initial={{ y: "-85vh", opacity: 0, rotate: tilt * 1.4 }}
                      animate={{
                        y: ["-85vh", "0%", "-14%", "0%"],
                        opacity: [0, 1, 1, 1],
                        rotate: [tilt * 1.4, -tilt * 0.4, tilt * 0.35, 0],
                      }}
                      transition={{
                        duration: 0.85,
                        delay: 0.34 + i * 0.06,
                        times: [0, 0.54, 0.78, 1],
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {char}
                    </motion.span>
                  );
                })}
              </div>

              {/* Lower full-width dotted conveyor track */}
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.52, delay: 0.05, ease: EASE_OUT }}
                className="conveyor-track mt-2 h-[12px] w-[92vw] max-w-[68rem] origin-left md:h-[14px]"
              >
                <div className="conveyor-dots size-full" />
              </motion.div>
            </div>
          </div>

          {/* Discreet Skip button (inspired by D.A.D opening) */}
          <motion.button
            type="button"
            onClick={handleSkip}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="fixed bottom-6 right-6 z-20 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#06102A]/16 bg-white/80 px-4 py-1.5 text-[0.8125rem] font-semibold text-[#06102A]/75 backdrop-blur-md transition-colors hover:border-[#1446F0] hover:text-[#1446F0]"
          >
            <span>Skip</span>
            <span aria-hidden>→</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
