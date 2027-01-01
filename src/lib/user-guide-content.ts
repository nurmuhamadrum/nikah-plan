export type UserGuideCategory =
  | "ALL"
  | "PEMULA"
  | "KEUANGAN"
  | "COMPLETE_PASS"
  | "TEKNIS";

export type UserGuideIconKey =
  | "rocket"
  | "dashboard"
  | "vendors"
  | "angpao"
  | "honeymoon"
  | "undangan"
  | "tabungan"
  | "rundown"
  | "kua"
  | "seserahan"
  | "checklist"
  | "panduan"
  | "offline"
  | "shield";

export interface UserGuideStep {
  title: string;
  detail: string;
}

export interface UserGuideSection {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: Exclude<UserGuideCategory, "ALL">;
  planBadge: "Semua Paket" | "Eksklusif Complete Pass";
  iconKey: UserGuideIconKey;
  routeHref: string;
  routeLabel: string;
  overview: string;
  steps: UserGuideStep[];
  highlights: string[];
  proTip: string;
  keywords: string[];
}

export interface UserGuideFaq {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
}

export const USER_GUIDE_CATEGORIES: {
  id: UserGuideCategory;
  label: string;
}[] = [
  { id: "ALL", label: "Semua Fitur" },
  { id: "PEMULA", label: "Mulai Cepat" },
  { id: "KEUANGAN", label: "Anggaran & Vendor" },
  { id: "COMPLETE_PASS", label: "Complete Pass" },
  { id: "TEKNIS", label: "Offline, PWA & Keamanan" },
];

export const QUICK_START_JOURNEY = [
  {
    step: "01",
    title: "Aktivasi & Setup",
    desc: "Pilih Couple Pass 1x bayar, isi wizard target budget, lalu undang pasangan gratis via WhatsApp.",
    targetId: "onboarding-pasangan",
  },
  {
    step: "02",
    title: "Susun Vendor & DP",
    desc: "Muat template 51 sub-item nikah, catat harga deal vendor, jadwalkan termin DP & unggah bukti bayar.",
    targetId: "vendor-termin",
  },
  {
    step: "03",
    title: "Buat Undangan Online",
    desc: "Pilih 12 tema beragam layout, lihat live preview, bagikan link personal tamu & pantau RSVP.",
    targetId: "undangan-online",
  },
  {
    step: "04",
    title: "Angpao & Honeymoon",
    desc: "Catat amplop pasca-resepsi, tutup sisa vendor atau transfer ke Dompet Honeymoon multi-mata uang.",
    targetId: "angpao-bridge",
  },
];

