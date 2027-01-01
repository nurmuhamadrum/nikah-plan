import type { PlanType } from "@/types/database";

export interface PlanDefinition {
  id: PlanType;
  name: string;
  tagline: string;
  price: number;
  originalPrice: number;
  badge?: string;
  recommended?: boolean;
  features: {
    label: string;
    included: boolean;
  }[];
}

export const PLANS: Record<PlanType, PlanDefinition> = {
  WEDDING_ONLY: {
    id: "WEDDING_ONLY",
    name: "Wedding Only Pass",
    tagline: "Fokus rapi mengatur budget, vendor & bagi biaya 2 keluarga hingga hari H.",
    price: 49000,
    originalPrice: 99000,
    features: [
      { label: "1× bayar seumur hidup untuk 2 akun pasangan", included: true },
      { label: "Atur Budget Otomatis & Pisah Biaya 2 Keluarga", included: true },
      { label: "Catat Vendor, Jadwal DP & Simpan Foto Bukti Bayar", included: true },
      { label: "Catat Amplop Angpao & Kado Resepsi + Ekspor PDF/Excel", included: true },
      { label: "Bisa Di-install di HP (Android & iPhone) & Tetap Jalan Offline", included: true },
      { label: "Rencana Honeymoon & Dompet Multi-Mata Uang", included: false },
      { label: "Kalkulator Uang Saku Harian & Checklist Travel", included: false },
      { label: "Undangan Digital 12 Tema Anak Muda + Musik + Kirim WA & RSVP", included: false },
      { label: "Tabungan Bersama & Proyeksi Cashflow Menuju Hari-H", included: false },
      { label: "Rundown Acara (Salin WA), Dokumen KUA, Seserahan & Timeline H-12", included: false },
    ],
  },
  COMPLETE_PASS: {
    id: "COMPLETE_PASS",
    name: "Complete Couple Pass",
    tagline: "Paket terlengkap: Budget + Undangan Digital + Tabungan, Rundown, KUA, Seserahan, Timeline & Honeymoon.",
    price: 59000,
    originalPrice: 149000,
    badge: "Paling Hemat",
    recommended: true,
    features: [
      { label: "1× bayar seumur hidup untuk 2 akun pasangan", included: true },
      { label: "Atur Budget Otomatis & Pisah Biaya 2 Keluarga", included: true },
      { label: "Catat Vendor, Jadwal DP & Simpan Foto Bukti Bayar", included: true },
      { label: "Alokasi Saldo Angpao Langsung ke Dana Honeymoon", included: true },
      { label: "Bisa Di-install di HP (Android & iPhone) & Tetap Jalan Offline", included: true },
      { label: "Rencana Honeymoon & Dompet Multi-Mata Uang", included: true },
      { label: "Kalkulator Uang Saku Harian & Checklist Travel", included: true },
      { label: "Undangan Digital 12 Tema Anak Muda + Musik + Kirim WA & RSVP", included: true },
      { label: "Tabungan Bersama & Proyeksi Cashflow Menuju Hari-H", included: true },
      { label: "Rundown Acara (Salin WA), Dokumen KUA, Seserahan & Timeline H-12", included: true },
    ],
  },
};

export interface PromoCodeRule {
  code: string;
  discountPercent?: number;
  discountFixed?: number;
  description: string;
}

const PROMO_CODES: Record<string, PromoCodeRule> = {
  NIKAH2027: {
    code: "NIKAH2027",
    discountPercent: 15,
    description: "Diskon 15% Spesial Calon Pengantin 2026",
  },
  COUPLE20: {
    code: "COUPLE20",
    discountFixed: 20000,
    description: "Potongan langsung Rp20.000",
  },
  EARLYBIRD: {
    code: "EARLYBIRD",
    discountPercent: 20,
    description: "Diskon 20% Early Bird",
  },
};

export function validatePromoCode(
  rawCode: string | null | undefined,
  basePrice: number
): {
  valid: boolean;
  code: string | null;
  discountAmount: number;
  finalAmount: number;
  description?: string;
} {
  if (!rawCode || !rawCode.trim()) {
    return { valid: false, code: null, discountAmount: 0, finalAmount: basePrice };
  }
  const normalized = rawCode.trim().toUpperCase();
  const rule = PROMO_CODES[normalized];
  if (!rule) {
    return { valid: false, code: null, discountAmount: 0, finalAmount: basePrice };
  }

  let discountAmount = 0;
  if (rule.discountPercent) {
    discountAmount = Math.round((basePrice * rule.discountPercent) / 100);
  } else if (rule.discountFixed) {
    discountAmount = Math.min(rule.discountFixed, basePrice - 10000);
  }

  return {
    valid: true,
    code: rule.code,
    discountAmount,
    finalAmount: Math.max(10000, basePrice - discountAmount),
    description: rule.description,
  };
}

export interface PreviewAllocationSlice {
  key: string;
  name: string;
  percentage: number;
  amount: number;
  color: string;
  locked?: boolean;
  tip: string;
}

/**
 * Menghitung simulasi alokasi anggaran pernikahan sesuai referensi UI NikahPlan
 * dan menyesuaikan porsi katering secara dinamis berdasarkan jumlah tamu (pax).
 */
export function calculateWeddingPreview(
  totalBudget: number,
  guestCount: number
): {
  slices: PreviewAllocationSlice[];
  costPerGuest: number;
  recommendedCateringPerPax: number;
  suggestedEmergencyFund: number;
} {
  // Penyesuaian halus porsi katering berdasarkan rasio tamu vs budget
  const costPerGuest = guestCount > 0 ? totalBudget / guestCount : 0;
  const cateringPct = costPerGuest < 350000 ? 50 : costPerGuest > 750000 ? 40 : 45;
  const decorPhotoPct = 25;
  const attireMuaPct = 15;
  const otherPct = 100 - cateringPct - decorPhotoPct - attireMuaPct;

  const slices: PreviewAllocationSlice[] = [
    {
      key: "catering_venue",
      name: "Katering & Venue",
      percentage: cateringPct,
      amount: Math.round((totalBudget * cateringPct) / 100),
      color: "#6161ff",
      locked: false,
      tip: `Estimasi ±Rp${Math.round(((totalBudget * (cateringPct / 100)) * 0.65) / Math.max(1, guestCount)).toLocaleString("id-ID")}/pax untuk makanan & gedung`,
    },
    {
      key: "decor_photo",
      name: "Dekorasi & Dokumentasi",
      percentage: decorPhotoPct,
      amount: Math.round((totalBudget * decorPhotoPct) / 100),
      color: "#0073ea",
      locked: false,
      tip: "Termasuk pelaminan, lighting, foto & video liputan hari H",
    },
    {
      key: "attire_mua",
      name: "Pakaian & Rias",
      percentage: attireMuaPct,
      amount: Math.round((totalBudget * attireMuaPct) / 100),
      color: "#fdab3d",
      locked: true,
      tip: "Rincian MUA pengantin, busana keluarga & seragam panitia",
    },
    {
      key: "others",
      name: "Seserahan, WO & Dana Darurat",
      percentage: otherPct,
      amount: Math.round((totalBudget * otherPct) / 100),
      color: "#9d50dd",
      locked: true,
      tip: "Termasuk cadangan 10% untuk biaya tak terduga & angpao bridge",
    },
  ];

  return {
    slices,
    costPerGuest: Math.round(costPerGuest),
    recommendedCateringPerPax: Math.round(
      ((totalBudget * (cateringPct / 100)) * 0.65) / Math.max(1, guestCount)
    ),
    suggestedEmergencyFund: Math.round(totalBudget * 0.1),
  };
}
