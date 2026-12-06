import Link from "next/link";
import { ArrowUpRight, Heart, Tag } from "lucide-react";
import {
  getDynamicPricingPlans,
  getDynamicSiteContents,
} from "@/lib/dynamic-config";
import { formatIDR, getAppUrl } from "@/lib/utils";
import { NikahPlanLogo } from "@/components/brand/logo";
import { HeroSection } from "@/components/landing/hero-section";
import { LandingShowcase } from "@/components/landing/landing-showcase";
import { ScrollHeader } from "@/components/landing/scroll-header";
import { PricingSection } from "@/components/landing/pricing-section";
import { FaqSection } from "@/components/landing/faq-section";

export const revalidate = 60;

export default async function LandingPage() {
  const [plans, contents] = await Promise.all([
    getDynamicPricingPlans(),
    getDynamicSiteContents(),
  ]);

  const { hero, announcement } = contents;
  const lowestPrice = Math.min(
    plans.WEDDING_ONLY.price,
    plans.COMPLETE_PASS.price
  );
  const appUrl = getAppUrl();
  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "NikahPlan",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web, iOS, Android (PWA)",
    url: appUrl,
    description:
      "Aplikasi perencana anggaran pernikahan, termin DP vendor, undangan digital 12 tema, angpao tracker, hingga dompet bulan madu untuk pasangan Indonesia.",
    offers: {
      "@type": "AggregateOffer",
      lowPrice: lowestPrice,
      highPrice: Math.max(plans.WEDDING_ONLY.price, plans.COMPLETE_PASS.price),
      priceCurrency: "IDR",
    },
  };

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      {/* Dynamic Announcement Bar (managed from /admin) */}
      {announcement.enabled && announcement.text && (
        <div className="bg-midnight-luxury px-4 py-2 text-center text-xs font-medium text-white">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-2">
            <Tag className="h-3.5 w-3.5 shrink-0 text-amberwarm" />
            <span>{announcement.text}</span>
            {announcement.promoCode && (
              <Link
                href={`/checkout?promo=${encodeURIComponent(announcement.promoCode)}`}
                data-track-btn="cta_announcement_promo"
                data-track-section="announcement"
                data-track-label={`Promo Bar: ${announcement.promoCode}`}
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider hover:bg-white/25 transition-colors"
              >
                {announcement.promoCode}
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Navbar Minimalis Terpusat (Logo kiri · Link tengah · Pill gelap kanan) */}
      <ScrollHeader>
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/" aria-label="NikahPlan Beranda">
            <NikahPlanLogo size="md" />
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-semibold text-[#4E5752] sm:flex">
            <Link
              href="/demo"
              className="text-[#4F6BF6] font-bold transition-colors hover:opacity-80"
            >
              Demo Gratis
            </Link>
            <a
              href="#tema"
              className="transition-colors hover:text-[#161917]"
            >
              12 Tema Undangan
            </a>
            <a
              href="#harga"
              className="transition-colors hover:text-[#161917]"
            >
              Harga
            </a>
            <Link
              href="/login"
              className="transition-colors hover:text-[#161917]"
            >
              Masuk
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="sm:hidden inline-flex h-9 items-center justify-center rounded-full border border-black/10 bg-white px-3.5 text-xs font-semibold text-[#141618]"
            >
              Masuk
            </Link>
            <Link
              href="/checkout"
              className="inline-flex h-9 items-center justify-center rounded-full bg-midnight-btn px-4 sm:px-5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              Aktifkan
            </Link>
          </div>
        </div>
      </ScrollHeader>

      <main>
        {/* 1. Hero Ringkas + 2 CTA (Aktifkan & Coba Demo Gratis) */}
        <HeroSection hero={hero} lowestPriceLabel={formatIDR(lowestPrice)} />

        {/* 2. Etalase 12 Tema Undangan Anak Muda + 3 Fitur Inti + Perbandingan Hemat */}
        <LandingShowcase completePrice={plans.COMPLETE_PASS.price} />

        {/* 3. Harga Couple Pass */}
        <PricingSection plans={plans} />

        {/* 4. Pertanyaan Umum (FAQ) */}
        <FaqSection />

        {/* 5. Penutup Konversi (Final CTA Band) */}
        <section className="px-4 pb-16 sm:pb-24">
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.25rem] border border-[#E09F3E]/25 bg-midnight-luxury px-6 py-12 text-center text-white shadow-lift sm:px-12 sm:py-16">
            {/* Ornamen Botani Monoline Halus di Kedua Sudut */}
            <svg
              viewBox="0 0 180 180"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 -right-6 h-44 w-44 text-white/[0.08]"
            >
              <path
                d="M168 12C136 38 106 82 78 164"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M142 34C128 18 108 16 96 22C108 36 126 42 142 34Z"
                stroke="currentColor"
                strokeWidth="1.1"
              />
              <path
                d="M124 62C142 58 158 66 164 80C146 82 132 74 124 62Z"
                stroke="currentColor"
                strokeWidth="1.1"
              />
            </svg>
            <svg
              viewBox="0 0 180 180"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-8 -left-6 h-44 w-44 rotate-180 text-[#E09F3E]/[0.12]"
            >
              <path
                d="M168 12C136 38 106 82 78 164"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M142 34C128 18 108 16 96 22C108 36 126 42 142 34Z"
                stroke="currentColor"
                strokeWidth="1.1"
              />
            </svg>

            <div className="relative z-10 mx-auto max-w-xl space-y-4">
              <p className="font-script text-3xl sm:text-4xl text-[#E09F3E] leading-none">
                From &ldquo;I Do&rdquo; to Honeymoon
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
                Siap merangkai hari bahagia kalian?
              </h2>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                Mulai susun anggaran nikah, undangan online, dan rencana bulan
                madu dalam satu ruang pribadi berdua. Cukup 1× bayar untuk
                selamanya.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/checkout"
                  className="group inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-white py-2.5 pl-6 pr-2.5 text-sm font-semibold text-[#141618] shadow-sm transition-colors hover:bg-[#F4F5F7]"
                >
                  <span>Aktifkan Sekarang</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/10 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  Coba Demo Gratis Dulu
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Responsif (2 Kolom Terstruktur di Mobile · 1 Baris Minimal di Desktop) */}
      <footer className="border-t border-black/[0.06] bg-white px-5 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] md:px-6 md:py-8">
        <div className="mx-auto max-w-5xl space-y-6 md:space-y-0">
          {/* Mobile & Tablet: Brand + 2 Kolom Terstruktur */}
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#6B746F]">
                <NikahPlanLogo size="sm" />
                <span className="hidden md:inline text-black/20">&middot;</span>
                <span className="hidden md:inline">
                  &copy; {new Date().getFullYear()} NikahPlan
                </span>
                <span className="hidden lg:inline text-black/20">&middot;</span>
                <span className="hidden lg:inline-flex items-center gap-1 text-[#727B88]">
                  Dibuat dengan <Heart className="h-3 w-3 text-[#E09F3E]" />{" "}
                  untuk pasangan Indonesia
                </span>
              </div>
              <p className="inline-flex items-center gap-1 text-xs text-[#727B88] md:hidden">
                Dibuat dengan <Heart className="h-3 w-3 text-[#E09F3E]" /> untuk
                pasangan Indonesia
              </p>
            </div>

            {/* Mobile 2-Column Structured Links */}
            <div className="grid grid-cols-2 gap-6 text-xs md:hidden">
              <div className="space-y-2.5">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#8994A4]">
                  Eksplorasi
                </p>
                <nav className="flex flex-col gap-2 font-medium text-[#161917]">
                  <Link href="/kalkulator-nikah" className="py-0.5 hover:text-sage">
                    Kalkulator Nikah
                  </Link>
                  <Link href="/blog" className="py-0.5 hover:text-sage">
                    Blog Panduan
                  </Link>
                  <Link href="/user-guide" className="py-0.5 hover:text-sage">
                    User Guide
                  </Link>
                </nav>
              </div>

              <div className="space-y-2.5">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#8994A4]">
                  Layanan
                </p>
                <nav className="flex flex-col gap-2 font-medium text-[#161917]">
                  <Link href="/terms" className="py-0.5 hover:text-sage">
                    Syarat &amp; Ketentuan
                  </Link>
                  <Link href="/privacy" className="py-0.5 hover:text-sage">
                    Kebijakan Privasi
                  </Link>
                  <Link href="/login" className="py-0.5 hover:text-sage">
                    Masuk Akun
                  </Link>
                </nav>
              </div>
            </div>

            {/* Desktop Inline Minimal Links */}
            <nav className="hidden md:flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#161917]">
              <Link href="/kalkulator-nikah" className="hover:text-sage">
                Kalkulator Nikah
              </Link>
              <Link href="/blog" className="hover:text-sage">
                Blog
              </Link>
              <Link href="/user-guide" className="hover:text-sage">
                Panduan
              </Link>
              <Link href="/terms" className="hover:text-sage">
                Syarat &amp; Ketentuan
              </Link>
              <Link href="/privacy" className="hover:text-sage">
                Privasi
              </Link>
              <Link href="/login" className="hover:text-sage">
                Masuk
              </Link>
            </nav>
          </div>

          {/* Mobile Bottom Copyright */}
          <div className="border-t border-black/[0.06] pt-4 text-[11px] text-[#727B88] md:hidden">
            &copy; {new Date().getFullYear()} NikahPlan. Hak cipta dilindungi.
          </div>
        </div>
      </footer>
    </div>
  );
}
