import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, Calculator, Clock, Heart } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { NikahPlanLogo } from "@/components/brand/logo";

export const metadata: Metadata = {
  title: "Blog & Panduan Finansial Pernikahan Indonesia",
  description:
    "Kumpulan artikel praktis seputar rincian biaya nikah 50 juta, pembagian dana dua keluarga, daftar hidden cost pernikahan, dan tips mengelola angpao untuk honeymoon.",
  alternates: {
    canonical: "/blog",
  },
};

export default function BlogIndexPage() {
  return (
    <div className="min-h-[100dvh] bg-canvas text-foreground">
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2">
            <NikahPlanLogo size="sm" />
          </Link>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              href="/kalkulator-nikah"
              className="hidden sm:inline-flex items-center gap-1.5 text-[#5F6978] hover:text-[#141618]"
            >
              <Calculator className="h-3.5 w-3.5 text-[#4F6BF6]" />
              Kalkulator Nikah
            </Link>
            <Link
              href="/login?next=/checkout"
              className="inline-flex items-center gap-1.5 rounded-full bg-midnight-btn px-4 py-2 text-white hover:opacity-90 transition-opacity"
            >
              Mulai NikahPlan
              <ArrowUpRight className="h-3.5 w-3.5 text-[#E09F3E]" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
        <div className="space-y-3 max-w-2xl">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F6978] hover:text-[#141618]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Beranda
          </Link>
          <div className="flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4F6BF6]/20 bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F6BF6]">
              <BookOpen className="h-3.5 w-3.5" />
              Jurnal &amp; Panduan Pernikahan
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141618]">
            Panduan Cerdas Atur Biaya Nikah &amp; Honeymoon
          </h1>
          <p className="text-sm sm:text-base text-[#5F6978] leading-relaxed">
            Artikel praktis untuk calon pengantin Indonesia — mulai dari rincian
            budget 50 juta, pembagian biaya dua keluarga, hingga strategi
            mengelola angpao resepsi.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between rounded-3xl border border-black/[0.06] bg-white p-6 shadow-card hover:border-black/15 hover:shadow-lift transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                  <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[#4F6BF6]">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#5F6978]">
                    <Clock className="h-3 w-3" />
                    {post.readMinutes} mnt baca
                  </span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#141618] group-hover:text-[#4F6BF6] transition-colors leading-snug">
                  {post.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#5F6978] leading-relaxed">
                  {post.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-black/[0.06] flex items-center justify-between text-xs font-bold text-[#141618]">
                <span>Baca Selengkapnya</span>
                <ArrowUpRight className="h-4 w-4 text-[#4F6BF6] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          ))}
        </div>

        {/* Promo Banner to Calculator */}
        <div className="rounded-3xl bg-midnight-luxury p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-lift">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E09F3E]">
              Coba Gratis Tanpa Login
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              Ingin langsung hitung estimasi biaya nikah kalian?
            </h2>
            <p className="text-xs sm:text-sm text-white/75">
              Gunakan Kalkulator Biaya Nikah interaktif lengkap dengan simulasi
              hidden cost dan uang saku honeymoon.
            </p>
          </div>
          <Link
            href="/kalkulator-nikah"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs sm:text-sm font-bold text-[#141618] hover:bg-[#F4F5F7] transition-colors"
          >
            <Calculator className="h-4 w-4 text-[#4F6BF6]" />
            Buka Kalkulator Nikah
          </Link>
        </div>
      </main>

      <footer className="border-t border-black/[0.06] bg-white px-4 py-6 text-center text-xs text-[#5F6978]">
        <p className="inline-flex items-center gap-1">
          &copy; {new Date().getFullYear()} NikahPlan &middot; Dibuat dengan{" "}
          <Heart className="h-3 w-3 text-[#E09F3E]" /> untuk pasangan Indonesia
        </p>
      </footer>
    </div>
  );
}
