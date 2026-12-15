"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * GSAP ScrollTrigger Orchestrator untuk Landing Page:
 * - Progress bar scroll 3px Electric Indigo di puncak layar
 * - [data-gsap="reveal"]: animasi masuk halus per section
 * - [data-gsap="stagger"] + [data-gsap="stagger-item"]: animasi gelombang kartu berurutan
 * - [data-gsap="scale-in"]: settle zoom halus untuk panel CTA penutup
 * - [data-gsap="parallax"]: subtle parallax pada papan Hero (desktop only)
 *
 * Aman untuk React 19 Strict Mode (`ctx.revert()`) & mematuhi `prefers-reduced-motion`.
 */
export function LandingScrollStage({
  children,
}: {
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // 1. Scroll progress bar di puncak layar
        if (progressBarRef.current) {
          gsap.fromTo(
            progressBarRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: document.documentElement,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.2,
              },
            }
          );
        }

        // 2. Single-element scroll reveals
        const revealEls = gsap.utils.toArray<HTMLElement>(
          '[data-gsap="reveal"]',
          root
        );
        revealEls.forEach((el) => {
          gsap.from(el, {
            y: 30,
            opacity: 0,
            duration: 0.72,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          });
        });

        // 3. Staggered card grids
        const staggerGroups = gsap.utils.toArray<HTMLElement>(
          '[data-gsap="stagger"]',
          root
        );
        staggerGroups.forEach((group) => {
          const items = gsap.utils.toArray<HTMLElement>(
            '[data-gsap="stagger-item"]',
            group
          );
          if (items.length === 0) return;

          gsap.from(items, {
            y: 28,
            opacity: 0,
            duration: 0.65,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: group,
              start: "top 84%",
              once: true,
            },
          });
        });

        // 4. Scale-in settle (Final CTA panel)
        const scaleEls = gsap.utils.toArray<HTMLElement>(
          '[data-gsap="scale-in"]',
          root
        );
        scaleEls.forEach((el) => {
          gsap.from(el, {
            y: 26,
            scale: 0.96,
            opacity: 0,
            duration: 0.75,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          });
        });
      }, root);

      return () => ctx.revert();
    });

    // 5. Desktop-only subtle parallax pada Hero Work-OS Board
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const ctx = gsap.context(() => {
          const parallaxEls = gsap.utils.toArray<HTMLElement>(
            '[data-gsap="parallax"]',
            root
          );
          parallaxEls.forEach((el) => {
            gsap.fromTo(
              el,
              { y: 10 },
              {
                y: -14,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.75,
                },
              }
            );
          });
        }, root);

        return () => ctx.revert();
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={containerRef} className="relative">
      {/* Scroll Progress Indicator Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-[60] h-[3px] bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#6161ff] via-[#9d50dd] to-[#fdab3d]"
        />
      </div>
      {children}
    </div>
  );
}
