"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { MascotFigure } from "./mascot-figure";

const FAQ_ITEMS = [
  {
    q: "Apakah benar cukup 1× bayar untuk berdua (2 akun)?",
    a: "Benar. Setelah Anda mengaktifkan Couple Pass, Anda langsung mendapatkan kode undangan (invite code) untuk pasangan. Pasangan cukup masuk lewat tautan undangan tersebut dan langsung terhubung ke workspace yang sama tanpa perlu membayar ulang.",
  },
  {
    q: "Apakah ada biaya langganan bulanan atau perpanjangan tahunan?",
    a: "Tidak ada. Seluruh paket NikahPlan bersifat satu kali bayar untuk seumur hidup — tidak ada tagihan otomatis, tidak ada biaya tersembunyi, dan seluruh data tetap bisa diakses bahkan setelah acara selesai.",
  },
  {
    q: "Apakah saya bisa upgrade dari Wedding Only ke Complete Pass nanti?",
    a: "Bisa kapan saja. Jika Anda memulai dari Wedding Only Pass, Anda tinggal membayar selisih harga saja melalui menu Profil untuk membuka Dompet Honeymoon dan Undangan Pernikahan Online.",
  },
  {
    q: "Apakah laporan anggaran dan daftar RSVP tamu bisa diunduh?",
    a: "Ya. Anda dapat mengekspor laporan anggaran lengkap (vendor, termin, sumber dana keluarga, angpao, dan bulan madu) ke format PDF maupun Excel (.xlsx), serta mengunduh daftar konfirmasi RSVP tamu ke Excel untuk kebutuhan katering atau WO.",
  },
  {
    q: "Bagaimana jika saya mengalami kendala pembayaran atau butuh bantuan?",
    a: "Tim Customer Service kami siap membantu melalui fitur Tiket Bantuan 2 arah di dalam aplikasi maupun lewat WhatsApp & Email resmi. Untuk kendala transaksi ganda atau aktivasi, berlaku garansi pengembalian dana penuh sesuai Syarat & Ketentuan.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-white py-16 sm:py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Header + Friendly Thinking FAQ Mascot */}
          <div
            data-gsap="reveal"
            className="lg:col-span-4 text-center lg:text-left space-y-5"
          >
            <div className="space-y-3">
              <span className="inline-flex items-center rounded-full bg-[#edf1fc] px-3.5 py-1 text-xs font-medium text-[#323338]">
                Pertanyaan Umum
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.25] tracking-[-0.02em] text-[#323338]">
                Sering ditanyakan sebelum memulai
              </h2>
              <p className="text-sm sm:text-base font-normal text-[#535768] max-w-xl mx-auto lg:mx-0">
                Transparan sejak awal, tanpa biaya tersembunyi.
              </p>
            </div>

            <div className="flex justify-center lg:justify-start pt-1">
              <MascotFigure
                src="/images/mascot/mascot-half-faq.webp"
                alt="Maskot NikahPlan memegang buku panduan siap menjawab pertanyaan"
                width={404}
                height={580}
                speech="Masih bingung? Cek di sini ya!"
                speechAlign="left"
                imageClassName="w-[152px] sm:w-[178px]"
              />
            </div>
          </div>

          {/* Right Column: FAQ Accordion */}
          <div
            data-gsap="reveal"
            className="lg:col-span-8 divide-y divide-[#dddfeb] rounded-[24px] border border-[#dddfeb] bg-white shadow-soft overflow-hidden"
          >
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="bg-white">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4.5 text-left hover:bg-[#f0f3ff]/50 transition-colors"
                >
                  <span className="text-sm sm:text-base font-medium text-[#323338]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isOpen
                        ? "rotate-180 text-[#6161ff]"
                        : "text-[#808080]"
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 pt-0.5 text-sm font-normal leading-relaxed text-[#535768]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}
