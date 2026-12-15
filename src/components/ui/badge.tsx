import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#6161ff] text-white",
        terracotta: "border-transparent bg-[#595ad4] text-white",
        softSage: "border-transparent bg-[#edf1fc] text-[#333333]",
        softTerracotta: "border-transparent bg-[#dbdbff] text-[#323338]",
        outline: "border-[#cacbcd] bg-transparent text-[#333333]",
        shimmer: "border-transparent bg-[#f0f3ff] text-[#595ad4]",
      },
    },
    defaultVariants: {
      variant: "softSage",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
