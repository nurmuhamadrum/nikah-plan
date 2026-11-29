export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: string;
  publishedAt: string;
  readMinutes: number;
  keywords: string[];
  heroSummary: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  takeaway: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "rincian-biaya-nikah-50-juta-indonesia",
    title: "Rincian Biaya Nikah 50 Juta di Indonesia: Pembagian Pos & Tips Hemat",
    description:
      "Simulasi lengkap rincian biaya nikah Rp 50 juta untuk 150–250 tamu di Indonesia: alokasi katering, MUA, dokumentasi, undangan digital, hingga dana darurat 10%.",
    category: "Anggaran Nikah",
    publishedAt: "2026-11-29",
    readMinutes: 5,
    keywords: [
      "biaya nikah 50 juta",
      "rincian anggaran pernikahan",
      "budget nikah hemat indonesia",
    ],
    heroSummary:
      "Menikah dengan anggaran Rp 50 juta sangat mungkin terlaksana dengan rapi dan berkesan jika proporsi katering, jumlah tamu, dan pos non-vendor dikunci sejak awal.",
    sections: [
      {
        heading: "1. Kunci Utama Budget 50 Juta: Batasi Jumlah Tamu",
        paragraphs: [
          "Di Indonesia, 45% hingga 55% total biaya pernikahan hampir selalu terserap pada venue dan katering. Dengan budget Rp 50 juta, skala ideal adalah 150 hingga 250 tamu (sekitar 75–125 undangan) agar kualitas makanan tetap enak dan tidak terburu-buru.",
        ],
        bullets: [
          "Katering & Venue (45% — Rp 22.500.000): Paket rumah/aula/restoran dengan menu prasmanan ~Rp 75.000–90.000/pax.",
          "Dekorasi & Lighting (12% — Rp 6.000.000): Pelaminan minimalis elegan, backdrop akad, dan pencahayaan hangat.",
          "MUA & Busana Pengantin (14% — Rp 7.000.000): Sewa baju akad + resepsi beserta rias orang tua.",
          "Dokumentasi Foto & Video (10% — Rp 5.000.000): Liputan akad & resepsi dengan hasil edit file digital.",
          "Administrasi KUA, Mahar & Cincin (8% — Rp 4.000.000): Biaya KUA/catatan sipil, mahar, dan seserahan inti.",
          "Undangan Digital, Souvenir & MC (3% — Rp 1.500.000): Ganti undangan cetak dengan undangan online personal.",
          "Buffer & Dana Darurat (8% — Rp 4.000.000): Cadangan konsumsi panitia, charge listrik, dan biaya tak terduga.",
        ],
      },
      {
        heading: "2. Strategi Hemat Rp 3–6 Juta Tanpa Mengurangi Estetika",
        paragraphs: [
          "Alih-alih memotong kualitas makanan atau fotografer, fokuslah pada penghematan pos yang jarang diingat tamu setelah acara selesai.",
        ],
        bullets: [
          "Gunakan undangan digital dengan personalisasi nama tamu (?to=...) dan kirim langsung lewat WhatsApp — hemat Rp 1,5–3 juta biaya cetak.",
          "Pilih akad dan resepsi di hari serta lokasi yang sama untuk memangkas biaya transportasi, makeup ulang, dan sewa ruangan ganda.",
          "Bandingkan minimal 2–3 kandidat vendor per kategori sebelum membayar DP agar tidak terjebak biaya tambahan tersembunyi.",
        ],
      },
      {
        heading: "3. Catat Setiap Termin DP agar Cashflow Tidak Kaget",
        paragraphs: [
          "Kesalahan paling sering pada budget 50 juta bukan karena totalnya kurang, melainkan karena jadwal pelunasan H-14 menumpuk di bulan yang sama. Pecah setiap vendor menjadi termin Booking Fee, DP 30%, dan Pelunasan, lalu cocokkan dengan target tabungan bulanan berdua.",
        ],
      },
    ],
    takeaway:
      "Dengan pembagian proporsional dan kontrol termin DP sejak H-6 bulan, budget Rp 50 juta cukup untuk acara hangat, makanan enak, dan dokumentasi memuaskan tanpa utang setelah menikah.",
  },
  {
    slug: "cara-membagi-biaya-nikah-pria-dan-wanita",
    title: "Cara Membagi Biaya Nikah Keluarga Pria & Wanita Tanpa Drama",
    description:
      "Panduan praktis menyepakati pembagian dana pernikahan antara tabungan pasangan, keluarga pria, dan keluarga wanita secara transparan sebelum rapat keluarga.",
    category: "Kolaborasi Pasangan",
    publishedAt: "2026-11-29",
    readMinutes: 4,
    keywords: [
      "pembagian biaya nikah pria dan wanita",
      "split budget pernikahan",
      "rapat keluarga pernikahan",
    ],
    heroSummary:
      "Diskusi biaya nikah sering sensitif bukan karena angkanya, melainkan karena belum ada rincian tertulis yang transparan untuk dibahas bersama kedua keluarga.",
    sections: [
      {
        heading: "1. Tentukan 3 Model Pembagian Dana yang Paling Umum",
        paragraphs: [
          "Tidak ada aturan baku yang wajib diikuti semua pasangan. Pilih model yang paling sesuai dengan kondisi finansial dan adat keluarga masing-masing:",
        ],
        bullets: [
          "Model Mandiri Berdua (100% Tabungan Bersama): Pasangan menanggung seluruh biaya, orang tua fokus menjadi tamu kehormatan. Bebas menentukan konsep acara.",
          "Model Split Proporsional (mis. 50:50 atau 60:40): Kedua keluarga menyepakati plafon kontribusi di awal, sisanya ditutup tabungan bersama.",
          "Model Bagi Pos Spesifik: Misalnya pihak pria menanggung venue & katering, pihak wanita menanggung dekorasi & MUA, sementara pasangan menanggung dokumentasi & cincin.",
        ],
      },
      {
        heading: "2. Bawa Ringkasan 1 Halaman Saat Rapat Keluarga",
        paragraphs: [
          "Orang tua jauh lebih tenang ketika melihat angka ringkas yang terpisah jelas antara porsi Tabungan Bersama, Keluarga Pria, dan Keluarga Wanita — dibandingkan tabel mentah yang membingungkan.",
          "Dengan mencatat setiap termin pembayaran beserta label sumber dananya, kalian bisa mencetak atau mengirim ringkasan PDF Siap Rapat Keluarga kapan saja via WhatsApp.",
        ],
      },
      {
        heading: "3. Sepakati Juga Alokasi Uang Angpao Sejak Awal",
        paragraphs: [
          "Sebelum hari-H, bicarakan dengan halus apakah amplop/angpao resepsi akan digunakan untuk menutup sisa vendor, dikembalikan proporsional ke orang tua, atau menjadi modal awal rumah tangga & bulan madu.",
        ],
      },
    ],
    takeaway:
      "Keterbukaan angka sejak awal mencegah salah paham antar keluarga besar. Catat setiap kontribusi secara real-time agar kedua belah pihak selalu melihat posisi dana yang sama.",
  },
  {
    slug: "daftar-hidden-cost-pernikahan-indonesia",
    title: "7 Biaya Tersembunyi (Hidden Cost) Pernikahan yang Sering Bikin Overbudget",
    description:
      "Jangan sampai kaget mendekati hari-H! Ini 7 pos biaya non-vendor pernikahan di Indonesia yang wajib masuk kalkulator anggaran sejak awal.",
    category: "Tips Anti Boncos",
    publishedAt: "2026-11-29",
    readMinutes: 4,
    keywords: [
      "biaya tersembunyi pernikahan",
      "hidden cost nikah",
      "biaya non vendor pernikahan",
    ],
    heroSummary:
      "Banyak pasangan sudah menghitung katering, gedung, dan MUA dengan teliti, tetapi tetap overbudget 15–20% di bulan terakhir karena lupa pos-pos kecil non-vendor.",
    sections: [
      {
        heading: "7 Pos Hidden Cost yang Paling Sering Terlewat",
        paragraphs: [
          "Pastikan ketujuh komponen berikut sudah memiliki pos anggaran tersendiri (atau masuk ke dana buffer 10%) sebelum Anda mengunci harga deal vendor utama:",
        ],
        bullets: [
          "Biaya KUA / Catatan Sipil & Administrasi: Penghulu di luar jam/kantor KUA, surat numpang nikah, hingga legalisir dokumen.",
          "Konsumsi Panitia, Keluarga & Crew Vendor: Nasi box pagi saat akad dan makan siang crew WO/fotografer/band (sering mencapai Rp 2–4 juta).",
          "Seragam Keluarga Inti & Bridesmaid/Groomsmen: Bahan kain + ongkos jahit seragam orang tua, saudara kandung, dan penerima tamu.",
          "Charge Gedung & Corkage Fee: Biaya listrik tambahan lighting/sound, biaya masuk vendor luar rekanan, dan biaya lembur loading dekor.",
          "Biaya Test Food, Technical Meeting & Transport Survey: Konsumsi rapat keluarga/TM dan bensin/tol saat survey lokasi.",
          "Tipping & Amplop Penghulu, MC, serta Crew Lapangan: Biaya apresiasi di hari-H yang biasanya dibayar tunai.",
          "Akomodasi Keluarga Luar Kota: Penginapan hotel/homestay untuk keluarga inti yang datang dari luar kota.",
        ],
      },
      {
        heading: "Cara Mengantisipasi Hidden Cost di Awal Perencanaan",
        paragraphs: [
          "Sisihkan minimal 10% dari total target budget sebagai pos Dana Darurat & Hidden Cost. Setiap kali melakukan negosiasi vendor, tanyakan secara eksplisit: apakah harga paket sudah termasuk charge gedung, transport crew, dan overtime?",
        ],
      },
    ],
    takeaway:
      "Mengenali hidden cost di awal jauh lebih murah daripada menambalnya dengan dana darurat pribadi di minggu terakhir menjelang akad.",
  },
  {
    slug: "cara-mengatur-angpao-nikah-untuk-honeymoon",
    title: "Strategi Mengelola Uang Angpao Resepsi Jadi Dana Honeymoon Bebas Utang",
    description:
      "Cara memisahkan catatan angpao tunai & transfer, menutup sisa kewajiban vendor, lalu mengonversi sisa dana ke uang saku harian honeymoon multi-mata uang.",
    category: "Honeymoon & Angpao",
    publishedAt: "2026-11-29",
    readMinutes: 4,
    keywords: [
      "mengatur uang angpao nikah",
      "budget honeymoon bali jepang",
      "dompet bulan madu",
    ],
    heroSummary:
      "Resepsi selesai bukan berarti perencanaan finansial berhenti. Dengan jembatan Angpao-to-Honeymoon, sisa amplop resepsi bisa langsung berubah menjadi liburan bulan madu yang tenang.",
    sections: [
      {
        heading: "1. Catat Angpao Tunai, Transfer & Kado Fisik di Hari yang Sama",
        paragraphs: [
          "Minta 1–2 orang terpercaya dari keluarga atau sahabat membantu mencatat nama pemberi, nominal tunai/transfer, dan kado fisik begitu kotak amplop dibuka. Selain rapi untuk ucapan terima kasih, kalian langsung tahu total dana bersih yang masuk.",
        ],
      },
      {
        heading: "2. Terapkan Urutan Prioritas 3 Pos Alokasi Angpao",
        paragraphs: [
          "Agar uang angpao tidak habis tanpa jejak, bagi alokasinya berdasarkan 3 urutan prioritas:",
        ],
        bullets: [
          "Prioritas 1 — Tutup Sisa Kewajiban Vendor: Lunasi dulu jika masih ada pelunasan vendor, overtime gedung, atau pinjaman sementara.",
          "Prioritas 2 — Tabungan Awal Rumah Tangga: Sisihkan minimal 20–30% untuk kebutuhan bulan-bulan pertama setelah menikah.",
          "Prioritas 3 — Dompet Honeymoon: Alokasikan sisanya ke pos tiket/hotel (Pre-Trip) dan uang saku harian (On-Trip).",
        ],
      },
      {
        heading: "3. Pisahkan Biaya Pre-Trip dan Uang Saku Harian",
        paragraphs: [
          "Misalnya kalian memiliki dana honeymoon Rp 15 juta untuk 5 hari di Bali atau Rp 30 juta untuk 7 hari di Jepang. Pisahkan biaya pasti (tiket pesawat, hotel, visa/JR Pass) sejak di Indonesia, lalu bagi sisa dana dengan jumlah hari agar kalian tahu batas jajan harian dalam IDR maupun mata uang lokal (JPY, SGD, KRW, EUR).",
        ],
      },
    ],
    takeaway:
      "Bulan madu terasa jauh lebih nikmat saat kalian tahu persis batas jajan harian tanpa takut pulang membawa tagihan kartu kredit.",
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
