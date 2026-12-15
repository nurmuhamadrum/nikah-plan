import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium tracking-[-0.01em] ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6161ff] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        // monday.com button-primary: Electric Indigo #6161ff pill (40px / full)
        default:
          "rounded-full bg-[#6161ff] text-white shadow-glow hover:bg-[#5555df] active:bg-[#5555df]",
        sage:
          "rounded-full bg-[#6161ff] text-white shadow-glow hover:bg-[#5555df] active:bg-[#5555df]",
        // monday.com button-outline: Pill outline in primary indigo
        outline:
          "rounded-full border border-[#6161ff] bg-white text-[#6161ff] hover:bg-[#f0f3ff]",
        // monday.com button-chip-mist: Pale-lavender filled secondary action
        secondary:
          "rounded-[8px] bg-[#edf1fc] text-[#333333] hover:bg-[#dbdbff]/70",
        ghost:
          "rounded-[8px] text-[#535768] hover:bg-[#f0f3ff] hover:text-[#323338]",
        link: "text-[#5034ff] underline-offset-4 hover:underline",
        destructive:
          "rounded-full bg-[#ff7575] text-white hover:bg-[#e85f5f]",
      },
      size: {
        default: "h-11 px-5 py-2.5 text-sm",
        sm: "h-9 px-4 py-2 text-xs",
        lg: "h-12 px-7 py-3 text-[15px]",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
