import type {
  KuaDocStatus,
  KuaOwnerSide,
  RundownPhase,
  RundownStatus,
  SeserahanItemType,
  SeserahanStatus,
  WeddingTaskAssignee,
  WeddingTaskPhase,
  WeddingTaskPriority,
} from "@/types/database";

export interface RundownTemplateItem {
  event_phase: RundownPhase;
  start_time: string;
  end_time: string;
  title: string;
  pic: string;
  location: string;
  notes: string;
  status: RundownStatus;
}

export const DEFAULT_RUNDOWN_TEMPLATE: RundownTemplateItem[] = [
  {
    event_phase: "PERSIAPAN",
    start_time: "04:30",
    end_time: "06:30",
    title: "Makeup & Busana Pengantin Wanita dan Ibu",
    pic: "MUA & Tim Attire",
    location: "Ruang Rias Utama",
    notes: "Siapkan kebaya akad, melati segar, dan aksesori kepala.",
    status: "PLANNED",
  },
  {
    event_phase: "PERSIAPAN",
    start_time: "06:00",
    end_time: "07:00",
    title: "Persiapan Pengantin Pria, Keluarga & Cek Sound",
    pic: "WO & Tim Dokumentasi",
    location: "Ruang Rias Pria & Area Akad",
    notes: "Foto detail cincin, mahar, seserahan, dan cek mic penghulu.",
    status: "PLANNED",
  },
  {
    event_phase: "AKAD",
    start_time: "07:30",
    end_time: "08:00",
    title: "Penyambutan Rombongan Pengantin Pria & Serah Terima Seserahan",
    pic: "MC Akad & Jubir 2 Keluarga",
    location: "Pintu Masuk Area Akad",
    notes: "Pengalungan bunga melati dan penyerahan simbolis seserahan.",
    status: "PLANNED",
  },
  {
    event_phase: "AKAD",
    start_time: "08:00",
    end_time: "09:00",
    title: "Prosesi Ijab Kabul, Khutbah Nikah & Penandatanganan Buku Nikah",
    pic: "Penghulu KUA, Wali & Saksi",
    location: "Meja Akad Nikah",
    notes: "Pastikan berkas KUA, mahar, dan cincin sudah di meja akad.",
    status: "PLANNED",
  },
  {
    event_phase: "AKAD",
    start_time: "09:00",
    end_time: "09:45",
    title: "Sungkeman, Foto Keluarga Inti & Ramah Tamah Akad",
    pic: "MC, Fotografer & WO",
    location: "Pelaminan / Area Akad",
    notes: "Urutan foto: Orang tua kedua pihak, saudara kandung, keluarga besar.",
    status: "PLANNED",
  },
  {
    event_phase: "PERSIAPAN",
    start_time: "09:45",
    end_time: "10:45",
    title: "Retouch Makeup & Ganti Busana Resepsi",
    pic: "MUA, Attire & Runner WO",
    location: "Ruang Rias Pengantin",
    notes: "Pengantin makan ringan sebelum kirab resepsi dimulai.",
    status: "PLANNED",
  },
  {
    event_phase: "RESEPSI",
    start_time: "11:00",
    end_time: "11:20",
    title: "Kirab Pengantin & Pembukaan Resepsi",
    pic: "MC Resepsi & Entertainment",
    location: "Hall Utama Resepsi",
    notes: "Lagu masuk pengantin sudah dicek dengan tim band/sound.",
    status: "PLANNED",
  },
  {
    event_phase: "RESEPSI",
    start_time: "11:20",
    end_time: "13:00",
    title: "Salam Salaman, Jamuan Tamu & Sesi Foto VIP/Sahabat",
    pic: "WO, Catering & Fotografer",
    location: "Pelaminan & Area Catering",
    notes: "Tim penerima tamu menjaga kotak angpao dan QR buku tamu.",
    status: "PLANNED",
  },
  {
    event_phase: "RESEPSI",
    start_time: "13:00",
    end_time: "13:30",
    title: "Lempar Buket, Penutupan & Foto Tim Vendor",
    pic: "MC & WO",
    location: "Hall Utama",
    notes: "Serah terima kotak angpao & sisa kado ke PIC keluarga.",
    status: "PLANNED",
  },
];

