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
  /**
   * "replace" (default): mengganti isi tombol dengan spinner + label saat navigasi.
   * "overlay": mempertahankan konten (misal kartu/gambar pratinjau) tanpa layout shift
   *            dan menampilkan overlay loading elegan di tengahnya.
   */
  loadingStyle?: "replace" | "overlay";
}

/**
 * Next.js Link dengan umpan balik loading instan (spinner + slim top progress bar)
 * saat transisi halaman. Tetap mendukung Cmd/Ctrl/middle-click dan prefetch.
 */
export function DemoLoadingLink({
  children,
  loadingLabel = "Membuka Demo...",
  leadingIcon,
  trailingIcon,
  spinnerClassName = "h-4 w-4",
  loadingStyle = "replace",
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
    const resetLoading = () => setIsLoading(false);
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setIsLoading(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("pagehide", resetLoading);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("pagehide", resetLoading);
    };
  }, []);

  useEffect(() => {
    if (!isLoading) return;
    const timeout = window.setTimeout(() => setIsLoading(false), 12000);
    return () => window.clearTimeout(timeout);
  }, [isLoading]);

  const isHashLink =
    typeof props.href === "string" && props.href.startsWith("#");

  return (
    <>
      {isLoading && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-1 overflow-hidden bg-[#dbdbff]/80"
        >
          <div className="h-full w-1/2 animate-shimmer bg-gradient-to-r from-[#6161ff] via-[#9450fd] to-[#fdab3d]" />
        </div>
      )}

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
          isLoading && "pointer-events-none cursor-wait",
          isLoading && loadingStyle === "replace" && "opacity-90"
        )}
      >
        {loadingStyle === "overlay" ? (
          <>
            {children}
            {isLoading && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#f0f3ff]/75 backdrop-blur-[3px] transition-opacity">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-[#323338] px-5 py-2.5 text-xs sm:text-sm font-medium text-white shadow-lift">
                  <Loader2
                    aria-hidden="true"
                    className={cn(
                      "animate-spin shrink-0 text-[#dbdbff]",
                      spinnerClassName
                    )}
                  />
                  <span className="whitespace-nowrap">{loadingLabel}</span>
                </div>
              </div>
            )}
          </>
        ) : isLoading ? (
          <>
            <Loader2
              aria-hidden="true"
              className={cn("animate-spin shrink-0", spinnerClassName)}
            />
            <span className="whitespace-nowrap">{loadingLabel}</span>
          </>
        ) : (
          <>
            {leadingIcon}
            <span>{children}</span>
            {trailingIcon}
          </>
        )}
      </Link>
    </>
  );
}