export const USER_GUIDE_SECTIONS: UserGuideSection[] = [
  {
    id: "onboarding-pasangan",
    number: "01",
    title: "Mulai Cepat, Onboarding & Undang Pasangan",
    subtitle: "Aktivasi 1x bayar seumur hidup untuk 2 akun pasangan dalam 1 workspace bersama",
    category: "PEMULA",
    planBadge: "Semua Paket",
    iconKey: "rocket",
    routeHref: "/onboarding",
    routeLabel: "Buka Setup Profil & Budget",
    overview:
      "NikahPlan dirancang agar Anda dan pasangan bekerja di satu workspace yang sama secara real-time. Cukup 1 kali pembayaran untuk berdua — pasangan Anda masuk gratis melalui tautan undangan WhatsApp.",
    steps: [
      {
        title: "Masuk & Pilih Paket Couple Pass",
        detail:
          "Daftar atau masuk menggunakan email/Google di halaman /login, lalu pilih Wedding Only Pass (fokus anggaran, vendor, & angpao) atau Complete Couple Pass (termasuk Undangan Online 12 Tema, Honeymoon Planner, Tabungan Bersama, Rundown Acara, Dokumen KUA & Legal, Seserahan & Hadiah, serta Checklist & Timeline) di /checkout.",
      },
      {
        title: "Selesaikan Pembayaran 1x Seumur Hidup",
        detail:
          "Gunakan kode promo jika tersedia, selesaikan pembayaran via Fintar (QRIS & Virtual Account Bank). Begitu terverifikasi, akun langsung diarahkan ke Wizard Onboarding.",
      },
      {
        title: "Isi Wizard 4 Langkah (Smart Allocator)",
        detail:
          "Masukkan nama pasangan, tanggal pernikahan, estimasi jumlah tamu, dan target anggaran (otomatis terformat ribuan seperti 150.000.000). Sistem otomatis membagi pos kategori ideal yang tetap bisa Anda ubah persentasenya.",
      },
      {
        title: "Undang Pasangan Gratis via WhatsApp",
        detail:
          "Buka menu Profil (/settings) lalu gulir ke kartu Anggota Workspace. Salin tautan /join/[kode] atau klik Share WhatsApp. Pasangan cukup klik tautan tersebut dan login untuk langsung bergabung tanpa bayar ulang.",
      },
    ],
    highlights: [
      "1x bayar untuk seumur hidup (tidak ada biaya langganan bulanan).",
      "Sinkronisasi real-time: setiap perubahan di HP Anda otomatis muncul di HP pasangan.",
      "Pengaturan target budget dan tanggal tetap bisa diubah kapan saja lewat /onboarding?edit=1.",
    ],
    proTip:
      "Undang pasangan segera setelah selesai onboarding agar kalian bisa langsung membagi tugas pencatatan vendor (misalnya Anda mencatat katering & gedung, pasangan mencatat dokumentasi & busana).",
    keywords: [
      "daftar",
      "login",
      "checkout",
      "bayar",
      "onboarding",
      "undang pasangan",
      "whatsapp",
      "join",
      "gratis",
      "workspace",
      "mulai",
    ],
  },
  {
    id: "dashboard-kesehatan",
    number: "02",
    title: "Beranda & Kesehatan Anggaran",
    subtitle: "Pantau status budget 3 warna, grafik target vs realisasi, split funding & jatuh tempo",
    category: "KEUANGAN",
    planBadge: "Semua Paket",
    iconKey: "dashboard",
    routeHref: "/dashboard",
    routeLabel: "Buka Beranda Dashboard",
    overview:
      "Halaman Beranda (/dashboard) adalah pusat kendali keuangan pernikahan Anda. Semua angka dihitung otomatis dari daftar kategori, harga deal vendor, dan termin pembayaran yang sudah dicatat.",
    steps: [
      {
        title: "Baca Banner Kesehatan Anggaran 3 Warna",
        detail:
          "Sistem otomatis menilai kondisi anggaran Anda: Hijau (Aman, terpakai < 90%), Kuning/Amber (Hampir Habis, 90%–100%), dan Merah (Overbudget, > 100%).",
      },
      {
        title: "Analisis Grafik & Rekomendasi Keputusan",
        detail:
          "Buka kartu Insight & Decision Support untuk melihat Utilization Rate, efisiensi penghematan estimasi vs deal, kategori terbesar, serta klik tampilkan grafik batang Target vs Realisasi per kategori.",
      },
      {
        title: "Pantau Pembagian Sumber Dana (Split Funding)",
        detail:
          "Kartu Split Funding otomatis memisahkan berapa dana yang sudah dibayarkan dari Tabungan Bersama, Keluarga Pria, Keluarga Wanita, dan dana Angpao agar transparansi keluarga tetap terjaga.",
      },
      {
        title: "Tandai Termin Jatuh Tempo dalam 1 Klik",
        detail:
          "Pada bagian Jadwal Termin Terdekat, Anda bisa langsung klik tombol Tandai Lunas begitu transfer selesai tanpa perlu membuka halaman Vendor terlebih dahulu.",
      },
    ],
    highlights: [
      "Hitung mundur otomatis menuju Hari H pernikahan di bagian atas dashboard.",
      "Badge warna status di setiap baris kategori sehingga pos yang mulai membengkak langsung terlihat.",
      "Switch cepat antara Mode Wedding dan Mode Honeymoon (untuk paket Complete Pass).",
    ],
    proTip:
      "Cek Beranda minimal seminggu sekali bersama pasangan untuk memastikan tidak ada kategori yang diam-diam menyentuh zona kuning (> 90%) sebelum tanda tangan kontrak vendor baru.",
    keywords: [
      "dashboard",
      "beranda",
      "kesehatan",
      "grafik",
      "chart",
      "overbudget",
      "split funding",
      "keluarga",
      "jatuh tempo",
      "countdown",
      "ringkasan",
    ],
  },
  {
    id: "vendor-termin",
    number: "03",
    title: "Vendor, Kategori, Template 51 Item & Termin DP",
    subtitle: "Kelola 51 rincian sub-item nikah, harga deal, jadwal DP & bukti bayar terkompresi",
    category: "KEUANGAN",
    planBadge: "Semua Paket",
    iconKey: "vendors",
    routeHref: "/vendors",
    routeLabel: "Buka Halaman Vendor",
    overview:
      "Di halaman Vendor (/vendors), Anda dapat mencatat seluruh vendor maupun rincian kebutuhan pernikahan per kategori, membandingkan estimasi awal dengan harga deal final, hingga melacak setiap tahap termin DP beserta bukti transfernya.",
    steps: [
      {
        title: "Atur Kategori atau Muat Template 51 Sub-Item",
        detail:
          "Tambah/edit kategori anggaran dengan ikon & target dana. Agar tidak repot mengetik dari nol, klik tombol Template Item untuk memilih dari 51 sub-item standar pernikahan Indonesia (Katering, Gedung, MUA, Dokumentasi, dll.).",
      },
      {
        title: "Catat Vendor (Estimasi vs Harga Deal)",
        detail:
          "Klik Tambah Vendor, masukkan Estimasi Awal dan Harga Deal Final (terformat otomatis seperti 25.000.000), kontak WhatsApp PIC, catatan bonus/loading, lalu centang Sudah Fix/Booked jika sudah deal.",
      },
      {
        title: "Buat Multi-Termin (Booking Fee, DP 30%, Pelunasan)",
        detail:
          "Klik Tambah Termin pada kartu vendor, pilih preset label (Booking Fee / DP 30% / Termin 2 / Pelunasan H-14), masukkan nominal, sumber dana (Split Funding), dan tanggal jatuh tempo.",
      },
      {
        title: "Unggah Bukti Bayar (Kompresi Otomatis)",
        detail:
          "Lampirkan foto struk (JPG/PNG/WebP) atau dokumen PDF. Foto otomatis dikompresi instan ke ≤ 350 KB lengkap dengan thumbnail pratinjau & informasi % hemat ukuran. Anda bisa melihat struk kembali kapan saja lewat tombol Bukti.",
      },
    ],
    highlights: [
      "Perbandingan otomatis selisih Estimasi Awal vs Harga Deal untuk mengukur hasil negosiasi.",
      "Tombol pintasan WhatsApp langsung ke nomor PIC vendor dari kartu item.",
      "Kompresi gambar bukti bayar mendukung antrean offline bila sinyal di lokasi wedding expo lemah.",
    ],
    proTip:
      "Selalu isi tanggal jatuh tempo pada setiap termin DP dan aktifkan Notifikasi H-3 di Pengaturan agar Anda tidak pernah lupa melunasi vendor menjelang hari H.",
    keywords: [
      "vendor",
      "kategori",
      "template",
      "51 item",
      "termin",
      "dp",
      "pelunasan",
      "booking fee",
      "bukti bayar",
      "kwitansi",
      "struk",
      "kompres",
      "pdf",
      "whatsapp",
    ],
  },
  {
    id: "angpao-bridge",
    number: "04",
    title: "Angpao & Gift Bridge",
    subtitle: "Catat amplop tunai/transfer/kado fisik & alokasikan 1-klik ke Vendor atau Honeymoon",
    category: "KEUANGAN",
    planBadge: "Semua Paket",
    iconKey: "angpao",
    routeHref: "/angpao",
    routeLabel: "Buka Angpao Tracker",
    overview:
      "Pasca resepsi, halaman Angpao (/angpao) memudahkan Anda mencatat seluruh amplop tunai, transfer rekening, dan kado fisik, lalu langsung menghubungkannya ke pelunasan sisa tagihan vendor atau tabungan bulan madu.",
    steps: [
      {
        title: "Catat Setiap Amplop atau Kado Fisik",
        detail:
          "Klik Catat Angpao, masukkan nama pemberi/grup tamu, pilih jenis (Tunai, Transfer, atau Kado Fisik), lalu ketik nominal atau klik tombol preset cepat (Rp100rb, Rp200rb, Rp500rb, Rp1jt, Rp2jt).",
      },
      {
        title: "Saring & Cari Daftar Pemberi Hadiah",
        detail:
          "Gunakan kotak pencarian dan filter jenis/alokasi untuk mengecek siapa saja yang sudah dicatat — sangat membantu saat ingin mengirim pesan terima kasih pasca acara.",
      },
      {
        title: "Tutup Sisa Tagihan Vendor via Angpao Bridge",
        detail:
          "Klik Alokasikan ke Tagihan Vendor untuk memilih termin vendor yang belum lunas dan langsung menandainya lunas menggunakan sumber dana Angpao.",
      },
      {
        title: "Kirim Saldo Bebas ke Dompet Honeymoon",
        detail:
          "Bagi pengguna Complete Couple Pass, klik Pindahkan ke Dompet Honeymoon (atau ubah alokasi per item) agar saldo angpao otomatis menambah total dana perjalanan bulan madu Anda.",
      },
    ],
    highlights: [
      "Ringkasan real-time: Total Tunai/Transfer, Saldo Bebas, Dana Tutup Vendor, Dana Honeymoon, & Jumlah Kado Fisik.",
      "Dapat dicatat secara offline saat membuka amplop bersama keluarga di rumah atau kamar hotel.",
      "Integrasi langsung dengan grafik Split Funding di Dashboard & saldo Dompet Honeymoon.",
    ],
    proTip:
      "Buka halaman Angpao di 2 HP (milik Anda & pasangan) saat menghitung amplop bersama — satu orang membacakan nama & nominal, yang lain menginput; semua langsung tersinkronisasi.",
    keywords: [
      "angpao",
      "amplop",
      "kado",
      "hadiah",
      "gift",
      "bridge",
      "alokasi",
      "tunai",
      "transfer",
      "honeymoon",
      "vendor",
    ],
  },
  {
    id: "honeymoon-planner",
    number: "05",
    title: "Dompet Honeymoon & Multi-Mata Uang",
    subtitle: "Kalkulator uang jajan harian, kurs tersimpan offline & checklist persiapan bulan madu",
    category: "COMPLETE_PASS",
    planBadge: "Eksklusif Complete Pass",
    iconKey: "honeymoon",
    routeHref: "/dashboard",
    routeLabel: "Buka Mode Honeymoon",
    overview:
      "Khusus pemegang Complete Couple Pass, switch ke tab Honeymoon di halaman Beranda (/dashboard) untuk mengelola anggaran bulan madu lengkap dengan konversi kurs mata uang asing dan jatah uang saku harian.",
    steps: [
      {
        title: "Atur Destinasi, Tanggal & Kurs Mata Uang",
        detail:
          "Klik tombol Pengaturan Honeymoon, isi destinasi (mis. Jepang / Bali / Eropa), tanggal berangkat–pulang, target dana awal (IDR), dan pilih mata uang tujuan (JPY, EUR, USD, SGD, THB, KRW, AUD, MYR, atau IDR) beserta nilai kursnya.",
      },
      {
        title: "Pantau Kalkulator Uang Jajan Harian",
        detail:
          "Sistem otomatis menjumlahkan Target Awal + Tambahan dari Angpao, dikurangi pengeluaran tiket/hotel (Pre-Trip) dan belanja harian (On-Trip), lalu membagi sisa dana dengan jumlah hari perjalanan dalam IDR & mata uang tujuan.",
      },
      {
        title: "Catat Pengeluaran Pre-Trip & On-Trip",
        detail:
          "Klik Catat Pengeluaran, pilih fase (Pre-Trip seperti tiket/visa/hotel atau On-Trip seperti makan/transport/oleh-oleh), masukkan nominal dalam mata uang lokal (mendukung desimal koma seperti 120,5) — konversi IDR langsung tampil otomatis.",
      },
      {
        title: "Kelola Checklist Persiapan Travel",
        detail:
          "Tambahkan item checklist seperti Paspor, Visa, eSIM, Asuransi Travel, atau Tukar Uang. Anda bisa mencentang item yang selesai atau langsung mencatat pengeluarannya dari item checklist tersebut.",
      },
    ],
    highlights: [
      "Kurs tersimpan secara lokal di perangkat sehingga konversi valas tetap akurat saat traveling tanpa internet.",
      "Pemisahan jelas antara biaya pra-keberangkatan (Pre-Trip) dan uang jajan di lokasi (On-Trip).",
      "Terhubung otomatis dengan saldo Angpao Bridge yang dialokasikan ke Dompet Honeymoon.",
    ],
    proTip:
      "Sebelum terbang, perbarui kurs mata uang di Pengaturan sesuai kurs money changer atau kartu debit/kredit Anda agar perhitungan jatah jajan harian di luar negeri benar-benar presisi.",
    keywords: [
      "honeymoon",
      "bulan madu",
      "valas",
      "mata uang",
      "kurs",
      "jpy",
      "usd",
      "eur",
      "uang jajan",
      "harian",
      "checklist",
      "travel",
      "complete pass",
    ],
  },
  {
    id: "undangan-online",
    number: "06",
    title: "Buat Undangan Online Sendiri (12 Tema + Live Preview)",
    subtitle: "Desain website undangan nikah di /u/[slug], 8 gaya layout unik, WA personal & RSVP",
    category: "COMPLETE_PASS",
    planBadge: "Eksklusif Complete Pass",
    iconKey: "undangan",
    routeHref: "/undangan",
    routeLabel: "Buka Builder Undangan",
    overview:
      "Hemat Rp 500rb–1,5 Jt biaya jasa undangan digital! Di menu Undangan (/undangan), pemegang Complete Couple Pass dapat merancang website undangan pribadi lengkap dengan 12 tema berarsitektur layout berbeda, pratinjau langsung di mockup ponsel, dan buku tamu RSVP.",
    steps: [
      {
        title: "Pilih Alamat Tautan (/u/slug) & 1 dari 12 Tema Unik",
        detail:
          "Di Tab Tema & Mempelai, tentukan slug tautan pribadi Anda lalu pilih dari 12 tema yang berbeda struktur layout & ornamennya: Botanical Sage, Editorial Magazine (gaya majalah Vogue), Javanese Heritage (Gunungan & Batik Kawung), Polaroid Scrapbook (bingkai polaroid & washi tape), Sakura Blush, Classic Ivory Gold, Warm Terracotta, dan Midnight Garden.",
      },
      {
        title: "Pantau Perubahan Real-Time di Live Preview",
        detail:
          "Di desktop, mockup ponsel di sisi kanan langsung menampilkan perubahan nama, foto, dan tema secara real-time (di mobile, klik tombol Pratinjau Live). Gunakan toggle Sampul Depan ↔ Isi Undangan dan kotak simulasi nama tamu (?to=...) untuk memeriksa hasil sebelum disimpan.",
      },
      {
        title: "Isi Acara, Kisah Cinta, Foto & Amplop Digital",
        detail:
          "Lengkapi jadwal Akad & Resepsi (beserta link Google Maps), unggah Foto Cover & hingga 6 foto Galeri sekaligus (multi-upload dengan kompresi tajam otomatis ≤ 180–260 KB WebP dan pembersihan otomatis file lama), tambahkan timeline Kisah Cinta, serta rekening/e-wallet Amplop Digital (salin 1-klik bagi tamu).",
      },
      {
        title: "Publikasikan, Kirim Link WA Personal & Pantau RSVP",
        detail:
          "Klik Simpan & Publikasikan agar tautan /u/[slug] aktif untuk tamu. Buka Tab Bagikan & RSVP, masukkan daftar nama tamu (1 nama per baris) untuk menghasilkan tautan personal ?to=Nama+Tamu + tombol kirim WhatsApp 1-klik, serta pantau statistik hadir & moderasi ucapan doa.",
      },
    ],
    highlights: [
      "12 tema dengan perbedaan nyata pada ornamen SVG, bingkai foto, tipografi, countdown, & struktur kartu — bukan sekadar ganti warna.",
      "Tamu bisa langsung klik Simpan ke Google Calendar, Buka Google Maps, Salin Nomor Rekening, & kirim RSVP tanpa perlu login.",
      "Mode Draft memungkinkan Anda merancang & melihat pratinjau privat terlebih dahulu sebelum dipublikasikan ke umum.",
    ],
    proTip:
      "Gunakan fitur daftar tamu massal di Tab Bagikan & RSVP untuk menempel daftar tamu dari catatan/Excel Anda — setiap tamu otomatis mendapat sapaan personal di sampul depan undangan.",
    keywords: [
      "undangan",
      "online",
      "digital",
      "tema",
      "preview",
      "live preview",
      "slug",
      "rsvp",
      "ucapan",
      "doa",
      "galeri",
      "cover",
      "amplop digital",
      "whatsapp",
      "tamu",
      "editorial",
      "jawa",
      "polaroid",
      "sakura",
    ],
  },
  {
    id: "tabungan-bersama",
    number: "07",
    title: "Tabungan Bersama & Proyeksi Cashflow Hari-H",
    subtitle: "Target menabung bulanan Pria, Wanita & Bersama + perbandingan otomatis terhadap jadwal DP vendor",
    category: "COMPLETE_PASS",
    planBadge: "Eksklusif Complete Pass",
    iconKey: "tabungan",
    routeHref: "/tabungan",
    routeLabel: "Buka Tabungan Bersama",
    overview:
      "Menu Tabungan Bersama (/tabungan) membantu Anda dan pasangan memantau setoran dana nikah secara transparan sekaligus melihat apakah proyeksi tabungan 4 bulan ke depan cukup untuk menutup jadwal DP dan pelunasan vendor.",
    steps: [
      {
        title: "Atur Target Tabungan Bulanan Berdua",
        detail:
          "Masukkan nominal target menabung bulanan untuk Pihak Pria dan Pihak Wanita. Total target bulanan otomatis dipakai untuk memproyeksikan saldo di bulan-bulan mendatang.",
      },
      {
        title: "Catat Setoran Rutin per Kontributor",
        detail:
          "Pilih sumber setoran (Tabungan Bersama, Pihak Pria, atau Pihak Wanita), isi nominal dengan format ribuan otomatis, pilih bulan setoran, dan tambahkan catatan singkat.",
      },
      {
        title: "Filter Porsi & Pantau Proyeksi Cashflow",
        detail:
          "Gunakan filter chip untuk melihat total kontribusi masing-masing pihak dan cek kartu Proyeksi Cashflow agar Anda segera tahu jika ada bulan dengan jadwal DP yang lebih besar dari saldo tabungan.",
      },
    ],
    highlights: [
      "Terhubung otomatis dengan sisa tagihan vendor belum lunas sehingga progres kesiapan dana selalu akurat.",
      "Bekerja penuh secara offline-first dan langsung tersinkronisasi real-time di perangkat pasangan.",
      "Akses cepat juga tersedia langsung dari ringkasan Dashboard maupun tombol Menu kanan bawah di HP.",
    ],
    proTip:
      "Tetapkan tanggal gajian sebagai jadwal rutin setor bersama lalu catat langsung di /tabungan agar kalian bisa merayakan setiap kenaikan progres persen menuju 100%.",
    keywords: [
      "tabungan",
      "tabungan bersama",
      "menabung",
      "setoran",
      "cashflow",
      "proyeksi",
      "kontribusi",
      "complete pass",
    ],
  },
  {
    id: "rundown-acara",
    number: "08",
    title: "Rundown Acara & Salin Format WhatsApp",
    subtitle: "Susun jadwal Persiapan, Akad & Resepsi menit demi menit lengkap dengan PIC dan lokasi",
    category: "COMPLETE_PASS",
    planBadge: "Eksklusif Complete Pass",
    iconKey: "rundown",
    routeHref: "/rundown",
    routeLabel: "Buka Rundown Acara",
    overview:
      "Menu Rundown Acara (/rundown) menyatukan susunan jadwal hari-H untuk pengantin, keluarga, MC, penghulu, dan Wedding Organizer dalam satu tampilan timeline yang bisa langsung dibagikan ke WhatsApp.",
    steps: [
      {
        title: "Muat Template Rundown Akad & Resepsi (1 Klik)",
        detail:
          "Belum punya draf jadwal? Klik 'Muat Template Akad & Resepsi' untuk langsung mengisi 9 sesi standar pernikahan Indonesia dari makeup pukul 04:30 hingga penutupan resepsi.",
      },
      {
        title: "Sesuaikan Jam, PIC Vendor & Lokasi Sesi",
        detail:
          "Klik Tambah Sesi atau Edit untuk memilih Fase Acara, Jam Mulai/Selesai menggunakan TimePicker WIB, nama PIC (MUA, WO, MC, Keluarga), lokasi ruangan, dan catatan teknis.",
      },
      {
        title: "Tandai Status Kesiapan & Salin ke WhatsApp",
        detail:
          "Klik badge status pada tiap kartu untuk memindahkannya dari Terjadwal → Terkonfirmasi → Selesai. Saat Technical Meeting, klik tombol 'Salin WA' untuk menyalin seluruh rundown dalam format rapi siap tempel ke grup WhatsApp.",
      },
    ],
    highlights: [
      "Otomatis diurutkan berdasarkan jam mulai dan dapat difilter per sesi (Persiapan, Akad, Resepsi, Lainnya).",
      "Dilengkapi TimePicker kustom WIB yang rapi di layar HP maupun desktop.",
      "Format ekspor teks WhatsApp otomatis merapikan judul pasangan, tanggal nikah, jam, PIC, dan lokasi.",
    ],
    proTip:
      "Salin rundown ke grup WhatsApp panitia keluarga 3 hari sebelum Technical Meeting agar MC, fotografer, dan orang tua bisa memberi masukan waktu lebih awal.",
    keywords: [
      "rundown",
      "roundown",
      "jadwal",
      "acara",
      "akad",
      "resepsi",
      "pic",
      "wo",
      "mc",
      "whatsapp",
    ],
  },
  {
    id: "dokumen-kua-legal",
    number: "09",
    title: "Checklist Dokumen KUA & Legal (N1–N4 & SIMKAH)",
    subtitle: "Pantau seluruh syarat administrasi nikah Pria, Wanita & Bersama agar tidak terlewat batas H-10 kerja",
    category: "COMPLETE_PASS",
    planBadge: "Eksklusif Complete Pass",
    iconKey: "kua",
    routeHref: "/dokumen-kua",
    routeLabel: "Buka Dokumen KUA & Legal",
    overview:
      "Mengurus berkas pernikahan melibatkan banyak instansi berbeda (RT/RW, Kelurahan, Puskesmas, hingga KUA). Menu Dokumen KUA & Legal (/dokumen-kua) memisahkan tugas berkas Pria, Wanita, dan Bersama secara jelas.",
    steps: [
      {
        title: "Muat Template Resmi Persyaratan KUA (1 Klik)",
        detail:
          "Klik 'Muat Template KUA Indonesia' untuk langsung menambahkan 11 berkas standar: Pengantar RT/RW, N1–N4 Kelurahan, fotokopi KTP/KK/Akta, Surat Numpang Nikah, Imunisasi TT, Pas Foto latar biru, KTP Wali/Saksi, hingga daftar SIMKAH.",
      },
      {
        title: "Filter per Pihak & Pasang Target Tanggal",
        detail:
          "Gunakan filter Pihak Pria, Pihak Wanita, atau Bersama agar masing-masing fokus pada berkas domisilinya. Tambahkan target tanggal selesai menggunakan DatePicker kustom.",
      },
      {
        title: "Update Status 4 Tahap Sekali Klik",
        detail:
          "Klik badge status pada setiap dokumen untuk mengubah progresnya secara instan: Belum Diurus → Sedang Diproses → Berkas Siap → Diserahkan ke KUA.",
      },
    ],
    highlights: [
      "Progress bar utama menampilkan persentase berkas siap dan jumlah berkas yang sudah diserahkan ke KUA.",
      "Bisa menambah dokumen tambahan khusus seperti Surat Izin Komandan (TNI/Polri), Dispensasi, atau berkas Catatan Sipil.",
      "Sinkronisasi real-time sehingga pasangan langsung tahu jika berkas N1–N4 pihak satunya sudah selesai di kelurahan.",
    ],
    proTip:
      "Mulai urus surat pengantar RT/RW dan formulir N1–N4 minimal H-2 bulan agar berkas fisik sudah bisa diserahkan ke KUA sebelum batas wajib H-10 hari kerja.",
    keywords: [
      "kua",
      "dokumen",
      "legal",
      "n1",
      "n2",
      "n4",
      "simkah",
      "imunisasi tt",
      "numpang nikah",
      "kelurahan",
      "catatan sipil",
    ],
  },
  {
    id: "seserahan-hadiah",
    number: "10",
    title: "Daftar Seserahan, Mahar & Hadiah Keluarga",
    subtitle: "Kelola isi kotak seserahan, nomor box hias, dan bandingkan estimasi vs realisasi belanja",
    category: "COMPLETE_PASS",
    planBadge: "Eksklusif Complete Pass",
    iconKey: "seserahan",
    routeHref: "/seserahan",
    routeLabel: "Buka Seserahan & Hadiah",
    overview:
      "Biaya seserahan, mahar, angsul-angsul, dan kain seragam keluarga sering kali menjadi pengeluaran tak terduga. Menu Seserahan & Hadiah (/seserahan) membantu mencatat setiap barang per kotak/box sekaligus mengontrol realisasi belanjanya.",
    steps: [
      {
        title: "Muat Template Seserahan & Mahar Populer",
        detail:
          "Klik 'Muat Template Seserahan' untuk mengisi daftar populer: Frame Mahar, Alat Sholat, Skincare & Makeup, Bodycare, Busana, Tas & Sepatu, Kue Tradisional, Angsul-Angsul, hingga Kain Seragam Keluarga.",
      },
      {
        title: "Tandai Nomor Box & Catat Estimasi vs Realisasi",
        detail:
          "Isi label kotak (misal Box 1, Box 2, Frame Mahar), masukkan estimasi harga di awal, lalu perbarui kolom Realisasi Belanja begitu barang dibeli agar selisih biaya langsung terpantau.",
      },
      {
        title: "Lacak Status Belanja hingga Hias Box",
        detail:
          "Klik badge status pada item untuk menandai tahapannya: Rencana → Sudah Dibeli → Sudah Dihias/Box → Diserahkan saat akad.",
      },
    ],
    highlights: [
      "Kartu KPI ringkas menampilkan Total Estimasi, Total Realisasi Belanja, dan jumlah item yang sudah dibeli serta dihias.",
      "Filter kategori cepat untuk Mahar, Seserahan, Angsul-Angsul (balasan wanita ke pria), dan Hadiah Keluarga.",
      "Memudahkan pengecekan jumlah box saat diserahkan ke vendor jasa hias seserahan maupun saat serah terima akad.",
    ],
    proTip:
      "Cicil pembelian barang tahan lama (alat sholat, tas, sepatu, kain) sejak H-5 bulan saat ada promo, dan pesan kue tradisional/buah di H-1 agar tetap segar.",
    keywords: [
      "seserahan",
      "mahar",
      "hantaran",
      "angsul",
      "hadiah",
      "box",
      "kotak",
      "seragam",
      "keluarga",
    ],
  },
  {
    id: "checklist-timeline",
    number: "11",
    title: "Master Checklist & Timeline Persiapan (H-12 s/d Hari-H)",
    subtitle: "Peta jalan persiapan pernikahan bertahap dengan hitung mundur otomatis, PIC & prioritas tugas",
    category: "COMPLETE_PASS",
    planBadge: "Eksklusif Complete Pass",
    iconKey: "checklist",
    routeHref: "/checklist",
    routeLabel: "Buka Checklist & Timeline",
    overview:
      "Agar tidak bingung harus mulai dari mana atau khawatir ada detail yang terlewat, menu Checklist & Timeline (/checklist) mengelompokkan seluruh pekerjaan persiapan dari H-12 Bulan hingga Pasca Nikah.",
    steps: [
      {
        title: "Muat Master Timeline Pernikahan Indonesia (1 Klik)",
        detail:
          "Klik 'Muat Master Timeline' untuk langsung membuat 20 tugas krusial yang terbagi rapi ke 7 fase waktu: H-12 Bulan, H-9 Bulan, H-6 Bulan, H-3 Bulan, H-1 Bulan, Hari-H, dan Pasca Nikah.",
      },
      {
        title: "Bagi Penanggung Jawab (PIC) & Prioritas",
        detail:
          "Saat menambah atau mengedit tugas, tentukan PIC (Berdua, Pria, Wanita, Keluarga, atau WO/Vendor), tingkat prioritas (Tinggi/Sedang/Santai), serta target tanggal selesai.",
      },
      {
        title: "Centang Instan & Pantau Hitung Mundur",
        detail:
          "Ketuk kotak centang di kiri setiap tugas untuk menandainya selesai secara instan (offline-first). Filter berdasarkan status Belum Selesai atau per PIC agar tiap orang tahu tugas masing-masing.",
      },
    ],
    highlights: [
      "Badge hitung mundur (H-XX Hari Menuju Akad) terhubung langsung dengan tanggal pernikahan workspace Anda.",
      "Progress bar menyeluruh serta penghitung selesai/total di setiap fase timeline.",
      "Dapat diakses dari sidebar desktop maupun tombol Menu kanan bawah pada tampilan mobile.",
    ],
    proTip:
      "Jadwalkan sesi evaluasi 15 menit setiap akhir pekan bersama pasangan sambil membuka filter 'Belum Selesai' di /checklist agar persiapan terasa ringan tanpa stres mendekati hari-H.",
    keywords: [
      "checklist",
      "timeline",
      "tugas",
      "todo",
      "persiapan",
      "h-12",
      "h-6",
      "h-3",
      "h-1",
      "countdown",
      "pic",
    ],
  },
  {
    id: "panduan-strategi",
    number: "12",
    title: "Pusat Panduan Strategi & Skenario Budget",
    subtitle: "Framework WIFE, skenario siap pakai 30/50/80 Jt, script negosiasi & 10 kesalahan fatal",
    category: "KEUANGAN",
    planBadge: "Semua Paket",
    iconKey: "panduan",
    routeHref: "/panduan",
    routeLabel: "Buka Pusat Panduan",
    overview:
      "Selain alat pencatatan, NikahPlan menyediakan modul strategi persiapan nikah di /panduan yang terhubung langsung dengan data workspace Anda.",
    steps: [
      {
        title: "Tentukan Prioritas dengan Framework WIFE",
        detail:
          "Di Tab Prioritas, isi refleksi WIFE (Wishes, Income, Family, Essentials) bersama pasangan dan pelajari Piramida Prioritas 3 Lapisan agar dana terfokus pada pos yang paling penting.",
      },
      {
        title: "Simulasikan & Terapkan Skenario 30 / 50 / 80 Jt",
        detail:
          "Di Tab Skenario, bandingkan pembagian ideal 10 kategori untuk budget 30 Jt, 50 Jt, 80 Jt, atau angka custom. Klik Terapkan ke Workspace untuk memperbarui target & alokasi kategori secara aman tanpa menghapus vendor yang sudah Anda catat.",
      },
      {
        title: "Gunakan Script Negosiasi Vendor Auto-Fill",
        detail:
          "Di Tab Negosiasi, pilih template chat penawaran/negosiasi bonus vendor. Tanggal nikah & estimasi tamu otomatis terisi — cukup klik Salin atau Kirim WhatsApp.",
      },
      {
        title: "Audit Checklist 10 Kesalahan Fatal & Hemat Digital",
        detail:
          "Centang potensi penghematan Digital-First dan pastikan kalian menghindari 10 kesalahan umum calon pengantin. Progres checklist otomatis tersimpan per workspace.",
      },
    ],
    highlights: [
      "Menerapkan skenario di /panduan bersifat aman (upsert kategori tanpa menghapus data vendor/termin existing).",
      "Dilengkapi panduan tips menikah nyaman di bawah Rp 50 Juta & daftar 7 nilai tambah negosiasi.",
      "Tersedia cepat di Sidebar Desktop maupun tombol pintasan di halaman Profil (/settings) pada perangkat mobile.",
    ],
    proTip:
      "Isi Tab Prioritas & WIFE sebelum survei gedung atau wedding expo pertama kali agar kalian punya batas anggaran yang disepakati berdua dan tidak mudah tergoda upgrade impulsif.",
    keywords: [
      "panduan",
      "strategi",
      "wife",
      "prioritas",
      "skenario",
      "30 juta",
      "50 juta",
      "80 juta",
      "negosiasi",
      "script",
      "kesalahan fatal",
      "hemat",
    ],
  },
  {
    id: "offline-pwa-ekspor",
    number: "13",
    title: "Mode Offline PWA, Notifikasi H-3 & Ekspor PDF/Excel",
    subtitle: "Tetap lancar tanpa internet, pengingat jatuh tempo otomatis & unduh laporan 4 sheet",
    category: "TEKNIS",
    planBadge: "Semua Paket",
    iconKey: "offline",
    routeHref: "/settings",
    routeLabel: "Buka Pengaturan & Ekspor",
    overview:
      "NikahPlan dibangun sebagai Progressive Web App (PWA) Offline-First. Seluruh fitur pencatatan, ekspor laporan, dan pengaturan sinkronisasi dikelola dari halaman Profil & Pengaturan (/settings).",
    steps: [
      {
        title: "Install NikahPlan ke Layar Utama (PWA)",
        detail:
          "Di Chrome Android, ketuk banner Install atau menu Browser → Tambahkan ke Layar Utama. Di Safari iPhone/iPad, ketuk ikon Share → Add to Home Screen agar NikahPlan tampil layar penuh layaknya aplikasi native.",
      },
      {
        title: "Catat Data Saat Offline & Sinkronisasi Otomatis",
        detail:
          "Saat sinyal hilang di basement gedung atau luar negeri, Anda tetap bisa menambah vendor, termin, foto struk, maupun angpao. Data masuk ke antrean lokal IndexedDB dan otomatis tersinkronisasi begitu internet kembali (atau klik Sinkronkan Sekarang di /settings).",
      },
      {
        title: "Aktifkan Notifikasi Pengingat H-3 Jatuh Tempo",
        detail:
          "Pada kartu Notifikasi Jatuh Tempo Vendor (H-3) di /settings, klik Aktifkan Pengingat lalu izinkan notifikasi browser agar perangkat menerima pengingat 3 hari sebelum termin DP/pelunasan jatuh tempo.",
      },
      {
        title: "Ekspor Laporan PDF & Excel (.xlsx) Kapan Saja",
        detail:
          "Klik Unduh Laporan PDF untuk ringkasan siap cetak/kirim ke orang tua, atau Unduh Excel (.xlsx) untuk file spreadsheet lengkap (Ringkasan, Vendor & Termin, Angpao, Honeymoon, serta tambahan 5 sheet Tabungan, Rundown, KUA, Seserahan & Timeline khusus Complete Couple Pass) — keduanya tetap berfungsi saat offline.",
      },
    ],
    highlights: [
      "Badge status sinkronisasi real-time (Tersinkronisasi / Offline / Antrean Tertunda) di bagian atas setiap halaman.",
      "Tombol Bersihkan Cache Lokal tersedia di /settings bila ingin menyegarkan penyimpanan perangkat tanpa menghapus data server.",
      "Ekspor laporan diproses 100% di perangkat sehingga cepat dan menjaga privasi data keuangan Anda.",
    ],
    proTip:
      "Gunakan Unduh Laporan PDF sebelum rapat keluarga besar agar orang tua kedua belah pihak dapat melihat rincian anggaran & porsi Split Funding secara rapi dan transparan.",
    keywords: [
      "offline",
      "pwa",
      "install",
      "ios",
      "android",
      "sinkronisasi",
      "indexeddb",
      "notifikasi",
      "push",
      "reminder",
      "h-3",
      "ekspor",
      "export",
      "pdf",
      "excel",
      "xlsx",
      "cache",
    ],
  },
  {
    id: "keamanan-kenyamanan",
    number: "14",
    title: "Keamanan Transaksi & Kenyamanan Input Nominal",
    subtitle: "Popup konfirmasi di semua aksi, alert sukses/gagal real-time & format ribuan otomatis",
    category: "TEKNIS",
    planBadge: "Semua Paket",
    iconKey: "shield",
    routeHref: "/dashboard",
    routeLabel: "Kembali ke Aplikasi",
    overview:
      "Setiap transaksi penting di NikahPlan dilengkapi lapisan pengaman antarmuka untuk mencegah salah ketik angka nol, salah hapus data, atau keraguan apakah perubahan sudah tersimpan.",
    steps: [
      {
        title: "Format Pemisah Ribuan Otomatis (2.000.000)",
        detail:
          "Seluruh kolom nominal anggaran, harga vendor, termin DP, angpao, target honeymoon, hingga kurs otomatis memformat angka dengan titik ribuan saat Anda mengetik maupun menempel teks (paste).",
      },
      {
        title: "Popup Konfirmasi Sebelum Simpan atau Hapus",
        detail:
          "Setiap kali Anda menekan tombol Simpan/Publikasikan atau Hapus di fitur mana pun, muncul dialog konfirmasi halus yang merangkum nama item & nominalnya. Menekan Batal atau Esc menutup konfirmasi tanpa menghilangkan isian form Anda.",
      },
      {
        title: "Alert Notifikasi Sukses, Gagal & Antrean Offline",
        detail:
          "Setelah transaksi selesai, notifikasi toast muncul di pojok atas layar: Hijau (berhasil tersimpan ke server), Kuning/Amber (tersimpan aman di antrean offline), atau Merah (gagal beserta pesan penyebabnya).",
      },
    ],
    highlights: [
      "Kompresi gambar tajam otomatis (≤ 180–260 KB WebP) + hapus otomatis foto lama menjaga kuota storage hemat & halaman undangan cepat dibuka tamu.",
      "Keamanan data dilindungi Row Level Security (RLS) Supabase sehingga hanya Anda dan pasangan yang dapat mengakses data workspace.",
      "Halaman undangan publik (/u/[slug]) hanya menampilkan data yang Anda publikasikan; data anggaran & vendor tetap 100% privat.",
    ],
    proTip:
      "Anda bisa langsung copy-paste angka seperti 'Rp 12.500.000' dari chat penawaran vendor ke kolom harga deal di NikahPlan — kolom nominal akan otomatis membersihkannya menjadi 12.500.000.",
    keywords: [
      "keamanan",
      "konfirmasi",
      "popup",
      "alert",
      "toast",
      "sukses",
      "gagal",
      "nominal",
      "ribuan",
      "format",
      "privasi",
      "rls",
    ],
  },
];