export interface KuaDocTemplateItem {
  owner_side: KuaOwnerSide;
  doc_code: string;
  title: string;
  institution: string;
  status: KuaDocStatus;
  notes: string;
}

export const DEFAULT_KUA_TEMPLATE: KuaDocTemplateItem[] = [
  {
    owner_side: "GROOM",
    doc_code: "RT/RW",
    title: "Surat Pengantar RT/RW Calon Pengantin Pria",
    institution: "RT / RW Domisili Pria",
    status: "TODO",
    notes: "Bawa fotokopi KTP & KK untuk tanda tangan RT dan RW.",
  },
  {
    owner_side: "GROOM",
    doc_code: "N1-N4",
    title: "Formulir N1, N2 & N4 Kelurahan Pria",
    institution: "Kelurahan / Desa Pria",
    status: "TODO",
    notes: "Pengantar nikah, permohonan kehendak nikah, dan persetujuan orang tua.",
  },
  {
    owner_side: "GROOM",
    doc_code: "KTP/KK",
    title: "Fotokopi KTP, KK, Akta Lahir & Ijazah Terakhir Pria",
    institution: "Dokumen Pribadi Pria",
    status: "TODO",
    notes: "Siapkan masing-masing 2–3 lembar fotokopi legal/jelas.",
  },
  {
    owner_side: "GROOM",
    doc_code: "NUMPANG",
    title: "Surat Rekomendasi Numpang Nikah (Jika Beda Kecamatan)",
    institution: "KUA Domisili Pria",
    status: "TODO",
    notes: "Wajib jika lokasi akad berada di kecamatan domisili pengantin wanita.",
  },
  {
    owner_side: "BRIDE",
    doc_code: "RT/RW",
    title: "Surat Pengantar RT/RW Calon Pengantin Wanita",
    institution: "RT / RW Domisili Wanita",
    status: "TODO",
    notes: "Bawa fotokopi KTP, KK, dan data calon suami.",
  },
  {
    owner_side: "BRIDE",
    doc_code: "N1-N4",
    title: "Formulir N1, N2 & N4 Kelurahan Wanita",
    institution: "Kelurahan / Desa Wanita",
    status: "TODO",
    notes: "Lampirkan KTP wali nikah (ayah kandung / wali nasab).",
  },
  {
    owner_side: "BRIDE",
    doc_code: "KTP/KK",
    title: "Fotokopi KTP, KK, Akta Lahir & Ijazah Terakhir Wanita",
    institution: "Dokumen Pribadi Wanita",
    status: "TODO",
    notes: "Pastikan ejaan nama sama persis antara KTP, KK, dan Akta.",
  },
  {
    owner_side: "BRIDE",
    doc_code: "TT",
    title: "Surat Keterangan Kesehatan & Imunisasi TT (Tetanus)",
    institution: "Puskesmas Setempat",
    status: "TODO",
    notes: "Lakukan pemeriksaan calon pengantin (Catin) minimal H-30.",
  },
  {
    owner_side: "JOINT",
    doc_code: "FOTO",
    title: "Pas Foto Latar Biru 2×3 (4 lbr) & 4×6 (2 lbr) + Softfile",
    institution: "Studio Foto",
    status: "TODO",
    notes: "Berpakaian rapi/kemeja putih, wajah menghadap depan untuk buku nikah.",
  },
  {
    owner_side: "JOINT",
    doc_code: "SAKSI",
    title: "Fotokopi KTP Wali Nikah & 2 Orang Saksi Nikah",
    institution: "Keluarga Kedua Pihak",
    status: "TODO",
    notes: "Siapkan 1 saksi dari pihak pria dan 1 saksi dari pihak wanita.",
  },
  {
    owner_side: "JOINT",
    doc_code: "SIMKAH",
    title: "Daftar Online SIMKAH & Serahkan Berkas Fisik ke KUA (Min. H-10 Kerja)",
    institution: "KUA Lokasi Akad / simkah4.kemenag.go.id",
    status: "TODO",
    notes: "Konfirmasi jadwal penghulu & ikut Bimbingan Perkawinan (Bimwin).",
  },
];

