"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import {
  LOGO_ASPECT,
  LOGO_COLORS,
  LOGO_VIEWBOX,
  buildLogoMarkInner,
} from "@/lib/brand-logo.mjs";

export type LogoVariant = "light" | "dark";

interface LogoMarkProps {
  /** `light` = untuk background terang (cincin navy + biru), `dark` = untuk background gelap (cincin putih + biru). */
  variant?: LogoVariant;
  className?: string;
  title?: string;
}

/**
 * Ikon brand NikahPlan (2 cincin bertaut + berlian).
 * Satu-satunya sumber bentuk logo di seluruh aplikasi — geometri berada di `src/lib/brand-logo.mjs`.
 * Tinggi diatur lewat className (mis. `h-7`), lebar mengikuti rasio asli.
 */
export function LogoMark({ variant = "light", className, title }: LogoMarkProps) {
  const rawId = useId();
  const id = `npl-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const { x, y, width, height } = LOGO_VIEWBOX;

  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      style={{ aspectRatio: LOGO_ASPECT }}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{
        __html: buildLogoMarkInner(LOGO_COLORS[variant], id),
      }}
    />
  );
}
