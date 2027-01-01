import type { WorkspaceBundle } from "@/lib/workspace-data";
import type {
  InvitationRsvp,
  Profile,
  WeddingInvitation,
} from "@/types/database";
import {
  DEFAULT_CLOSING_MESSAGE,
  DEFAULT_OPENING_QUOTE,
  DEFAULT_QUOTE_SOURCE,
} from "@/lib/invitation-themes";

export const DEMO_WORKSPACE_ID = "demo-nikahplan-local";

const DEMO_BUNDLE_STORAGE_KEY = "nikahplan_demo_bundle_v1";
const DEMO_INVITATION_STORAGE_KEY = "nikahplan_demo_invitation_v1";

export function isDemoWorkspace(workspaceId: string | null | undefined): boolean {
  return workspaceId === DEMO_WORKSPACE_ID;
}

function futureDateStr(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split("T")[0];
}

export function createDemoProfile(): Profile {
  const now = new Date().toISOString();
  return {
    id: "demo-user-local",
    full_name: "Dimas & Nadya (Demo)",
    email: "demo@nikahplan.id",
    avatar_url: null,
    has_paid: true,
    is_admin: false,
    active_workspace_id: DEMO_WORKSPACE_ID,
    created_at: now,
    updated_at: now,
  };
}

export function createDemoWorkspaceBundle(): WorkspaceBundle {
  const now = new Date().toISOString();
  const weddingDate = futureDateStr(118);
  const honeymoonStart = futureDateStr(124);
  const honeymoonEnd = futureDateStr(130);

  return {
    workspace: {
      id: DEMO_WORKSPACE_ID,
      couple_title: "Dimas & Nadya",
      wedding_date: weddingDate,
      guest_estimate: 300,
      wedding_budget_target: 120000000,
      honeymoon_destination: "Bali & Ubud",
      honeymoon_start_date: honeymoonStart,
      honeymoon_end_date: honeymoonEnd,
      honeymoon_currency: "IDR",
      honeymoon_exchange_rate: 1,
      honeymoon_budget_target: 18000000,
      monthly_saving_groom: 4500000,
      monthly_saving_bride: 3500000,
      plan: "COMPLETE_PASS",
      invite_code: "DEMO2026",
      referral_code: "REF-DEMO01",
      onboarding_completed: true,
      created_at: now,
      updated_at: now,
    },
    categories: [
      {
        id: "demo-cat-venue",
        workspace_id: DEMO_WORKSPACE_ID,
        phase: "WEDDING",
        name: "Venue & Katering",
        icon: "utensils",
        allocated_amount: 60000000,
        sort_order: 1,
        created_at: now,
      },
      {
        id: "demo-cat-decor",
        workspace_id: DEMO_WORKSPACE_ID,
        phase: "WEDDING",
        name: "Dekorasi & Dokumentasi",
        icon: "camera",
        allocated_amount: 26000000,
        sort_order: 2,
        created_at: now,
      },
      {
        id: "demo-cat-attire",
        workspace_id: DEMO_WORKSPACE_ID,
        phase: "WEDDING",
        name: "Busana & MUA",
        icon: "sparkles",
        allocated_amount: 18000000,
        sort_order: 3,
        created_at: now,
      },
      {
        id: "demo-cat-other",
        workspace_id: DEMO_WORKSPACE_ID,
        phase: "WEDDING",
        name: "WO, Seserahan & KUA",
        icon: "heart",
        allocated_amount: 16000000,
        sort_order: 4,
        created_at: now,
      },
      {
        id: "demo-cat-hm-pre",
        workspace_id: DEMO_WORKSPACE_ID,
        phase: "HONEYMOON_PRE",
        name: "Tiket & Villa Ubud",
        icon: "plane",
        allocated_amount: 11000000,
        sort_order: 5,
        created_at: now,
      },
      {
        id: "demo-cat-hm-trip",
        workspace_id: DEMO_WORKSPACE_ID,
        phase: "HONEYMOON_ONTRIP",
        name: "Kuliner & Wisata",
        icon: "coffee",
        allocated_amount: 7000000,
        sort_order: 6,
        created_at: now,
      },
    ],
    items: [
      {
        id: "demo-item-1",
        workspace_id: DEMO_WORKSPACE_ID,
        category_id: "demo-cat-venue",
        phase: "WEDDING",
        title: "Gedung & Katering 600 Porsi (Rasa Nusantara)",
        vendor_contact: "081234567890 (Mba Rani)",
        notes: "Bonus 2 gubukan es krim & free ruang akad",
        estimated_cost: 58000000,
        deal_cost: 54000000,
        currency: "IDR",
        foreign_amount: null,
        is_booked: true,
        candidates: [
          {
            id: "demo-cand-1",
            name: "Rasa Nusantara Catering",
            price: 54000000,
            bonus: "Free 2 gubukan + ruang akad",
          },
          {
            id: "demo-cand-2",
            name: "Sari Indah Ballroom",
            price: 61000000,
            bonus: "Free sound system",
          },
        ],
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-item-2",
        workspace_id: DEMO_WORKSPACE_ID,
        category_id: "demo-cat-decor",
        phase: "WEDDING",
        title: "Dekorasi Pelaminan & Lighting (Lentera Decor)",
        vendor_contact: "081398765432 (Mas Ardi)",
        notes: "Tema clean garden + fresh flower",
        estimated_cost: 15000000,
        deal_cost: 14500000,
        currency: "IDR",
        foreign_amount: null,
        is_booked: true,
        candidates: [],
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-item-3",
        workspace_id: DEMO_WORKSPACE_ID,
        category_id: "demo-cat-decor",
        phase: "WEDDING",
        title: "Foto & Video Liputan (Kala Visual)",
        vendor_contact: "085712345678",
        notes: "All files + cinematic teaser 1 menit",
        estimated_cost: 11000000,
        deal_cost: 10500000,
        currency: "IDR",
        foreign_amount: null,
        is_booked: true,
        candidates: [],
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-item-4",
        workspace_id: DEMO_WORKSPACE_ID,
        category_id: "demo-cat-attire",
        phase: "WEDDING",
        title: "MUA & Busana Pengantin + Orang Tua",
        vendor_contact: "081987654321 (Kak Sinta)",
        notes: "Termasuk test makeup H-30",
        estimated_cost: 16500000,
        deal_cost: 16000000,
        currency: "IDR",
        foreign_amount: null,
        is_booked: true,
        candidates: [],
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-item-5",
        workspace_id: DEMO_WORKSPACE_ID,
        category_id: "demo-cat-other",
        phase: "WEDDING",
        title: "Wedding Organizer Hari-H (6 Crew)",
        vendor_contact: "082155667788",
        notes: "Sudah termasuk technical meeting keluarga",
        estimated_cost: 9500000,
        deal_cost: 9000000,
        currency: "IDR",
        foreign_amount: null,
        is_booked: false,
        candidates: [],
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-item-6",
        workspace_id: DEMO_WORKSPACE_ID,
        category_id: "demo-cat-hm-pre",
        phase: "HONEYMOON_PRE",
        title: "Tiket PP Jakarta–Bali & Private Pool Villa 4 Malam",
        vendor_contact: null,
        notes: "Ubud area, termasuk floating breakfast",
        estimated_cost: 11000000,
        deal_cost: 10200000,
        currency: "IDR",
        foreign_amount: null,
        is_booked: true,
        candidates: [],
        created_at: now,
        updated_at: now,
      },
    ],
    payments: [
      {
        id: "demo-pay-1",
        workspace_id: DEMO_WORKSPACE_ID,
        item_id: "demo-item-1",
        label: "DP 1 Katering & Gedung",
        amount: 20000000,
        funding: "JOINT",
        due_date: futureDateStr(-14),
        is_paid: true,
        paid_date: futureDateStr(-14),
        receipt_url: null,
        updated_at: now,
        created_at: now,
      },
      {
        id: "demo-pay-2",
        workspace_id: DEMO_WORKSPACE_ID,
        item_id: "demo-item-1",
        label: "Pelunasan H-14 Katering",
        amount: 34000000,
        funding: "GROOM_FAMILY",
        due_date: futureDateStr(21),
        is_paid: false,
        paid_date: null,
        receipt_url: null,
        updated_at: now,
        created_at: now,
      },
      {
        id: "demo-pay-3",
        workspace_id: DEMO_WORKSPACE_ID,
        item_id: "demo-item-2",
        label: "Booking Fee Dekorasi",
        amount: 5000000,
        funding: "BRIDE_FAMILY",
        due_date: futureDateStr(-5),
        is_paid: true,
        paid_date: futureDateStr(-5),
        receipt_url: null,
        updated_at: now,
        created_at: now,
      },
      {
        id: "demo-pay-4",
        workspace_id: DEMO_WORKSPACE_ID,
        item_id: "demo-item-3",
        label: "DP 50% Dokumentasi",
        amount: 5250000,
        funding: "JOINT",
        due_date: futureDateStr(6),
        is_paid: false,
        paid_date: null,
        receipt_url: null,
        updated_at: now,
        created_at: now,
      },
      {
        id: "demo-pay-5",
        workspace_id: DEMO_WORKSPACE_ID,
        item_id: "demo-item-4",
        label: "DP MUA & Busana",
        amount: 6000000,
        funding: "BRIDE_FAMILY",
        due_date: futureDateStr(-2),
        is_paid: true,
        paid_date: futureDateStr(-2),
        receipt_url: null,
        updated_at: now,
        created_at: now,
      },
      {
        id: "demo-pay-6",
        workspace_id: DEMO_WORKSPACE_ID,
        item_id: "demo-item-6",
        label: "Booking Villa Ubud",
        amount: 4500000,
        funding: "ANGPAO",
        due_date: futureDateStr(15),
        is_paid: false,
        paid_date: null,
        receipt_url: null,
        updated_at: now,
        created_at: now,
      },
    ],
    gifts: [
      {
        id: "demo-gift-1",
        workspace_id: DEMO_WORKSPACE_ID,
        sender_name: "Keluarga Besar Pak Hendra",
        gift_type: "TRANSFER",
        amount: 5000000,
        allocated_to: "HONEYMOON_FUND",
        notes: "Transfer BCA untuk bulan madu",
        created_at: now,
      },
      {
        id: "demo-gift-2",
        workspace_id: DEMO_WORKSPACE_ID,
        sender_name: "Teman Kantor Divisi Produk",
        gift_type: "CASH",
        amount: 2500000,
        allocated_to: "UNALLOCATED",
        notes: "Amplop meja VIP",
        created_at: now,
      },
      {
        id: "demo-gift-3",
        workspace_id: DEMO_WORKSPACE_ID,
        sender_name: "Sahabat Kuliah",
        gift_type: "PHYSICAL",
        amount: 0,
        allocated_to: "UNALLOCATED",
        notes: "Air Fryer & Set Piring Keramik",
        created_at: now,
      },
    ],
    checklists: [
      {
        id: "demo-chk-1",
        workspace_id: DEMO_WORKSPACE_ID,
        title: "Cek KTP & e-Ticket Pesawat",
        category: "Dokumen",
        is_completed: true,
        linked_item_id: null,
        sort_order: 1,
        updated_at: now,
        created_at: now,
      },
      {
        id: "demo-chk-2",
        workspace_id: DEMO_WORKSPACE_ID,
        title: "Reservasi Romantic Dinner Ubud",
        category: "Itinerary",
        is_completed: false,
        linked_item_id: null,
        sort_order: 2,
        updated_at: now,
        created_at: now,
      },
      {
        id: "demo-chk-3",
        workspace_id: DEMO_WORKSPACE_ID,
        title: "Sewa Motor / Driver Harian Bali",
        category: "Transport",
        is_completed: false,
        linked_item_id: null,
        sort_order: 3,
        updated_at: now,
        created_at: now,
      },
    ],
    savings: [
      {
        id: "demo-sav-1",
        workspace_id: DEMO_WORKSPACE_ID,
        entry_month: futureDateStr(-30).slice(0, 7),
        contributor: "GROOM",
        amount: 15000000,
        saved_date: futureDateStr(-30),
        notes: "Tabungan awal Dimas",
        created_at: now,
      },
      {
        id: "demo-sav-2",
        workspace_id: DEMO_WORKSPACE_ID,
        entry_month: futureDateStr(-20).slice(0, 7),
        contributor: "BRIDE",
        amount: 12000000,
        saved_date: futureDateStr(-20),
        notes: "Tabungan awal Nadya",
        created_at: now,
      },
      {
        id: "demo-sav-3",
        workspace_id: DEMO_WORKSPACE_ID,
        entry_month: futureDateStr(-5).slice(0, 7),
        contributor: "JOINT",
        amount: 8000000,
        saved_date: futureDateStr(-5),
        notes: "Setoran rutin bulan ini",
        created_at: now,
      },
    ],
    activities: [
      {
        id: "demo-act-1",
        workspace_id: DEMO_WORKSPACE_ID,
        actor_id: null,
        actor_name: "Nadya",
        action_type: "PAYMENT_PAID",
        summary: "Menandai lunas DP MUA & Busana Rp 6.000.000",
        entity_path: "/demo/vendors",
        created_at: now,
      },
      {
        id: "demo-act-2",
        workspace_id: DEMO_WORKSPACE_ID,
        actor_id: null,
        actor_name: "Dimas",
        action_type: "VENDOR_DEAL",
        summary: "Mengunci deal Rasa Nusantara Catering Rp 54.000.000 (hemat Rp 4 jt)",
        entity_path: "/demo/vendors",
        created_at: now,
      },
    ],
    rundowns: [
      {
        id: "demo-rd-1",
        workspace_id: DEMO_WORKSPACE_ID,
        event_phase: "PERSIAPAN",
        start_time: "05:00",
        end_time: "07:00",
        title: "Makeup & Busana Akad Dimas, Nadya & Orang Tua",
        pic: "MUA Cantika & Attire",
        location: "Ruang Rias VIP Gedung",
        notes: "Foto detail cincin, mahar, dan seserahan sebelum akad.",
        status: "CONFIRMED",
        sort_order: 0,
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-rd-2",
        workspace_id: DEMO_WORKSPACE_ID,
        event_phase: "AKAD",
        start_time: "08:00",
        end_time: "09:15",
        title: "Prosesi Ijab Kabul, Khutbah Nikah & Penyerahan Mahar",
        pic: "Penghulu KUA, Wali & Saksi",
        location: "Pendopo Utama",
        notes: "Pastikan berkas KUA dan mahar sudah berada di meja akad.",
        status: "CONFIRMED",
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-rd-3",
        workspace_id: DEMO_WORKSPACE_ID,
        event_phase: "RESEPSI",
        start_time: "11:00",
        end_time: "13:30",
        title: "Kirab Pengantin, Salam Salaman & Ramah Tamah Tamu",
        pic: "MC Resepsi, WO & Catering",
        location: "Hall Utama Resepsi",
        notes: "PIC keluarga berjaga di meja QR buku tamu & kotak angpao.",
        status: "PLANNED",
        sort_order: 2,
        created_at: now,
        updated_at: now,
      },
    ],
    kuaDocuments: [
      {
        id: "demo-kua-1",
        workspace_id: DEMO_WORKSPACE_ID,
        owner_side: "GROOM",
        doc_code: "N1-N4",
        title: "Formulir N1, N2 & N4 Kelurahan Dimas",
        institution: "Kelurahan Kebayoran Baru",
        status: "READY",
        due_date: futureDateStr(45),
        notes: "Sudah ditandatangani lurah & siap diserahkan ke KUA.",
        sort_order: 0,
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-kua-2",
        workspace_id: DEMO_WORKSPACE_ID,
        owner_side: "BRIDE",
        doc_code: "TT",
        title: "Surat Keterangan Kesehatan & Imunisasi TT Nadya",
        institution: "Puskesmas Kecamatan",
        status: "IN_PROGRESS",
        due_date: futureDateStr(50),
        notes: "Jadwal pemeriksaan hari Kamis pagi.",
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-kua-3",
        workspace_id: DEMO_WORKSPACE_ID,
        owner_side: "JOINT",
        doc_code: "SIMKAH",
        title: "Pendaftaran Online SIMKAH & Serah Berkas Fisik ke KUA",
        institution: "KUA Lokasi Akad",
        status: "TODO",
        due_date: futureDateStr(80),
        notes: "Serahkan berkas minimal H-10 hari kerja.",
        sort_order: 2,
        created_at: now,
        updated_at: now,
      },
    ],
    seserahanItems: [
      {
        id: "demo-ses-1",
        workspace_id: DEMO_WORKSPACE_ID,
        item_type: "MAHAR",
        category: "Mahar",
        title: "Logam Mulia 10 Gram & Frame Akrilik Mahar",
        estimated_price: 15000000,
        actual_price: 14800000,
        status: "WRAPPED",
        box_label: "Frame Mahar",
        notes: "Sudah dihias dan disimpan aman di rumah Dimas.",
        sort_order: 0,
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-ses-2",
        workspace_id: DEMO_WORKSPACE_ID,
        item_type: "SESERAHAN",
        category: "Ibadah",
        title: "Seperangkat Alat Sholat (Mukena Silk, Sajadah, Al-Qur'an)",
        estimated_price: 1400000,
        actual_price: 1350000,
        status: "BOUGHT",
        box_label: "Box 1",
        notes: "Menunggu jadwal hias box mika H-14.",
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-ses-3",
        workspace_id: DEMO_WORKSPACE_ID,
        item_type: "SESERAHAN",
        category: "Skincare & Makeup",
        title: "Paket Skincare & Parfum Favorit Nadya",
        estimated_price: 2500000,
        actual_price: 0,
        status: "PLANNED",
        box_label: "Box 2",
        notes: "Rencana beli bersama saat promo akhir bulan.",
        sort_order: 2,
        created_at: now,
        updated_at: now,
      },
    ],
    weddingTasks: [
      {
        id: "demo-task-1",
        workspace_id: DEMO_WORKSPACE_ID,
        phase: "H_MINUS_12",
        title: "Kunci tanggal akad & DP Gedung Utama",
        assignee: "BOTH",
        priority: "HIGH",
        is_done: true,
        due_date: futureDateStr(-60),
        notes: "DP 1 gedung sudah lunas.",
        sort_order: 0,
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-task-2",
        workspace_id: DEMO_WORKSPACE_ID,
        phase: "H_MINUS_6",
        title: "Fitting perdana kebaya & beskap akad/resepsi",
        assignee: "BRIDE",
        priority: "HIGH",
        is_done: false,
        due_date: futureDateStr(25),
        notes: "Bawa sepatu resepsi untuk cek panjang gaun.",
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-task-3",
        workspace_id: DEMO_WORKSPACE_ID,
        phase: "H_MINUS_3",
        title: "Finalisasi daftar tamu & aktifkan Undangan Digital NikahPlan",
        assignee: "BOTH",
        priority: "HIGH",
        is_done: false,
        due_date: futureDateStr(40),
        notes: "Tes kirim tautan personal WhatsApp ke keluarga inti.",
        sort_order: 2,
        created_at: now,
        updated_at: now,
      },
      {
        id: "demo-task-4",
        workspace_id: DEMO_WORKSPACE_ID,
        phase: "H_MINUS_1",
        title: "Technical Meeting bersama WO, MC, Catering & Panitia Keluarga",
        assignee: "WO",
        priority: "HIGH",
        is_done: false,
        due_date: futureDateStr(95),
        notes: "Bagikan rundown dari menu Rundown Acara.",
        sort_order: 3,
        created_at: now,
        updated_at: now,
      },
    ],
  };
}