export interface SeserahanTemplateItem {
  item_type: SeserahanItemType;
  category: string;
  title: string;
  estimated_price: number;
  status: SeserahanStatus;
  box_label: string;
  notes: string;
}

export const DEFAULT_SESERAHAN_TEMPLATE: SeserahanTemplateItem[] = [
  {
    item_type: "MAHAR",
    category: "Mahar",
    title: "Logam Mulia / Perhiasan Emas & Frame Mahar",
    estimated_price: 8500000,
    status: "PLANNED",
    box_label: "Frame Mahar",
    notes: "Sesuaikan gramasi & tanggal cantik sesuai kesepakatan.",
  },
  {
    item_type: "MAHAR",
    category: "Ibadah",
    title: "Seperangkat Alat Sholat (Mukena, Sajadah, Al-Qur'an)",
    estimated_price: 1200000,
    status: "PLANNED",
    box_label: "Box 1",
    notes: "Pilih warna mukena senada dengan tema seserahan.",
  },
  {
    item_type: "SESERAHAN",
    category: "Skincare & Makeup",
    title: "Paket Skincare & Makeup Harian Pengantin Wanita",
    estimated_price: 2500000,
    status: "PLANNED",
    box_label: "Box 2",
    notes: "Beli sesuai merek rutin yang biasa dipakai pasangan.",
  },
  {
    item_type: "SESERAHAN",
    category: "Perawatan Tubuh",
    title: "Bodycare, Parfum & Handuk Couple",
    estimated_price: 1100000,
    status: "PLANNED",
    box_label: "Box 3",
    notes: "Sabun, body lotion, parfum favorit, dan set handuk.",
  },
  {
    item_type: "SESERAHAN",
    category: "Busana",
    title: "Kebaya / Dress, Kain Batik & Hijab / Selendang",
    estimated_price: 2200000,
    status: "PLANNED",
    box_label: "Box 4",
    notes: "Pastikan ukuran pas atau berupa bahan kain siap jahit.",
  },
  {
    item_type: "SESERAHAN",
    category: "Aksesoris",
    title: "Tas & Sepatu / Heels Pengantin Wanita",
    estimated_price: 2000000,
    status: "PLANNED",
    box_label: "Box 5",
    notes: "Cek ukuran sepatu dan warna netral mudah dipadukan.",
  },
  {
    item_type: "SESERAHAN",
    category: "Makanan & Kue",
    title: "Kue Tradisional (Wajik, Jenang) & Buah Segar",
    estimated_price: 650000,
    status: "PLANNED",
    box_label: "Box 6",
    notes: "Pesan H-1 agar masih segar saat akad nikah.",
  },
  {
    item_type: "ANGSUL_ANGSUL",
    category: "Busana Pria",
    title: "Kemeja Batik, Celana Bahan, Sepatu & Jam Tangan Pria",
    estimated_price: 2500000,
    status: "PLANNED",
    box_label: "Balasan 1",
    notes: "Hantaran balasan dari keluarga wanita untuk pengantin pria.",
  },
  {
    item_type: "HADIAH_KELUARGA",
    category: "Kain Seragam",
    title: "Kain Seragam Keluarga Inti & Bridesmaid / Groomsmen",
    estimated_price: 3000000,
    status: "PLANNED",
    box_label: "Hampers Keluarga",
    notes: "Bagikan minimal H-2 bulan agar sempat dijahit.",
  },
];

export interface WeddingTaskTemplateItem {
  phase: WeddingTaskPhase;
  title: string;
  assignee: WeddingTaskAssignee;
  priority: WeddingTaskPriority;
  notes: string;
}

