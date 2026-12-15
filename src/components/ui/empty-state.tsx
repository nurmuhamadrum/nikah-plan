import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  tone?: "sage" | "terracotta" | "amber";
  className?: string;
  compact?: boolean;
}

const TONE_CLASSES: Record<NonNullable<EmptyStateProps["tone"]>, string> = {
  sage: "bg-[#dbdbff] text-[#323338]",
  terracotta: "bg-[#fcd0f8] text-[#323338]",
  amber: "bg-[#fdab3d]/25 text-[#323338]",
};

/**
 * Komponen Empty State bergaya monday.com ex-empty-state-card (#f0f3ff pastel mist + 12px radius).
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  tone = "sage",
  className,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-[16px] border border-[#dddfeb] bg-[#f0f3ff] text-center",
        compact ? "px-5 py-8 sm:py-9" : "px-6 py-10 sm:py-12",
        className
      )}
    >
      <div
        className={cn(
          "mx-auto flex h-14 w-14 items-center justify-center rounded-full",
          TONE_CLASSES[tone]
        )}
      >
        <Icon className="h-6 w-6" />
      </div>

      <div className="mt-4 space-y-1.5">
        <p className="font-display text-base sm:text-lg font-semibold text-[#323338]">
          {title}
        </p>
        {description && (
          <p className="mx-auto max-w-sm text-xs sm:text-sm leading-relaxed text-[#535768]">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {action}
        </div>
      )}
    </div>
  );
}
