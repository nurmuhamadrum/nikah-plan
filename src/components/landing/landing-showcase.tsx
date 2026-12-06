import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Gift,
  Mail,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import { INVITATION_THEME_LIST } from "@/lib/invitation-themes";
import { formatIDR } from "@/lib/utils";

const CORE_PILLARS = [
  {
    icon: Wallet,
    badge: "Anggaran & Vendor",
    title: "Bagi Biaya Keluarga & Jadwal DP Rapi",
    desc: "Pisahkan tabungan berdua, keluarga pria, dan keluarga wanita. Lacak termin DP vendor, bukti bayar, dan cetak laporan PDF untuk rapat keluarga.",
  },
  {
    icon: Mail,
    badge: "12 Tema Undangan",
    title: "Undangan Digital Anak Muda + Kirim WA",
    desc: "Pilih dari 12 desain kekinian (Koran Indie, Aura Glass, Cinema Ticket, dll), lengkapi musik, kirim personal ke WhatsApp tamu, & rekap RSVP otomatis.",
  },
  {
    icon: Gift,
    badge: "Angpao & Bulan Madu",
    title: "Catat Angpao Resepsi → Dana Honeymoon",
    desc: "Rekap amplop tunai, transfer, dan kado fisik tamu resepsi, lalu alokasikan langsung ke dompet bulan madu dalam berbagai mata uang.",
  },
];

