import { cn } from "@/lib/utils";
import { LogoMark, type LogoVariant } from "./logo-mark";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  /** `light` untuk background terang (default), `dark` untuk background gelap. */
  variant?: LogoVariant;
}

/**
 * Logo NikahPlan: ikon cincin bertaut + wordmark "NikahPlan".
 * Gunakan komponen ini di semua halaman agar brand konsisten.
 */
export function NikahPlanLogo({
  className,
  size = "md",
  showIcon = true,
  variant = "light",
}: LogoProps) {
  const iconHeight =
    size === "sm" ? "h-6" : size === "lg" ? "h-9" : "h-7";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-2xl";

  return (
    <div className={cn("inline-flex items-center gap-2 select-none", className)}>
      {showIcon && <LogoMark variant={variant} className={iconHeight} />}
      <span
        className={cn(
          "font-display font-semibold tracking-tight",
          variant === "dark" ? "text-white" : "text-[#323338]",
          textSize
        )}
      >
        NikahPlan
      </span>
    </div>
  );
}
