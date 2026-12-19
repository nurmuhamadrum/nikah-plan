import Link from "next/link";
import { ArrowRight, ArrowUpRight, Heart, Tag } from "lucide-react";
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
import { LandingScrollStage } from "@/components/motion/gsap-scroll-orchestrator";
import { DemoLoadingLink } from "@/components/landing/demo-loading-link";
import { MascotFigure } from "@/components/landing/mascot-figure";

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
    <div className="min-h-screen overflow-x-clip bg-white text-[#535768]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />

      {/* Dynamic Announcement Bar (Surface Ink #323338 + Lavender #dbdbff Promo Chip) */}
      {announcement.enabled && announcement.text && (
        <div className="bg-[#323338] px-4 py-2 text-center text-xs font-normal text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2">
            <Tag className="h-3.5 w-3.5 shrink-0 text-[#fdab3d]" />
            <span>{announcement.text}</span>
            {announcement.promoCode && (
              <DemoLoadingLink
                href={`/checkout?promo=${encodeURIComponent(announcement.promoCode)}`}
                data-track-btn="cta_announcement_promo"
                data-track-section="announcement"
                data-track-label={`Promo Bar: ${announcement.promoCode}`}
                loadingLabel="Membuka..."
                spinnerClassName="h-3 w-3"
                trailingIcon={<ArrowUpRight className="h-3 w-3" />}
                className="inline-flex items-center gap-1 rounded-full bg-[#dbdbff] px-3 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-[#323338] hover:bg-white transition-colors"
              >
                {announcement.promoCode}
              </DemoLoadingLink>
            )}
          </div>
        </div>
      )}

      {/* monday.com nav-bar: white surface, hairline base, Poppins ink links, Electric Indigo pill CTA */}
      <ScrollHeader>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="NikahPlan Beranda">
            <NikahPlanLogo size="md" />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-normal text-[#323338] md:flex">
            <DemoLoadingLink
              href="/demo"
              loadingLabel="Membuka..."
              spinnerClassName="h-3.5 w-3.5"
              className="inline-flex items-center gap-1.5 font-medium text-[#6161ff] transition-colors hover:text-[#5555df]"
            >
              Demo Gratis
            </DemoLoadingLink>
            <a
              href="#tema"
              className="transition-colors hover:text-[#6161ff]"
            >
              12 Tema Undangan
            </a>
            <a
              href="#fitur"
              className="transition-colors hover:text-[#6161ff]"
            >
              Fitur
            </a>
            <a
              href="#harga"
              className="transition-colors hover:text-[#6161ff]"
            >
              Harga
            </a>
            <Link
              href="/kalkulator-nikah"
              className="transition-colors hover:text-[#6161ff]"
            >
              Kalkulator
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <DemoLoadingLink
              href="/login"
              loadingLabel="Masuk..."
              spinnerClassName="h-3.5 w-3.5"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[6px] border border-[#dddfeb] bg-white px-4 text-sm font-normal text-[#323338] hover:bg-[#f0f3ff] transition-colors"
            >
              Masuk
            </DemoLoadingLink>
            <DemoLoadingLink
              href="/checkout"
              loadingLabel="Membuka..."
              spinnerClassName="h-3.5 w-3.5"
              trailingIcon={<ArrowRight className="h-3.5 w-3.5 hidden sm:inline" />}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#6161ff] px-5 text-sm font-medium text-white shadow-glow hover:bg-[#5555df] transition-colors"
            >
              Aktifkan
            </DemoLoadingLink>
          </div>
        </div>
      </ScrollHeader>

      <LandingScrollStage>
        <main>
          {/* 1. Bright White Hero + Pastel Mist Work-OS Interactive Board */}
          <HeroSection hero={hero} lowestPriceLabel={formatIDR(lowestPrice)} />

          {/* 2. 12 Tema Undangan + 3 Feature Cards + Dark-Ink Comparison */}
          <LandingShowcase completePrice={plans.COMPLETE_PASS.price} />

          {/* 3. Pricing Chapter on Pastel Mist (#f0f3ff) */}
          <PricingSection plans={plans} />

          {/* 4. FAQ Accordion */}
          <FaqSection />

          {/* 5. Inverted Dark-Ink CTA Panel (monday.com feature-card-ink #323338, 24px radius) */}
          <section className="bg-white px-4 pb-16 sm:px-6 sm:pb-24">
            <div
              data-gsap="scale-in"
              className="mx-auto max-w-6xl rounded-[24px] bg-[#323338] px-6 py-12 sm:px-14 sm:py-16 text-white"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 md:gap-10">
                <div className="md:col-span-7 text-center md:text-left space-y-5">
                  {/* Signature Work OS multi-status dots */}
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-[#dbdbff]">
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#ff7575]" />
                      <span className="h-2 w-2 rounded-full bg-[#fdab3d]" />
                      <span className="h-2 w-2 rounded-full bg-[#2a5c4e]" />
                    </span>
                    1× Bayar Seumur Hidup · Untuk 2 Akun Pasangan
                  </div>

                  <h2 className="font-display text-3xl sm:text-5xl font-semibold leading-[1.2] tracking-[-0.02em] text-white">
                    Siap merencanakan hari bahagia kalian dengan tenang?
                  </h2>
                  <p className="text-sm sm:text-lg font-normal text-white/75 leading-relaxed max-w-2xl mx-auto md:mx-0">
                    Satukan anggaran pernikahan, jadwal termin vendor, 12 tema undangan
                    digital, rekap angpao, dan dompet bulan madu dalam satu ruang kerja
                    berdua.
                  </p>
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center md:justify-start gap-3">
                    <DemoLoadingLink
                      href="/checkout"
                      data-track-btn="cta_final_checkout"
                      data-track-section="final_cta"
                      loadingLabel="Membuka Checkout..."
                      trailingIcon={<ArrowRight className="h-4 w-4" />}
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#6161ff] px-8 py-3.5 text-sm sm:text-base font-medium text-white shadow-glow hover:bg-[#5555df] transition-colors"
                    >
                      Aktifkan Sekarang
                    </DemoLoadingLink>
                    <DemoLoadingLink
                      href="/demo"
                      data-track-btn="cta_final_demo"
                      data-track-section="final_cta"
                      loadingLabel="Membuka Demo..."
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-sm sm:text-base font-medium text-white hover:bg-white/20 transition-colors"
                    >
                      Coba Demo Gratis Dulu
                    </DemoLoadingLink>
                  </div>
                </div>

                <div className="md:col-span-5 flex justify-center">
                  <MascotFigure
                    src="/images/mascot/mascot-couple-celebrate.webp"
                    alt="Pasangan Maskot NikahPlan merayakan hari bahagia berdua dengan buket bunga dan confetti"
                    width={760}
                    height={614}
                    tone="dark"
                    speech="Siap menuju hari H berdua!"
                    imageClassName="w-[245px] sm:w-[295px] lg:w-[320px]"
                  />
                </div>
              </div>
            </div>
          </section>
      </main>
      </LandingScrollStage>

      {/* monday.com Footer: quiet white canvas with #dddfeb hairline divider */}
      <footer className="border-t border-[#dddfeb] bg-white px-5 pt-10 pb-[calc(2.25rem+env(safe-area-inset-bottom))] md:px-6 md:py-10">
        <div className="mx-auto max-w-6xl space-y-6 md:space-y-0">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#535768]">
                <NikahPlanLogo size="sm" />
                <span className="hidden md:inline text-[#dddfeb]">&middot;</span>
                <span className="hidden md:inline">
                  &copy; {new Date().getFullYear()} NikahPlan
                </span>
                <span className="hidden lg:inline text-[#dddfeb]">&middot;</span>
                <span className="hidden lg:inline-flex items-center gap-1 text-[#808080]">
                  Dibuat dengan <Heart className="h-3 w-3 text-[#ff7575] fill-current" />{" "}
                  untuk pasangan Indonesia
                </span>
              </div>
              <p className="inline-flex items-center gap-1 text-xs text-[#808080] md:hidden">
                Dibuat dengan <Heart className="h-3 w-3 text-[#ff7575] fill-current" /> untuk
                pasangan Indonesia
              </p>
            </div>

            {/* Mobile 2-Column Structured Links */}
            <div className="grid grid-cols-2 gap-6 text-xs md:hidden">
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#808080]">
                  Eksplorasi
                </p>
                <nav className="flex flex-col gap-2 text-[#535768]">
                  <Link href="/kalkulator-nikah" className="py-0.5 hover:text-[#6161ff]">
                    Kalkulator Nikah
                  </Link>
                  <Link href="/blog" className="py-0.5 hover:text-[#6161ff]">
                    Blog Panduan
                  </Link>
                  <Link href="/user-guide" className="py-0.5 hover:text-[#6161ff]">
                    User Guide
                  </Link>
                </nav>
              </div>

              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#808080]">
                  Layanan
                </p>
                <nav className="flex flex-col gap-2 text-[#535768]">
                  <Link href="/terms" className="py-0.5 hover:text-[#6161ff]">
                    Syarat &amp; Ketentuan
                  </Link>
                  <Link href="/privacy" className="py-0.5 hover:text-[#6161ff]">
                    Kebijakan Privasi
                  </Link>
                  <Link href="/login" className="py-0.5 hover:text-[#6161ff]">
                    Masuk Akun
                  </Link>
                </nav>
              </div>
            </div>

            {/* Desktop Inline Minimal Links */}
            <nav className="hidden md:flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-normal text-[#535768]">
              <Link href="/kalkulator-nikah" className="hover:text-[#6161ff] transition-colors">
                Kalkulator Nikah
              </Link>
              <Link href="/blog" className="hover:text-[#6161ff] transition-colors">
                Blog
              </Link>
              <Link href="/user-guide" className="hover:text-[#6161ff] transition-colors">
                Panduan
              </Link>
              <Link href="/terms" className="hover:text-[#6161ff] transition-colors">
                Syarat &amp; Ketentuan
              </Link>
              <Link href="/privacy" className="hover:text-[#6161ff] transition-colors">
                Privasi
              </Link>
              <Link href="/login" className="font-medium text-[#6161ff] hover:underline">
                Masuk
              </Link>
            </nav>
          </div>

          <div className="border-t border-[#dddfeb] pt-4 text-xs font-light text-[#808080] md:hidden">
            &copy; {new Date().getFullYear()} NikahPlan. Hak cipta dilindungi.
          </div>
        </div>
      </footer>
    </div>
  );
}