export const DEFAULT_TIMELINE_TEMPLATE: WeddingTaskTemplateItem[] = [
  // H-12 Bulan
  {
    phase: "H_MINUS_12",
    title: "Tentukan tanggal pernikahan, konsep acara & estimasi jumlah tamu",
    assignee: "BOTH",
    priority: "HIGH",
    notes: "Diskusikan bersama orang tua kedua belah pihak.",
  },
  {
    phase: "H_MINUS_12",
    title: "Tetapkan total budget & porsi kontribusi 2 keluarga di NikahPlan",
    assignee: "BOTH",
    priority: "HIGH",
    notes: "Aktifkan target tabungan bulanan bersama sejak awal.",
  },
  {
    phase: "H_MINUS_12",
    title: "Survei & kunci DP Venue / Gedung Resepsi",
    assignee: "BOTH",
    priority: "HIGH",
    notes: "Venue favorit biasanya penuh 8–12 bulan sebelumnya.",
  },
  // H-9 Bulan
  {
    phase: "H_MINUS_9",
    title: "Pilih & kunci DP Catering (lakukan test food)",
    assignee: "BOTH",
    priority: "HIGH",
    notes: "Bandingkan minimal 3 kandidat vendor di menu Vendor.",
  },
  {
    phase: "H_MINUS_9",
    title: "Booking Wedding Organizer (WO), MUA & Tim Dokumentasi",
    assignee: "BOTH",
    priority: "HIGH",
    notes: "Pastikan kontrak mencantumkan jam kerja dan jumlah kru.",
  },
  {
    phase: "H_MINUS_9",
    title: "Tentukan tema dekorasi & booking vendor Dekorasi",
    assignee: "BRIDE",
    priority: "MEDIUM",
    notes: "Kumpulkan referensi palet warna pelaminan & meja akad.",
  },
  // H-6 Bulan
  {
    phase: "H_MINUS_6",
    title: "Pesan cincin nikah & mulai cicil pembelian isi seserahan",
    assignee: "GROOM",
    priority: "HIGH",
    notes: "Catat di menu Seserahan & Hadiah agar budget terkontrol.",
  },
  {
    phase: "H_MINUS_6",
    title: "Pilih busana akad/resepsi & bagikan kain seragam keluarga",
    assignee: "BRIDE",
    priority: "MEDIUM",
    notes: "Berikan waktu jahit yang cukup untuk keluarga & panitia.",
  },
  {
    phase: "H_MINUS_6",
    title: "Booking MC, Entertainment/Musik & Souvenir tamu",
    assignee: "BOTH",
    priority: "MEDIUM",
    notes: "Sesuaikan jumlah souvenir dengan 60–70% jumlah undangan.",
  },
  // H-3 Bulan
  {
    phase: "H_MINUS_3",
    title: "Mulai urus berkas RT/RW, Kelurahan (N1-N4) & Imunisasi TT",
    assignee: "BOTH",
    priority: "HIGH",
    notes: "Pantau kelengkapan berkas di menu Dokumen KUA & Legal.",
  },
  {
    phase: "H_MINUS_3",
    title: "Finalisasi daftar tamu & siapkan Undangan Digital di NikahPlan",
    assignee: "BOTH",
    priority: "HIGH",
    notes: "Aktifkan RSVP & amplop digital lalu tes kirim tautan WhatsApp.",
  },
  {
    phase: "H_MINUS_3",
    title: "Lakukan sesi foto Prewedding & fitting baju pertama",
    assignee: "BOTH",
    priority: "MEDIUM",
    notes: "Hasil foto bisa langsung dipasang di galeri Undangan Digital.",
  },
  // H-1 Bulan
  {
    phase: "H_MINUS_1",
    title: "Daftar SIMKAH & serahkan seluruh berkas fisik ke KUA (Min. H-10 kerja)",
    assignee: "GROOM",
    priority: "HIGH",
    notes: "Konfirmasi jadwal penghulu dan ikut Bimbingan Perkawinan.",
  },
  {
    phase: "H_MINUS_1",
    title: "Technical Meeting bersama seluruh vendor & panitia keluarga",
    assignee: "WO",
    priority: "HIGH",
    notes: "Bagikan jadwal dari menu Rundown Acara ke grup WhatsApp.",
  },
  {
    phase: "H_MINUS_1",
    title: "Pelunasan seluruh termin vendor & finalisasi jumlah porsi catering",
    assignee: "BOTH",
    priority: "HIGH",
    notes: "Cek semua status Lunas & foto bukti bayar di menu Vendor.",
  },
  {
    phase: "H_MINUS_1",
    title: "Kirim Undangan Digital ke seluruh tamu & hias kotak seserahan",
    assignee: "BRIDE",
    priority: "HIGH",
    notes: "Kirim H-14 s/d H-7 agar tamu sempat mengisi konfirmasi RSVP.",
  },
  // Hari-H
  {
    phase: "H_DAY",
    title: "Pastikan mahar, cincin nikah, KTP & berkas KUA dibawa ke meja akad",
    assignee: "FAMILY",
    priority: "HIGH",
    notes: "Tunjuk 1 orang PIC keluarga khusus untuk memegang mahar & cincin.",
  },
  {
    phase: "H_DAY",
    title: "Koordinasi penjaga kotak angpao, buku tamu & kado resepsi",
    assignee: "FAMILY",
    priority: "HIGH",
    notes: "Catat hasil amplop & kado langsung di menu Angpao NikahPlan.",
  },
  // Pasca Nikah
  {
    phase: "POST_WEDDING",
    title: "Rekap total Angpao & alokasikan ke Dompet Honeymoon / Tabungan",
    assignee: "BOTH",
    priority: "MEDIUM",
    notes: "Gunakan fitur Angpao & Gift Bridge untuk rekap cepat.",
  },
  {
    phase: "POST_WEDDING",
    title: "Urus pembaruan KK & KTP baru (status menikah) di Dukcapil",
    assignee: "BOTH",
    priority: "LOW",
    notes: "Bawa fotokopi buku nikah, KK lama, dan KTP kedua pihak.",
  },
];

