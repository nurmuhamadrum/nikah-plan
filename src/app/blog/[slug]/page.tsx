import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Clock,
  Heart,
  Sparkles,
} from "lucide-react";
import { BLOG_POSTS, getBlogPostBySlug } from "@/lib/blog-posts";
import { getAppUrl } from "@/lib/utils";
import { NikahPlanLogo } from "@/components/brand/logo";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: "Artikel Tidak Ditemukan" };

  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      publishedTime: post.publishedAt,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const appUrl = getAppUrl();
  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    author: {
      "@type": "Organization",
      name: "NikahPlan",
      url: appUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "NikahPlan",
      url: appUrl,
    },
    mainEntityOfPage: `${appUrl}/blog/${post.slug}`,
  };

  return (
    <div className="min-h-[100dvh] bg-canvas text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
          <Link href="/" className="inline-flex shrink-0 items-center gap-2">
            <NikahPlanLogo size="sm" />
          </Link>
          <div className="flex shrink-0 items-center gap-3 text-xs font-semibold">
            <Link
              href="/kalkulator-nikah"
              className="hidden sm:inline text-[#535768] hover:text-[#323338]"
            >
              Kalkulator Nikah
            </Link>
            <Link
              href="/checkout"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-midnight-btn px-3 py-1.5 text-white transition-opacity hover:opacity-90 sm:px-4 sm:py-2"
            >
              Coba NikahPlan
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#fdab3d]" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#535768] hover:text-[#323338]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Semua Artikel Panduan
        </Link>

        <article className="rounded-3xl border border-black/[0.06] bg-white p-6 sm:p-9 shadow-card space-y-7">
          <header className="space-y-3 border-b border-black/[0.06] pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-[#f0f3ff] px-3 py-0.5 text-[#6161ff]">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1 text-[#535768]">
                <Clock className="h-3.5 w-3.5" />
                {post.readMinutes} menit baca
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#323338] leading-tight">
              {post.title}
            </h1>
            <p className="text-sm sm:text-base text-[#535768] leading-relaxed">
              {post.heroSummary}
            </p>
          </header>

          <div className="space-y-7">
            {post.sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#323338]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-sm sm:text-[15px] text-[#3F4856] leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-2.5 pt-1">
                    {section.bullets.map((b, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-2xl border border-black/[0.05] bg-[#FAFAFB] px-3.5 py-2.5 text-xs sm:text-sm text-[#2A303A] leading-relaxed"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6161ff] mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Key Takeaway (NerdWallet expert-tip-panel #dbdbff) */}
          <div className="rounded-[8px] border border-[#dddfeb] bg-[#dbdbff] p-4 sm:p-5 space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#323338]">
              <Sparkles className="h-3.5 w-3.5 text-[#6161ff]" />
              Inti Panduan
            </p>
            <p className="text-xs sm:text-sm text-[#3F4856] leading-relaxed">
              {post.takeaway}
            </p>
          </div>
        </article>

        {/* Contextual CTA Card */}
        <section className="rounded-3xl bg-midnight-luxury p-6 sm:p-8 text-white shadow-lift space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#dbdbff]">
              NikahPlan Couple Pass
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              Praktekkan Panduan Ini Langsung Berdua dengan Pasangan
            </h2>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
              Hitung estimasi otomatis, catat termin DP vendor, buat undangan
              online 12 tema, hingga kelola sisa angpao untuk honeymoon.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Link
              href="/kalkulator-nikah"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-[#323338] hover:bg-[#f0f3ff] transition-colors"
            >
              <Calculator className="h-4 w-4 text-[#6161ff]" />
              Coba Kalkulator Gratis
            </Link>
            <Link
              href="/checkout"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              Mulai NikahPlan
              <ArrowUpRight className="h-4 w-4 text-[#6161ff]" />
            </Link>
          </div>
        </section>

        {/* Related Posts */}
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#323338]">
            Baca Juga Panduan Lainnya
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/blog/${item.slug}`}
                className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-card hover:border-black/15 transition-all space-y-1.5"
              >
                <span className="text-[10.5px] font-semibold text-[#6161ff]">
                  {item.category}
                </span>
                <p className="font-display text-sm font-bold text-[#323338] leading-snug">
                  {item.title}
                </p>
              </Link>
            ))}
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
