import { ArrowRight, Check, Gift, Mail, Wallet, X } from "lucide-react";
import { formatIDR } from "@/lib/utils";
import { InvitationThemeShowcase } from "@/components/landing/invitation-theme-showcase";
import { MotionLiftCard } from "@/components/motion/interactive-primitives";
import { DemoLoadingLink } from "./demo-loading-link";
import { MascotFigure } from "./mascot-figure";

const CORE_PILLARS = [
  {
    icon: Wallet,
    badge: "Anggaran & Vendor",
    pastelBg: "bg-[#dbdbff]",
    title: "Bagi Biaya Keluarga & Jadwal DP Rapi",
    desc: "Pisahkan tabungan berdua, keluarga pria, dan keluarga wanita. Lacak termin DP vendor, bukti bayar, dan cetak laporan PDF untuk rapat keluarga.",
  },
  {
    icon: Mail,
    badge: "12 Tema Undangan",
    pastelBg: "bg-[#fcd0f8]",
    title: "Undangan Digital Anak Muda + Kirim WA",
    desc: "Pilih dari 12 desain kekinian (Koran Indie, Aura Glass, Cinema Ticket, dll), lengkapi musik, kirim personal ke WhatsApp tamu, & rekap RSVP otomatis.",
  },
  {
    icon: Gift,
    badge: "Angpao & Bulan Madu",
    pastelBg: "bg-[#92c2f4]/40",
    title: "Catat Angpao Resepsi → Dana Honeymoon",
    desc: "Rekap amplop tunai, transfer, dan kado fisik tamu resepsi, lalu alokasikan langsung ke dompet bulan madu dalam berbagai mata uang.",
  },
];

const SEPARATE_COSTS = [
  { label: "Jasa Undangan Digital (1 tema saja)", price: "Rp 100.000+" },
  { label: "Template Excel Budget (ribet di HP)", price: "Rp 39.000" },
  { label: "Catatan Angpao & Pengingat Termin Manual", price: "Rp 50.000" },
];