export function LandingShowcase({
  completePrice,
}: {
  completePrice: number;
}) {
  return (
    <div className="space-y-14 sm:space-y-20 px-4 py-10 sm:py-14">
      {/* 1. Etalase 12 Tema Undangan Anak Muda (Klik langsung coba di Demo) */}
      <section id="tema" className="scroll-mt-20 mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4F6BF6]/10 px-3 py-1 text-[11px] font-bold text-[#4F6BF6]">
              <Sparkles className="h-3.5 w-3.5" />
              12 Desain Siap Pakai (Termasuk 4 Tema Anak Muda Baru)
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141618]">
              Pilih Tema Undangan Digital Favorit Kalian
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6978]">
              Klik tema mana saja di bawah ini untuk langsung mencobanya gratis di Studio Undangan.
            </p>
          </div>
          <Link
            href="/demo/undangan"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4F6BF6] hover:underline shrink-0"
          >
            Buka Studio Undangan Demo
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <p className="sm:hidden text-[11px] font-medium text-[#727B88]">
          Geser ke samping untuk lihat semua 12 tema &rarr;
        </p>

        <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-3 -mx-4 px-4 pb-2 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-3 lg:grid-cols-4">
          {INVITATION_THEME_LIST.map((theme) => (
            <Link
              key={theme.id}
              href={`/demo/undangan?theme=${theme.id}`}
              data-track-btn={`cta_theme_${theme.id.toLowerCase()}`}
              data-track-section="tema_undangan"
              data-track-label={`Tema: ${theme.name}`}
              className="group relative flex w-[168px] shrink-0 snap-start sm:w-auto flex-col justify-between rounded-2xl border border-black/[0.06] bg-white p-3.5 shadow-sm transition-all hover:border-[#4F6BF6]/40 hover:-translate-y-0.5 hover:shadow-card"
            >
              <div>
                {/* Mini Theme Preview Swatch Bar */}
                <div
                  className="relative mb-3 h-16 w-full overflow-hidden rounded-xl border border-black/[0.06] flex items-end justify-between p-2.5"
                  style={{
                    background: `linear-gradient(135deg, ${theme.swatches[0]} 0%, ${theme.swatches[1]} 75%, ${theme.swatches[2]} 100%)`,
                  }}
                >
                  {theme.isNew && (
                    <span className="rounded-full bg-[#4F6BF6] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-sm">
                      Baru
                    </span>
                  )}
                  <div className="ml-auto flex -space-x-1">
                    {theme.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-4 w-4 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <p className="font-display text-sm font-bold text-[#141618] group-hover:text-[#4F6BF6] transition-colors truncate">
                  {theme.name}
                </p>
                <p className="text-[11px] font-medium text-[#5F6978] mt-0.5">
                  {theme.styleLabel}
                </p>
              </div>

              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#4F6BF6]">
                Coba tema ini
                <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. 3 Fitur Inti + Perbandingan Hemat (Beli Terpisah vs NikahPlan) */}
      <section id="fitur" className="scroll-mt-20 mx-auto max-w-5xl space-y-8">
        <div className="mx-auto max-w-xl text-center space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141618]">
            Semua Kebutuhan Persiapan Nikah dalam 1 Aplikasi
          </h2>
          <p className="text-xs sm:text-sm text-[#5F6978]">
            Bisa dibuka di HP Android &amp; iPhone berdua bersama pasangan, bahkan saat survei gedung tanpa sinyal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CORE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-[1.75rem] border border-black/[0.06] bg-white p-6 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#4F6BF6]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[#F4F5F7] px-2.5 py-1 text-[10.5px] font-semibold text-[#5F6978]">
                    {item.badge}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#141618] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#5F6978]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Perbandingan Hemat */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 rounded-[1.75rem] sm:rounded-[2rem] border border-black/[0.06] bg-white p-3 sm:p-6 shadow-card">
          <div className="flex flex-col justify-between space-y-3 rounded-2xl bg-[#F8F9FA] p-4 sm:p-5 border border-black/[0.05]">
            <div className="space-y-3">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#727B88]">
                Jika Beli Terpisah di Luar
              </p>
              <ul className="space-y-2.5 text-xs text-[#5F6978]">
                <li className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-start gap-2 min-w-0 leading-snug">
                    <X className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
                    <span>Jasa Undangan Digital (1 tema saja)</span>
                  </span>
                  <span className="font-semibold tabular-nums whitespace-nowrap shrink-0 text-[#141618]">
                    Rp 100.000+
                  </span>
                </li>
                <li className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-start gap-2 min-w-0 leading-snug">
                    <X className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
                    <span>Template Excel Budget (ribet di HP)</span>
                  </span>
                  <span className="font-semibold tabular-nums whitespace-nowrap shrink-0 text-[#141618]">
                    Rp 39.000
                  </span>
                </li>
                <li className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-start gap-2 min-w-0 leading-snug">
                    <X className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
                    <span>Catatan Angpao &amp; Pengingat Termin Manual</span>
                  </span>
                  <span className="font-semibold tabular-nums whitespace-nowrap shrink-0 text-[#141618]">
                    Rp 50.000
                  </span>
                </li>
              </ul>
            </div>
            <div className="border-t border-black/[0.06] pt-3 flex items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-[#5F6978]">Total Terpisah</span>
              <span className="font-display font-bold text-red-600 line-through tabular-nums whitespace-nowrap">
                Rp 189.000+
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-3 rounded-2xl bg-midnight-luxury p-4 sm:p-5 text-white">
            <div className="space-y-3">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#8BA2FF]">
                Dengan NikahPlan All-in-One
              </p>
              <ul className="space-y-2.5 text-xs text-white/90">
                <li className="flex items-start gap-2 leading-snug">
                  <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Undangan Digital 12 Tema + Musik + Kirim WA Massal + RSVP</span>
                </li>
                <li className="flex items-start gap-2 leading-snug">
                  <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Aplikasi Budget, Vendor, Termin &amp; Split Dana Keluarga</span>
                </li>
                <li className="flex items-start gap-2 leading-snug">
                  <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Angpao Tracker, Dompet Honeymoon &amp; 2 Akun Pasangan</span>
                </li>
              </ul>
            </div>
            <div className="border-t border-white/15 pt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-white/65">Cukup 1× bayar seumur hidup</p>
                <p className="font-display text-xl font-bold tabular-nums text-white">
                  {formatIDR(completePrice)}
                </p>
              </div>
              <Link
                href="/checkout?plan=COMPLETE_PASS"
                data-track-btn="cta_compare_complete"
                data-track-section="comparison"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 sm:py-2 text-xs font-bold text-[#141618] hover:bg-[#F4F5F7] transition-colors shrink-0"
              >
                Ambil Paket Lengkap
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
