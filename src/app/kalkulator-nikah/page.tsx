import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Calculator, CheckCircle2, Heart, Sparkles } from "lucide-react";
import { getAppUrl } from "@/lib/utils";
import { NikahPlanLogo } from "@/components/brand/logo";
import { InteractiveBudgetPreview } from "@/components/landing/interactive-budget-preview";

export const metadata: Metadata = {
  title: "Kalkulator Biaya Nikah Indonesia 2026 — Gratis & Lengkap Hidden Cost",
  description:
    "Hitung estimasi anggaran pernikahan Indonesia secara instan: katering, gedung, MUA, dokumentasi, biaya tersembunyi (KUA, seragam, panitia), hingga simulasi dompet honeymoon.",
  keywords: [
    "kalkulator biaya nikah",
    "simulasi anggaran pernikahan indonesia",
    "estimasi budget nikah 50 juta",
    "hidden cost pernikahan",
    "kalkulator honeymoon",
  ],
  alternates: {
    canonical: "/kalkulator-nikah",
  },
};

const QUICK_SCENARIOS = [
  {
    title: "Intimate 50 Juta",
    guests: "150–200 tamu",
    highlight: "Fokus katering hangat, akad + resepsi 1 lokasi, undangan digital.",
  },
  {
    title: "Standar 150 Juta",
    guests: "300–400 tamu",
    highlight: "Gedung/aula nyaman, dekorasi lengkap, foto-video & buffer 10%.",
  },
  {
    title: "Grand 300 Juta+",
    guests: "600+ tamu",
    highlight: "Ballroom/hotel, full WO, band, dan alokasi dompet honeymoon luar negeri.",
  },
];

const CALCULATOR_FAQS = [
  {
    q: "Berapa porsi ideal biaya katering dari total anggaran nikah?",
    a: "Di Indonesia, katering dan venue idealnya mengambil 40%–50% dari total anggaran pernikahan. Jika melebihi 55%, pos dokumentasi, MUA, dan dana darurat berisiko tergerus.",
  },
  {
    q: "Berapa dana darurat (buffer) yang wajib disiapkan?",
    a: "Minimal 10% dari total budget untuk menutup hidden cost seperti biaya KUA, konsumsi panitia/crew, seragam keluarga inti, dan charge gedung.",
  },
  {
    q: "Apakah hasil kalkulator ini bisa disimpan dan dipakai berdua dengan pasangan?",
    a: "Ya! Setelah mencoba simulasi di halaman ini, Anda bisa mengaktifkan ruang kerja NikahPlan Couple Pass untuk menyimpan semua pos, melacak termin DP vendor, hingga berbagi undangan digital.",
  },
];

export default function KalkulatorNikahPage() {
  const appUrl = getAppUrl();
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: CALCULATOR_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Kalkulator Biaya Nikah NikahPlan",
    url: `${appUrl}/kalkulator-nikah`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "All",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "IDR",
    },
  };

  return (
    <div className="min-h-[100dvh] bg-canvas text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />

      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
          <Link href="/" className="inline-flex shrink-0 items-center gap-2">
            <NikahPlanLogo size="sm" />
          </Link>
          <div className="flex shrink-0 items-center gap-3 text-xs font-semibold">
            <Link
              href="/blog"
              className="hidden sm:inline text-[#535768] hover:text-[#323338]"
            >
              Blog Panduan
            </Link>
            <Link
              href="/checkout"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-midnight-btn px-3 py-1.5 text-white transition-opacity hover:opacity-90 sm:px-4 sm:py-2"
            >
              Simpan Rencana
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#fdab3d]" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 space-y-10">
        <div className="space-y-4 text-center max-w-2xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#535768] hover:text-[#323338]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Beranda
          </Link>
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6161ff]/20 bg-[#f0f3ff] px-3.5 py-1 text-xs font-semibold text-[#6161ff]">
              <Calculator className="h-3.5 w-3.5" />
              Kalkulator Biaya Nikah Gratis &bull; Tanpa Login
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#323338]">
            Hitung Estimasi Biaya Nikah &amp;{" "}
            <span className="text-gradient-warm">Dompet Honeymoon</span>
          </h1>
          <p className="text-sm sm:text-base text-[#535768] leading-relaxed">
            Geser total anggaran &amp; jumlah tamu, coba ubah harga katering,
            dan cek biaya tersembunyi (KUA, seragam keluarga, konsumsi panitia)
            agar rencana pernikahan kalian bebas overbudget.
          </p>
        </div>

        {/* Interactive Calculator Component */}
        <InteractiveBudgetPreview />

        {/* 3 Benchmark Scenarios */}
        <section className="space-y-4">
          <div className="text-center space-y-1">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#323338]">
              Gambaran Skala Pernikahan di Indonesia
            </h2>
            <p className="text-xs sm:text-sm text-[#535768]">
              Referensi cepat sebelum mengunci target anggaran bersama pasangan.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {QUICK_SCENARIOS.map((sc) => (
              <div
                key={sc.title}
                className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-card space-y-2"
              >
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f0f3ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#6161ff]">
                  <Sparkles className="h-3 w-3" />
                  {sc.guests}
                </span>
                <h3 className="font-display text-lg font-bold text-[#323338]">
                  {sc.title}
                </h3>
                <p className="text-xs text-[#535768] leading-relaxed">
                  {sc.highlight}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-8 shadow-card space-y-5">
          <h2 className="font-display text-xl font-bold text-[#323338]">
            Pertanyaan Umum Seputar Anggaran Pernikahan
          </h2>
          <div className="space-y-4">
            {CALCULATOR_FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-black/[0.06] bg-[#FAFAFB] p-4 space-y-1.5"
              >
                <p className="text-sm font-bold text-[#323338] flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6161ff] mt-0.5" />
                  <span>{item.q}</span>
                </p>
                <p className="text-xs sm:text-sm text-[#535768] leading-relaxed pl-6">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="rounded-[2rem] bg-midnight-luxury p-7 sm:p-10 text-center text-white shadow-lift space-y-4">
          <p className="font-script text-3xl text-[#F6D38C]">
            Siap Kelola Berdua?
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Ubah Simulasi Ini Jadi Ruang Rencana Nyata
          </h2>
          <p className="mx-auto max-w-lg text-xs sm:text-sm text-white/75 leading-relaxed">
            Catat termin DP vendor, bagi porsi dana dua keluarga, buat undangan
            digital 12 tema, hingga atur sisa angpao untuk honeymoon — cukup 1×
            bayar untuk selamanya.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/checkout"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#323338] hover:bg-[#f0f3ff] transition-colors"
            >
              Mulai NikahPlan Sekarang
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
            >
              Baca Artikel Panduan Nikah
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/[0.06] bg-white px-4 py-6 text-center text-xs text-[#535768]">
        <p className="inline-flex items-center gap-1">
          &copy; {new Date().getFullYear()} NikahPlan &middot; Dibuat dengan{" "}
          <Heart className="h-3 w-3 text-[#6161ff] fill-current" /> untuk pasangan Indonesia
        </p>
      </footer>
    </div>
  );
}
