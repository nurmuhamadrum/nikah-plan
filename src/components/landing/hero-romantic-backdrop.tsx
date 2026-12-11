import type { CSSProperties } from "react";

interface FloatingPetalItem {
  id: string;
  className: string;
  color: string;
  stroke: string;
  rotate: number;
  driftX: number;
  duration: number;
  delay: number;
  kind: "petal" | "sparkle";
}

const HERO_FLOATING_ITEMS: FloatingPetalItem[] = [
  {
    id: "p1",
    kind: "petal",
    className: "top-10 left-[8%] h-5 w-5 sm:h-6 sm:w-6",
    color: "#F9A8D4",
    stroke: "#DB2777",
    rotate: -18,
    driftX: 10,
    duration: 8.5,
    delay: 0,
  },
  {
    id: "p2",
    kind: "petal",
    className: "top-20 right-[9%] h-5 w-5 sm:h-6 sm:w-6",
    color: "#FDE68A",
    stroke: "#D97706",
    rotate: 22,
    driftX: -12,
    duration: 9.5,
    delay: -2.4,
  },
  {
    id: "p3",
    kind: "petal",
    className: "hidden sm:block top-[38%] left-[5%] h-4 w-4",
    color: "#C7D2FE",
    stroke: "#4F6BF6",
    rotate: 35,
    driftX: 12,
    duration: 10,
    delay: -4.2,
  },
  {
    id: "p4",
    kind: "petal",
    className: "hidden sm:block top-[34%] right-[6%] h-4 w-4",
    color: "#FBCFE8",
    stroke: "#E11D48",
    rotate: -28,
    driftX: -9,
    duration: 8,
    delay: -1.6,
  },
  {
    id: "s1",
    kind: "sparkle",
    className: "top-14 left-[24%] h-3 w-3 text-[#E09F3E]",
    color: "#E09F3E",
    stroke: "#E09F3E",
    rotate: 0,
    driftX: 0,
    duration: 4.2,
    delay: -0.5,
  },
  {
    id: "s2",
    kind: "sparkle",
    className: "top-12 right-[23%] h-3.5 w-3.5 text-[#4F6BF6]",
    color: "#4F6BF6",
    stroke: "#4F6BF6",
    rotate: 0,
    driftX: 0,
    duration: 5.1,
    delay: -2.1,
  },
  {
    id: "s3",
    kind: "sparkle",
    className: "hidden md:block top-[42%] left-[16%] h-2.5 w-2.5 text-[#E09F3E]",
    color: "#E09F3E",
    stroke: "#E09F3E",
    rotate: 0,
    driftX: 0,
    duration: 4.8,
    delay: -3.2,
  },
  {
    id: "s4",
    kind: "sparkle",
    className: "hidden md:block top-[44%] right-[17%] h-3 w-3 text-[#F472B6]",
    color: "#F472B6",
    stroke: "#F472B6",
    rotate: 0,
    driftX: 0,
    duration: 5.4,
    delay: -1.4,
  },
];

/**
 * Latar dekoratif romantis khusus Hero Section (GPU-only CSS animation, ringan & aman kontras).
 */
export function HeroRomanticBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {/* 1. Soft Romantic Aurora Glow (Champagne Gold, Blush Rose, Brand Indigo) */}
      <div
        className="animate-hero-glow absolute -top-24 left-1/2 h-[340px] w-[520px] sm:h-[420px] sm:w-[760px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 32% 45%, rgba(244, 114, 182, 0.12), transparent 55%), radial-gradient(circle at 68% 40%, rgba(224, 159, 62, 0.14), transparent 55%), radial-gradient(circle at 50% 70%, rgba(79, 107, 246, 0.11), transparent 60%)",
        }}
      />

      {/* 2. Siluet Ranting Botani Halus di Sisi Kiri & Kanan (Desktop) */}
      <svg
        viewBox="0 0 180 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="hidden lg:block absolute top-6 -left-6 h-64 w-44 text-[#4F6BF6]/[0.14]"
      >
        <path
          d="M12 248C42 186 78 124 148 22"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M52 178C34 156 26 138 30 124C46 132 58 150 52 178Z"
          stroke="currentColor"
          strokeWidth="1.15"
          fill="currentColor"
          fillOpacity="0.08"
        />
        <path
          d="M78 134C102 126 122 132 134 144C116 154 94 150 78 134Z"
          stroke="currentColor"
          strokeWidth="1.15"
          fill="currentColor"
          fillOpacity="0.08"
        />
        <path
          d="M104 90C84 72 78 54 84 40C100 50 110 68 104 90Z"
          stroke="currentColor"
          strokeWidth="1.15"
          fill="currentColor"
          fillOpacity="0.08"
        />
        <path
          d="M126 56C146 50 162 56 170 68C154 74 136 70 126 56Z"
          stroke="currentColor"
          strokeWidth="1.15"
          fill="currentColor"
          fillOpacity="0.08"
        />
      </svg>

      <svg
        viewBox="0 0 180 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="hidden lg:block absolute top-6 -right-6 h-64 w-44 -scale-x-100 text-[#E09F3E]/[0.18]"
      >
        <path
          d="M12 248C42 186 78 124 148 22"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M52 178C34 156 26 138 30 124C46 132 58 150 52 178Z"
          stroke="currentColor"
          strokeWidth="1.15"
          fill="currentColor"
          fillOpacity="0.1"
        />
        <path
          d="M78 134C102 126 122 132 134 144C116 154 94 150 78 134Z"
          stroke="currentColor"
          strokeWidth="1.15"
          fill="currentColor"
          fillOpacity="0.1"
        />
        <path
          d="M104 90C84 72 78 54 84 40C100 50 110 68 104 90Z"
          stroke="currentColor"
          strokeWidth="1.15"
          fill="currentColor"
          fillOpacity="0.1"
        />
        <path
          d="M126 56C146 50 162 56 170 68C154 74 136 70 126 56Z"
          stroke="currentColor"
          strokeWidth="1.15"
          fill="currentColor"
          fillOpacity="0.1"
        />
      </svg>

      {/* 3. Kelopak & Bintang Kilau Romantis Mengambang */}
      {HERO_FLOATING_ITEMS.map((item) =>
        item.kind === "petal" ? (
          <div
            key={item.id}
            className={`animate-hero-petal absolute ${item.className}`}
            style={
              {
                "--petal-rot": `${item.rotate}deg`,
                "--petal-x": `${item.driftX}px`,
                animationDuration: `${item.duration}s`,
                animationDelay: `${item.delay}s`,
              } as CSSProperties
            }
          >
            <svg viewBox="0 0 32 32" fill="none" className="h-full w-full">
              <path
                d="M16 3C23 8.5 26 17 16 29C6 17 9 8.5 16 3Z"
                fill={item.color}
                fillOpacity="0.45"
                stroke={item.stroke}
                strokeOpacity="0.35"
                strokeWidth="1"
              />
            </svg>
          </div>
        ) : (
          <div
            key={item.id}
            className={`animate-hero-sparkle absolute ${item.className}`}
            style={{
              animationDuration: `${item.duration}s`,
              animationDelay: `${item.delay}s`,
            }}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
              <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" />
            </svg>
          </div>
        )
      )}
    </div>
  );
}