export function createDemoInvitation(): WeddingInvitation {
  const now = new Date().toISOString();
  const weddingDate = futureDateStr(118);
  return {
    id: "demo-inv-local",
    workspace_id: DEMO_WORKSPACE_ID,
    slug: "dimas-dan-nadya",
    is_published: false,
    theme: "NEWSPAPER_ZINE",
    groom_name: "Dimas",
    groom_full_name: "Dimas Pratama, S.Kom",
    groom_parents: "Putra pertama Bpk. Hendra Wijaya & Ibu Lestari",
    groom_instagram: "dimaspratama",
    bride_name: "Nadya",
    bride_full_name: "Nadya Larasati, S.E",
    bride_parents: "Putri kedua Bpk. Agus Santoso & Ibu Dewi Kartika",
    bride_instagram: "nadyalarasati",
    opening_quote: DEFAULT_OPENING_QUOTE,
    quote_source: DEFAULT_QUOTE_SOURCE,
    cover_photo_url: null,
    akad_date: weddingDate,
    akad_time: "08:00 – 10:00 WIB",
    akad_venue: "Pendopo Taman Sari, Jakarta Selatan",
    akad_address: "Jl. Kemang Raya No. 48, Jakarta Selatan",
    akad_maps_url: "https://maps.google.com/?q=Kemang+Jakarta+Selatan",
    resepsi_date: weddingDate,
    resepsi_time: "11:00 – 14:00 WIB",
    resepsi_venue: "Pendopo Taman Sari, Jakarta Selatan",
    resepsi_address: "Jl. Kemang Raya No. 48, Jakarta Selatan",
    resepsi_maps_url: "https://maps.google.com/?q=Kemang+Jakarta+Selatan",
    love_stories: [
      {
        year: "2022",
        title: "Pertama Bertemu di Kedai Kopi",
        description:
          "Berawal dari antrean kopi pagi sebelum berangkat kerja, lalu berlanjut jadi obrolan panjang tiap akhir pekan.",
      },
      {
        year: "2025",
        title: "Lamaran Hangat Bersama Keluarga",
        description:
          "Dua keluarga bertemu untuk pertama kalinya dan menyepakati langkah menuju hari bahagia kami.",
      },
    ],
    gift_accounts: [
      {
        bank: "BCA",
        accountNumber: "1234567890",
        accountHolder: "Dimas Pratama",
      },
      {
        bank: "Mandiri",
        accountNumber: "9876543210",
        accountHolder: "Nadya Larasati",
      },
    ],
    gift_address: "Jl. Kemang Timur No. 12, Jakarta Selatan",
    gallery_urls: [],
    show_rsvp: true,
    show_gift: true,
    closing_message: DEFAULT_CLOSING_MESSAGE,
    music_preset: "ROMANTIC_PIANO",
    music_url: null,
    created_at: now,
    updated_at: now,
  };
}

