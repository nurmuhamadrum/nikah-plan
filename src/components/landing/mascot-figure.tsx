"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface MascotFigureProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  imageClassName?: string;
  speech?: string;
  tone?: "light" | "dark";
  speechAlign?: "center" | "left" | "right";
  float?: boolean;
  dropShadow?: boolean;
  priority?: boolean;
}

/**
 * Reusable animated NikahPlan mascot figure with optional monday.com speech bubble.
 * Uses GPU-only transform floating and automatically respects `prefers-reduced-motion`.
 */
export function MascotFigure({
  src,
  alt,
  width = 240,
  height = 320,
  className,
  imageClassName,
  speech,
  tone = "light",
  speechAlign = "center",
  float = true,
  dropShadow = true,
  priority = false,
}: MascotFigureProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldFloat = float && !prefersReducedMotion;

  return (
    <div
      className={cn(
        "relative inline-flex flex-col items-center select-none",
        className
      )}
    >
      {speech && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "relative z-10 mb-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap",
            tone === "dark"
              ? "border border-white/15 bg-white/12 text-white shadow-soft"
              : "border border-[#dddfeb] bg-white text-[#323338] shadow-card",
            speechAlign === "left" && "self-start",
            speechAlign === "right" && "self-end"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-2 w-2 rounded-full shrink-0",
              tone === "dark" ? "bg-[#fdab3d]" : "bg-[#6161ff]"
            )}
          />
          <span>{speech}</span>
          {/* Speech tail */}
          <span
            aria-hidden="true"
            className={cn(
              "absolute -bottom-1 h-2 w-2 rotate-45",
              speechAlign === "left"
                ? "left-5"
                : speechAlign === "right"
                  ? "right-5"
                  : "left-1/2 -translate-x-1/2",
              tone === "dark"
                ? "border-b border-r border-white/15 bg-[#47484e]"
                : "border-b border-r border-[#dddfeb] bg-white"
            )}
          />
        </motion.div>
      )}

      <motion.div
        animate={shouldFloat ? { y: [0, -5, 0] } : undefined}
        transition={
          shouldFloat
            ? {
                duration: 4.5,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : undefined
        }
        className="will-change-transform"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          className={cn(
            "block h-auto w-full object-contain",
            dropShadow && "drop-shadow-[0_10px_20px_rgba(50,51,56,0.12)]",
            imageClassName
          )}
        />
      </motion.div>
    </div>
  );
}