export const USER_GUIDE_FAQS: UserGuideFaq[] = [
  {
    id: "faq-upgrade",
    question: "Saya sudah beli Wedding Only Pass, apakah bisa upgrade ke Complete Couple Pass?",
    answer:
      "Bisa! Buka menu Profil & Pengaturan (/settings) lalu klik tombol Upgrade ke Complete Couple Pass (atau buka /undangan / tab Honeymoon). Anda hanya perlu membayar selisih harga saja (bukan harga penuh), dan seluruh data anggaran serta vendor yang sudah dicatat tetap utuh.",
    keywords: ["upgrade", "wedding only", "complete pass", "selisih", "paket"],
  },
  {
    id: "faq-partner-join",
    question: "Apakah pasangan saya harus bayar lagi untuk ikut memakai aplikasi?",
    answer:
      "Tidak perlu! Satu Couple Pass berlaku untuk 2 akun (Owner & Partner). Cukup kirim tautan undangan /join/[kode] dari menu Profil (/settings) lewat WhatsApp. Setelah pasangan login melalui tautan tersebut, akunnya langsung aktif dan tersambung ke workspace bersama.",
    keywords: ["pasangan", "bayar", "gratis", "join", "undang", "partner"],
  },
  {
    id: "faq-draft-undangan",
    question: "Mengapa tautan undangan /u/[slug] saya belum bisa dibuka oleh tamu?",
    answer:
      "Pastikan Anda sudah mengklik tombol Simpan & Publikasikan (bukan hanya Simpan Draft) di halaman /undangan dan status di header berubah menjadi 'Live Publik'. Selama masih berstatus Draft, hanya Anda dan pasangan yang sedang login yang bisa melihat pratinjaunya.",
    keywords: ["undangan", "draft", "publik", "tamu", "tidak bisa dibuka", "slug"],
  },
  {
    id: "faq-tema-undangan",
    question: "Apakah tema undangan bisa diganti-ganti setelah dipublikasikan?",
    answer:
      "Ya, Anda bebas berganti antara ke-12 tema (Botanical Sage, Editorial Magazine, Javanese Heritage, Polaroid Scrapbook, Sakura Blush, Classic Ivory Gold, Warm Terracotta, dan Midnight Garden) kapan saja. Cek hasilnya di Live Preview lalu klik Simpan & Publikasikan — tautan /u/[slug] tetap sama.",
    keywords: ["tema", "ganti", "undangan", "layout", "preview"],
  },
  {
    id: "faq-foto-besar",
    question: "Foto prewedding atau struk saya berukuran besar (5–10 MB), apakah bisa diunggah?",
    answer:
      "Bisa! NikahPlan memiliki mesin kompresi gambar adaptif di browser (maksimal file mentah 25 MB). Foto otomatis disesuaikan resolusinya dan dikompresi ke WebP tajam (≤ 180–260 KB) tanpa membuat gambar pecah/blur, serta otomatis menghapus file foto lama dari storage bila Anda mengganti cover atau menghapus foto galeri.",
    keywords: ["foto", "gambar", "besar", "kompres", "upload", "struk", "galeri"],
  },
  {
    id: "faq-offline-sync",
    question: "Bagaimana jika saya mencatat pengeluaran saat tidak ada sinyal internet?",
    answer:
      "Semua perubahan tetap berhasil dicatat dan disimpan di penyimpanan lokal perangkat (IndexedDB) dengan notifikasi kuning 'disimpan di antrean offline'. Begitu HP kembali terhubung internet, aplikasi otomatis menyinkronkannya ke server — atau Anda bisa menekan 'Sinkronkan Sekarang' di /settings.",
    keywords: ["offline", "sinyal", "internet", "antrean", "sinkronisasi", "indexeddb"],
  },
  {
    id: "faq-musik-undangan",
    question: "Bagaimana cara membuat Tautan Langsung File Audio (.mp3) untuk musik kustom di Undangan Online?",
    answer:
      "Selain 4 preset musik ambient bawaan (Romantic Piano, Celesta Music Box, Botanical Harp, Soft Pelog Heritage), Anda bisa memakai lagu sendiri dengan cara mengunggah file .mp3 (disarankan ≤ 5 MB) ke catbox.moe (gratis tanpa login, langsung mendapat link https://files.catbox.moe/xxxx.mp3) atau ke Dropbox lalu salin tautan Share-nya (tempel di kolom URL Audio Kustom lalu klik tombol konversi 1-klik untuk mengubah ?dl=0 menjadi ?raw=1). Hindari link halaman YouTube atau Spotify karena tidak bisa diputar langsung oleh pemutar audio browser.",
    keywords: [
      "musik",
      "audio",
      "mp3",
      "backsound",
      "lagu",
      "tautan",
      "dropbox",
      "catbox",
      "google drive",
      "undangan",
    ],
  },
  {
    id: "faq-reset-budget",
    question: "Apakah menerapkan Skenario di /panduan akan menghapus data vendor saya?",
    answer:
      "Tidak. Menerapkan Skenario (30/50/80 Jt atau custom) hanya memperbarui target anggaran workspace dan menambah/memperbarui alokasi kategori. Seluruh item vendor, termin pembayaran, dan bukti bayar yang sudah Anda catat tetap aman.",
    keywords: ["skenario", "panduan", "hapus", "vendor", "aman", "reset"],
  },
  {
    id: "faq-menu-mobile-complete-pass",
    question: "Di mana letak menu Tabungan Bersama, Rundown, Dokumen KUA, Seserahan, dan Timeline di HP?",
    answer:
      "Pada perangkat mobile, ketuk tombol 'Menu' di pojok kanan bawah bilah navigasi untuk membuka panel akses cepat berisi 5 fitur Complete Couple Pass (Tabungan Bersama, Rundown Acara, Dokumen KUA & Legal, Seserahan & Hadiah, Checklist & Timeline) beserta Panduan dan Profil. Anda juga bisa mengaksesnya langsung dari kartu ringkasan di halaman Beranda.",
    keywords: ["menu", "mobile", "hp", "tabungan", "rundown", "kua", "seserahan", "checklist", "timeline"],
  },
  {
    id: "faq-template-complete-pass",
    question: "Apakah saya harus mengisi Rundown, Dokumen KUA, Seserahan, dan Timeline dari nol?",
    answer:
      "Tidak perlu! Setiap modul dilengkapi tombol 'Muat Template' 1 klik yang berisi standar pernikahan Indonesia (jadwal Akad & Resepsi, syarat KUA N1–N4 & SIMKAH, daftar Mahar & Seserahan populer, hingga 20 tugas Master Timeline H-12 Bulan s/d Pasca Nikah) yang bisa langsung Anda ubah, tambah, atau hapus sesuai kebutuhan.",
    keywords: ["template", "otomatis", "rundown", "kua", "seserahan", "timeline", "checklist"],
  },
];