export function createDemoRsvps(): InvitationRsvp[] {
  const now = new Date().toISOString();
  return [
    {
      id: "demo-rsvp-1",
      invitation_id: "demo-inv-local",
      workspace_id: DEMO_WORKSPACE_ID,
      guest_name: "Rizky & Dinda",
      attendance: "HADIR",
      guest_count: 2,
      message: "MasyaAllah lancar sampai hari H ya Dimas & Nadya! Ditunggu banget!",
      created_at: now,
    },
    {
      id: "demo-rsvp-2",
      invitation_id: "demo-inv-local",
      workspace_id: DEMO_WORKSPACE_ID,
      guest_name: "Aulia Rahma",
      attendance: "HADIR",
      guest_count: 1,
      message: "Gemes banget undangannya! Semoga sakinah mawaddah warahmah 🤍",
      created_at: now,
    },
    {
      id: "demo-rsvp-3",
      invitation_id: "demo-inv-local",
      workspace_id: DEMO_WORKSPACE_ID,
      guest_name: "Budi Santoso",
      attendance: "RAGU",
      guest_count: 2,
      message: "Usahakan hadir ya bro, lagi cocokkan jadwal dinas dulu.",
      created_at: now,
    },
  ];
}

let inMemoryDemoBundle: WorkspaceBundle | null = null;
let inMemoryDemoInvitation: WeddingInvitation | null = null;

