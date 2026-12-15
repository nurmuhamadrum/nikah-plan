import type { Metadata, Viewport } from "next";
import { Allura, Poppins } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import { BackgroundDecor } from "@/components/brand/background-decor";
import { AnalyticsScripts } from "@/components/analytics/analytics-scripts";
import { getAppUrl } from "@/lib/utils";
import "./globals.css";

// Poppins carries the entire monday.com DESIGN.md typography scale (300–600).
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const poppinsDisplay = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

// Retained solely for the 12 public wedding invitation themes (/u/[slug]).
const allura = Allura({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getAppUrl()),
  title: {
    default: "NikahPlan — Wedding & Honeymoon Budget Planner",
    template: "%s | NikahPlan",
  },
  description:
    "Atur anggaran pernikahan, termin DP vendor, pembagian sumber dana keluarga, angpao, undangan online, hingga dompet bulan madu bersama pasangan dalam satu aplikasi PWA offline-first.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "NikahPlan",
    title: "NikahPlan — Wedding & Honeymoon Budget Planner",
    description:
      "Atur anggaran pernikahan, termin DP vendor, undangan online 12 tema + musik ambient, angpao, hingga dompet bulan madu bersama pasangan.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NikahPlan — Wedding & Honeymoon Budget Planner",
    description:
      "Perencana anggaran pernikahan, undangan digital, dan dompet bulan madu untuk pasangan Indonesia.",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "NikahPlan",
    startupImage: [{ url: "/apple-splash" }],
  },
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  keywords: [
    "wedding budget planner indonesia",
    "perencana anggaran pernikahan",
    "honeymoon budget tracker",
    "aplikasi persiapan nikah",
    "angpao tracker",
  ],
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: "#323338",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${poppins.variable} ${poppinsDisplay.variable} ${allura.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-[100dvh] bg-canvas text-foreground"
        suppressHydrationWarning
      >
        <BackgroundDecor />
        <AppProviders>{children}</AppProviders>
        <AnalyticsScripts />
      </body>
    </html>
  );
}