export function LandingShowcase({
  completePrice,
}: {
  completePrice: number;
}) {
  return (
    <div className="space-y-16 sm:space-y-24 bg-white px-4 py-12 sm:px-6 sm:py-16">
      {/* 1. Etalase 12 Tema Undangan (monday.com Chrome + 12 Tema Undangan Asli) */}
      <InvitationThemeShowcase />

      {/* 2. 3 Feature Cards (24px radius, hairline #dddfeb) + Dark-Ink Comparison Panel */}
      <section id="fitur" className="scroll-mt-20 mx-auto max-w-6xl space-y-10">
        <div
          data-gsap="reveal"
          className="mx-auto max-w-2xl text-center space-y-3"
        >
          <span className="inline-flex items-center rounded-full bg-[#edf1fc] px-3.5 py-1 text-xs font-medium text-[#323338]">
            Semua dalam 1 Workspace
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.25] tracking-[-0.02em] text-[#323338]">
            Semua Kebutuhan Persiapan Nikah dalam 1 Aplikasi
          </h2>
          <p className="text-sm sm:text-base font-normal text-[#535768]">
            Bisa dibuka di HP Android &amp; iPhone berdua bersama pasangan,
            bahkan saat survei gedung tanpa sinyal.
          </p>
        </div>

        {/* 3 Canonical monday.com feature-cards (24px radius, hairline #dddfeb) */}
        <div
          data-gsap="stagger"
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {CORE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} data-gsap="stagger-item">
                <MotionLiftCard className="h-full">
                  <div className="h-full rounded-[24px] border border-[#dddfeb] bg-white p-6 space-y-4 shadow-soft hover:border-[#6161ff]/45 hover:shadow-card transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-full ${item.pastelBg} text-[#323338]`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-[6px] border border-[#cacbcd] px-2.5 py-1 text-xs font-normal text-[#333333]">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#323338] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm font-normal leading-relaxed text-[#535768]">
                      {item.desc}
                    </p>
                  </div>
                </MotionLiftCard>
              </div>
            );
          })}
        </div>

        {/* Perbandingan Hemat: White Hairline Card + Inverted Dark-Ink feature-card-ink (#323338) */}
        <div
          data-gsap="stagger"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
        >
          <div
            data-gsap="stagger-item"
            className="lg:col-span-6 flex flex-col justify-between rounded-[24px] border border-[#dddfeb] bg-white p-6 sm:p-8 shadow-soft"
          >
            <div>
              <span className="inline-block rounded-full bg-[#ff7575]/15 px-3 py-1 text-xs font-medium text-[#323338] mb-4">
                Jika Beli Terpisah di Luar
              </span>
              <div className="divide-y divide-[#dddfeb]">
                {SEPARATE_COSTS.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-start justify-between gap-3 py-3.5 text-sm"
                  >
                    <span className="inline-flex items-start gap-2.5 min-w-0 text-[#535768] leading-snug">
                      <X className="h-4 w-4 text-[#ff7575] shrink-0 mt-0.5" />
                      <span>{row.label}</span>
                    </span>
                    <span className="font-semibold tabular-nums whitespace-nowrap shrink-0 text-[#323338]">
                      {row.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[#dddfeb] pt-4 mt-3 flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[#535768]">
                Total Beli Terpisah
              </span>
              <span className="font-display text-xl font-semibold text-[#ff7575] line-through tabular-nums whitespace-nowrap">
                Rp 189.000+
              </span>
            </div>
          </div>

          {/* Inverted feature-card-ink (#323338) + Electric Indigo Pill CTA */}
          <div
            data-gsap="stagger-item"
            className="lg:col-span-6 flex flex-col justify-between rounded-[24px] bg-[#323338] p-6 sm:p-8 text-white space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-4 flex-1">
                <span className="inline-block rounded-full bg-[#dbdbff] px-3.5 py-1 text-xs font-semibold text-[#323338]">
                  Dengan NikahPlan All-in-One
                </span>
                <ul className="space-y-3 text-sm text-white/90">
                  <li className="flex items-start gap-2.5 leading-snug">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2a5c4e] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>Undangan Digital 12 Tema + Musik + Kirim WA Massal + RSVP</span>
                  </li>
                  <li className="flex items-start gap-2.5 leading-snug">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2a5c4e] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>Aplikasi Budget, Vendor, Termin &amp; Split Dana Keluarga</span>
                  </li>
                  <li className="flex items-start gap-2.5 leading-snug">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2a5c4e] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>Angpao Tracker, Dompet Honeymoon &amp; 2 Akun Pasangan</span>
                  </li>
                </ul>
              </div>

              <div className="flex justify-center sm:justify-end shrink-0 pt-1">
                <MascotFigure
                  src="/images/mascot/mascot-half-saving.webp"
                  alt="Maskot NikahPlan mengacungkan jempol dengan kalkulator hemat"
                  width={451}
                  height={580}
                  tone="dark"
                  speech="Jauh lebih hemat!"
                  speechAlign="right"
                  imageClassName="w-[138px] sm:w-[154px]"
                />
              </div>
            </div>

            <div className="border-t border-white/15 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-light text-white/70">
                  Cukup 1× bayar seumur hidup
                </p>
                <p className="font-display text-2xl sm:text-3xl font-semibold tabular-nums text-white">
                  {formatIDR(completePrice)}
                </p>
              </div>
              <DemoLoadingLink
                href="/checkout?plan=COMPLETE_PASS"
                data-track-btn="cta_compare_complete"
                data-track-section="comparison"
                loadingLabel="Membuka Checkout..."
                trailingIcon={<ArrowRight className="h-4 w-4" />}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#6161ff] px-6 py-3 text-sm font-medium text-white shadow-glow hover:bg-[#5555df] transition-colors shrink-0"
              >
                Ambil Paket Lengkap
              </DemoLoadingLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