export function getDemoBundle(): WorkspaceBundle {
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(DEMO_BUNDLE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WorkspaceBundle;
        if (parsed?.workspace?.id === DEMO_WORKSPACE_ID) {
          inMemoryDemoBundle = parsed;
          return parsed;
        }
      }
    } catch {
      // Abaikan jika sessionStorage dibatasi
    }
  }

  if (!inMemoryDemoBundle) {
    inMemoryDemoBundle = createDemoWorkspaceBundle();
  }
  return inMemoryDemoBundle;
}

export function setDemoBundle(bundle: WorkspaceBundle): void {
  inMemoryDemoBundle = bundle;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(
        DEMO_BUNDLE_STORAGE_KEY,
        JSON.stringify(bundle)
      );
    } catch {
      // Abaikan jika kuota sessionStorage penuh
    }
  }
}

export function resetDemoSession(): WorkspaceBundle {
  const freshBundle = createDemoWorkspaceBundle();
  const freshInv = createDemoInvitation();
  inMemoryDemoBundle = freshBundle;
  inMemoryDemoInvitation = freshInv;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(DEMO_BUNDLE_STORAGE_KEY);
      window.sessionStorage.removeItem(DEMO_INVITATION_STORAGE_KEY);
    } catch {
      // Abaikan
    }
  }
  return freshBundle;
}

export function getDemoInvitation(): WeddingInvitation {
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(DEMO_INVITATION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WeddingInvitation;
        if (parsed?.workspace_id === DEMO_WORKSPACE_ID) {
          inMemoryDemoInvitation = parsed;
          return parsed;
        }
      }
    } catch {
      // Abaikan
    }
  }

  if (!inMemoryDemoInvitation) {
    inMemoryDemoInvitation = createDemoInvitation();
  }
  return inMemoryDemoInvitation;
}

export function setDemoInvitation(invitation: WeddingInvitation): void {
  inMemoryDemoInvitation = invitation;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(
        DEMO_INVITATION_STORAGE_KEY,
        JSON.stringify(invitation)
      );
    } catch {
      // Abaikan
    }
  }
}