export const RUNDOWN_PHASE_META: Record<
  RundownPhase,
  { label: string; badgeClass: string }
> = {
  PERSIAPAN: {
    label: "Persiapan",
    badgeClass: "bg-[#f0f3ff] text-[#6161ff] border-[#6161ff]/20",
  },
  AKAD: {
    label: "Akad / Pemberkatan",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  RESEPSI: {
    label: "Resepsi",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  LAINNYA: {
    label: "Lainnya",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export const TASK_PHASE_META: Record<
  WeddingTaskPhase,
  { label: string; shortLabel: string; monthsBefore: number }
> = {
  H_MINUS_12: { label: "H-12 Bulan — Pondasi & Venue", shortLabel: "H-12 Bln", monthsBefore: 12 },
  H_MINUS_9: { label: "H-9 Bulan — Vendor Utama", shortLabel: "H-9 Bln", monthsBefore: 9 },
  H_MINUS_6: { label: "H-6 Bulan — Busana & Seserahan", shortLabel: "H-6 Bln", monthsBefore: 6 },
  H_MINUS_3: { label: "H-3 Bulan — Berkas KUA & Undangan", shortLabel: "H-3 Bln", monthsBefore: 3 },
  H_MINUS_1: { label: "H-1 Bulan — Finalisasi & Pelunasan", shortLabel: "H-1 Bln", monthsBefore: 1 },
  H_DAY: { label: "Hari-H — Eksekusi & Akad/Resepsi", shortLabel: "Hari-H", monthsBefore: 0 },
  POST_WEDDING: { label: "Pasca Nikah — Rekap & Dukcapil", shortLabel: "Pasca", monthsBefore: -1 },
};

export const TASK_PHASE_ORDER: WeddingTaskPhase[] = [
  "H_MINUS_12",
  "H_MINUS_9",
  "H_MINUS_6",
  "H_MINUS_3",
  "H_MINUS_1",
  "H_DAY",
  "POST_WEDDING",
];
