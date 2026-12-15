"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 26,
};

/**
 * Wrapper kartu interaktif berbasis Motion agar komponen terasa hidup
 * saat disentuh / diarahkan kursor, tetap kompatibel di dalam Server Components.
 */
export function MotionLiftCard({
  children,
  className,
  liftY = -4,
}: {
  children: React.ReactNode;
  className?: string;
  liftY?: number;
}) {
  return (
    <motion.div
      whileHover={{ y: liftY }}
      whileTap={{ scale: 0.99 }}
      transition={SPRING}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}
