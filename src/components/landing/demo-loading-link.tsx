"use client";

import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DemoLoadingLinkProps
  extends Omit<ComponentProps<typeof Link>, "children"> {
  children: ReactNode;
  loadingLabel?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  spinnerClassName?: string;
}

/**
 * Next.js Link with instant loading spinner feedback during route transition.
 * Preserves native Cmd/Ctrl/middle-click behavior and enables route prefetching.
 */
export function DemoLoadingLink({
  children,
  loadingLabel = "Membuka Demo...",
  leadingIcon,
  trailingIcon,
  spinnerClassName = "h-4 w-4",
  className,
  onClick,
  prefetch = true,
  ...props
}: DemoLoadingLinkProps) {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(false);
  }, [pathname]);

  useEffect(() => {
    if (!isLoading) return;
    const timeout = window.setTimeout(() => setIsLoading(false), 12000);
    return () => window.clearTimeout(timeout);
  }, [isLoading]);

  const isHashLink =
    typeof props.href === "string" && props.href.startsWith("#");

  return (
    <Link
      {...props}
      prefetch={isHashLink ? false : prefetch}
      aria-busy={isLoading || undefined}
      onClick={(e) => {
        onClick?.(e);
        if (
          isHashLink ||
          e.defaultPrevented ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          e.button !== 0
        ) {
          return;
        }
        setIsLoading(true);
      }}
      className={cn(
        className,
        isLoading && "pointer-events-none opacity-85 cursor-wait"
      )}
    >
      {isLoading ? (
        <>
          <Loader2
            aria-hidden="true"
            className={cn("animate-spin shrink-0", spinnerClassName)}
          />
          <span>{loadingLabel}</span>
        </>
      ) : (
        <>
          {leadingIcon}
          <span>{children}</span>
          {trailingIcon}
        </>
      )}
    </Link>
  );
}
