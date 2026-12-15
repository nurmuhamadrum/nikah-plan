"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

export interface AccentPhrase {
  text: string;
  color: string;
}

/**
 * Splits a headline into words and reveals each word through a vertical mask
 * without clipping descenders (g, y, p, q). Falls back to static text under
 * prefers-reduced-motion.
 */
export function MaskedWordReveal({
  text,
  startDelay = 0.04,
}: {
  text: string;
  startDelay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.trim().split(/\s+/).filter(Boolean);

  if (prefersReducedMotion) {
    return <>{text}</>;
  }

  return (
    <>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: "105%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{
              duration: 0.52,
              delay: startDelay + idx * 0.055,
              ease: EASE,
            }}
          >
            {word}
          </motion.span>
          {idx < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </>
  );
}

/**
 * Cycles through color-coded accent phrases with a smooth vertical blur-slide
 * and draws a matching curved SVG underline beneath each active phrase.
 */
export function RotatingAccentText({
  phrases,
  intervalMs = 3200,
  initialDelay = 0.35,
}: {
  phrases: AccentPhrase[];
  intervalMs?: number;
  initialDelay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [hasRotated, setHasRotated] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || phrases.length <= 1) return;
    const timer = window.setInterval(() => {
      setHasRotated(true);
      setIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, phrases.length, intervalMs]);

  const active = phrases[index] ?? phrases[0];
  if (!active) return null;

  if (prefersReducedMotion) {
    return (
      <span
        className="relative inline-block align-bottom"
        style={{ color: active.color }}
      >
        {active.text}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 12"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-1.5 left-0 h-[9px] w-full overflow-visible"
        >
          <path
            d="M2 9.5 C 55 2.5, 165 2.5, 218 8.5"
            fill="none"
            stroke={active.color}
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.45"
          />
        </svg>
      </span>
    );
  }

  const enterDelay = hasRotated ? 0 : initialDelay;

  return (
    <span className="relative inline-block align-bottom">
      <AnimatePresence mode="wait">
        <motion.span
          key={`${active.text}-${index}`}
          initial={{ opacity: 0, y: "38%", filter: "blur(4px)" }}
          animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
          exit={{ opacity: 0, y: "-38%", filter: "blur(4px)" }}
          transition={{ duration: 0.45, delay: enterDelay, ease: EASE }}
          className="relative inline-block will-change-transform"
          style={{ color: active.color }}
        >
          {active.text}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 12"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-1.5 left-0 h-[9px] w-full overflow-visible"
          >
            <motion.path
              d="M2 9.5 C 55 2.5, 165 2.5, 218 8.5"
              fill="none"
              stroke={active.color}
              strokeWidth="3.2"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.5 }}
              transition={{
                duration: 0.55,
                delay: enterDelay + 0.14,
                ease: EASE,
              }}
            />
          </svg>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
