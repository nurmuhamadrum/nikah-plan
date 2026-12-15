import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        "2xl": "1240px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          pressed: "#5555df",
          deep: "#595ad4",
          blue: "#0073ea",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // monday.com DESIGN.md Canonical Tokens
        monday: {
          primary: "#6161ff",
          pressed: "#5555df",
          deep: "#595ad4",
          blue: "#0073ea",
          link: "#5034ff",
          ink: "#323338",
          inkSoft: "#333333",
          body: "#535768",
          mute: "#808080",
          hairline: "#dddfeb",
          hairlineSoft: "#cacbcd",
        },
        status: {
          working: "#fdab3d",
          stuck: "#ff7575",
          live: "#ffcc00",
          marketing: "#9d50dd",
          purple: "#9450fd",
          done: "#2a5c4e",
        },
        pastel: {
          lavender: "#dbdbff",
          mist: "#f0f3ff",
          sky: "#92c2f4",
          cyan: "#3ac9ff",
          pink: "#fcd0f8",
          chip: "#edf1fc",
        },
        canvas: {
          DEFAULT: "#ffffff",
          soft: "#f0f3ff",
        },
        hairline: {
          DEFAULT: "#dddfeb",
          soft: "#cacbcd",
        },
        ink: {
          DEFAULT: "#323338",
          soft: "#333333",
          body: "#535768",
          mute: "#808080",
        },
        // Semantic aliases harmonized to monday.com tokens
        sage: {
          DEFAULT: "#6161ff",
          50: "#f0f3ff",
          100: "#edf1fc",
          200: "#dbdbff",
          300: "#92c2f4",
          400: "#808080",
          500: "#535768",
          600: "#595ad4",
          700: "#333333",
          800: "#323338",
          900: "#323338",
        },
        terracotta: {
          DEFAULT: "#6161ff",
          50: "#f0f3ff",
          100: "#edf1fc",
          200: "#dbdbff",
          300: "#92c2f4",
          400: "#6161ff",
          500: "#6161ff",
          600: "#5555df",
          700: "#595ad4",
          800: "#5034ff",
          900: "#323338",
        },
        cream: {
          DEFAULT: "#ffffff",
          50: "#ffffff",
          100: "#f0f3ff",
          200: "#edf1fc",
          300: "#dddfeb",
          400: "#cacbcd",
        },
        amberwarm: {
          DEFAULT: "#fdab3d",
          light: "#fff4e5",
        },
      },
      opacity: {
        8: "0.08",
        12: "0.12",
      },
      spacing: {
        4.5: "1.125rem",
      },
      borderRadius: {
        "m-xs": "3px",
        "m-sm": "4px",
        "m-md": "6px",
        "m-lg": "8px",
        "m-xl": "12px",
        "m-xxl": "16px",
        "m-xxxl": "24px",
        "m-pill": "40px",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 4px)",
        sm: "calc(var(--radius) - 8px)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Poppins", "system-ui", "sans-serif"],
        serif: ["var(--font-display)", "Poppins", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Poppins", "system-ui", "sans-serif"],
        script: ["var(--font-script)", "cursive"],
      },
      boxShadow: {
        // monday.com DESIGN.md Elevation Level 1–3
        soft: "0 2px 12px rgba(205, 208, 223, 0.25)",
        card: "0 2px 24px rgba(205, 208, 223, 0.28)",
        elevated: "0 2px 48px rgba(205, 208, 223, 0.4)",
        glow: "0 4px 20px rgba(97, 97, 255, 0.22)",
        lift: "0 4px 30px rgba(0, 0, 0, 0.1)",
      },
      keyframes: {
        "blob-drift": {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "33%": { transform: "translate(30px, -40px) scale(1.08)" },
          "66%": { transform: "translate(-25px, 20px) scale(0.95)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(var(--float-rotate, 0deg))" },
          "50%": { transform: "translateY(-12px) rotate(calc(var(--float-rotate, 0deg) + 4deg))" },
        },
        "float-soft": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "60%, 100%": { transform: "translateX(100%)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "gradient-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        "blob-drift": "blob-drift 18s ease-in-out infinite",
        float: "float 7s ease-in-out infinite",
        "float-soft": "float-soft 6s ease-in-out infinite",
        shimmer: "shimmer 3s ease-in-out infinite",
        marquee: "marquee 40s linear infinite",
        "gradient-pan": "gradient-pan 6s ease infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
