<div align="center">

<img src="public/brand/logo-mark-light.png" alt="Logo NikahPlan" width="120" />

# NikahPlan

**From *"I Do"* to Honeymoon — Aplikasi PWA Offline-First untuk Perencanaan Anggaran Pernikahan, Undangan Digital, Angpao, & Dompet Bulan Madu Pasangan Indonesia.**

[![Live Production](https://img.shields.io/badge/Live-nikahplan.id-141726?style=for-the-badge&logo=vercel&logoColor=E09F3E)](https://nikahplan.id)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20Realtime-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![PWA Offline-First](https://img.shields.io/badge/PWA-Offline--First-4F6BF6?style=for-the-badge)](https://nikahplan.id)

[Kunjungi Aplikasi](https://nikahplan.id) · [Kalkulator Nikah Gratis](https://nikahplan.id/kalkulator-nikah) · [Blog Panduan](https://nikahplan.id/blog) · [User Guide](https://nikahplan.id/user-guide)

</div>

---

## Pratinjau Aplikasi

| Landing Page & Simulasi Interaktif | Dashboard Anggaran & Insight |
| :---: | :---: |
| ![Landing Page](docs/screenshots/landing.jpg) | ![Dashboard](docs/screenshots/dashboard.jpg) |

| Vendor, Multi-Termin & Status Pembayaran | Studio Undangan Digital (12 Tema + Live Preview) |
| :---: | :---: |
| ![Vendor & Termin](docs/screenshots/vendors.jpg) | ![Studio Undangan Digital](docs/screenshots/undangan.jpg) |

| Angpao & Gift Bridge | Tampilan Mobile PWA (Beranda) |
| :---: | :---: |
| ![Angpao & Gift Bridge](docs/screenshots/angpao-honeymoon.jpg) | <img src="docs/screenshots/mobile-pwa.jpg" alt="Tampilan Mobile PWA (Beranda)" width="240" /> |

---

## Fitur Unggulan

### 1. Perencanaan Anggaran & Kolaborasi Pasangan
- **Kolaborasi Real-Time 2 Akun (1 Workspace)**: Undang pasangan gratis tanpa bayar ulang via tautan `/join/[code]`.
- **Pembagian 3 Sumber Dana**: Pisahkan otomatis kontribusi **Tabungan Bersama**, **Keluarga Pria**, dan **Keluarga Wanita** beserta bar proporsi visual.
- **Tabungan Menuju Hari-H & Proyeksi Cashflow 4 Bulan**: Lacak setoran bulanan pasangan dan bandingkan langsung dengan jadwal jatuh tempo termin vendor.
- **Activity Log Pasangan Real-Time**: Pantau setiap perubahan nominal deal, pembayaran termin, dan setoran tabungan secara transparan.
- **Quick-Add 3 Detik (FAB)**: Catat pengeluaran saat survey wedding expo atau jajan honeymoon lengkap dengan foto struk terkompresi & multi-mata uang.

### 2. Manajemen Vendor, Kandidat & Multi-Termin
- **Perbandingan Kandidat Vendor**: Simpan & bandingkan 2–3 kandidat vendor sebelum mengunci satu vendor menjadi **Deal**.
- **Multi-Termin DP & Pelunasan + Bukti Bayar**: Pecah setiap vendor ke Booking Fee, DP, hingga Pelunasan dengan kompresi otomatis foto struk.
- **Pengingat 1-Klik**: Tambahkan jatuh tempo ke **Google Calendar**, **Apple Calendar (`.ics` dengan alarm H-3 & H-1)**, atau kirim pengingat via **WhatsApp**.
- **Ekspor Laporan Siap Rapat Keluarga**: Unduh ringkasan eksekutif **PDF 1–2 Halaman** bergaya Midnight Velvet maupun **Excel (`.xlsx`) 4-Sheet** meski sedang offline.

### 3. Studio Undangan Digital & RSVP
- **12 Tema Desain Responsif + Musik Ambient**: Pratinjau live interaktif bergaya ponsel sebelum dipublikasikan ke `/u/[slug]`.
- **Guest Share Manager (3 Mode Input)**: Tambah tamu satuan (dengan chip sapaan & akhiran cepat), import Excel/CSV, atau tempel massal — lengkap dengan 3 gaya pesan WhatsApp, progres pengiriman, dan pagination.
- **Rekap & Ekspor RSVP**: Filter kehadiran, pencarian tamu, statistik pax, dan ekspor Excel RSVP.

### 4. Angpao-to-Honeymoon Bridge
- **Pencatatan Angpao & Kado Fisik**: Catat pemasukan tunai, transfer, dan kado fisik, lalu alokasikan langsung untuk menutup sisa vendor atau masuk ke **Dompet Honeymoon**.
- **Kalkulator Uang Saku Harian Multi-Mata Uang**: Pisahkan biaya *Pre-Trip* (tiket/hotel) dan uang saku *On-Trip* dengan dukungan IDR, JPY, SGD, THB, MYR, KRW, EUR, USD, dan AUD.

### 5. PWA Offline-First, SEO & Growth Engine
- **Offline-First PWA**: Cache lokal (Dexie/IndexedDB) dengan outbox sinkronisasi otomatis, tampilan full-screen (`viewport-fit=cover` + `100dvh`), dan splash screen Midnight Velvet (Android & iOS).
- **Organic SEO Pages**: Halaman publik [`/kalkulator-nikah`](https://nikahplan.id/kalkulator-nikah) dan [`/blog`](https://nikahplan.id/blog) lengkap dengan JSON-LD (`SoftwareApplication`, `WebApplication`, `FAQPage`, `Article`) serta `sitemap.xml` dinamis.
- **Monetisasi & Growth**: Integrasi Midtrans Snap + webhook atomik, kode promo dinamis + preset Early Bird di **Admin Portal (`/admin`)**, serta **Program Referral Pasangan** (`?ref=REF-XXXXXX`).

---

## Arsitektur & Tech Stack

```mermaid
flowchart LR
    U["Pengguna (Web / Mobile PWA)"] --> N["Next.js 15 App Router"]
    N --> D["Dexie Offline Cache & Sync Queue"]
    N --> S["Supabase (Auth, PostgreSQL + RLS, Storage, Realtime)"]
    N --> M["Midtrans Snap & Webhook API"]
    N --> A["Vercel Analytics, Speed Insights, GA4 & Meta Pixel"]
```

| Lapisan | Teknologi |
|---|---|
| **Framework & UI** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Radix UI, Motion, Lucide Icons, Recharts |
| **Database & Auth** | Supabase (PostgreSQL, Row-Level Security, Auth Email/Google/Magic Link, Storage, Realtime) |
| **Offline & PWA** | Serwist (`@serwist/next`), Dexie (IndexedDB), TanStack React Query, Zustand |
| **Pembayaran** | Midtrans Snap API + Webhook Verifikasi Signature SHA-512 |
| **Ekspor & Utility** | `jspdf`, `jspdf-autotable`, `xlsx` (SheetJS), `zod` |
| **Analytics & SEO** | `@vercel/analytics`, `@vercel/speed-insights`, GA4, Meta Pixel, Dynamic Sitemap & OG Image |

---

## Struktur Direktori

```text
nikah-plan/
├── public/                     # Manifest PWA, ikon, service worker & verifikasi GSC
├── docs/screenshots/           # Aset screenshot untuk dokumentasi README
├── supabase/
│   ├── migrations/             # Migrasi SQL berurutan (001 s.d. 009)
│   └── combined_migrations.sql # Gabungan seluruh migrasi siap jalankan
├── scripts/
│   └── verify-supabase.mjs     # Skrip verifikasi tabel & bucket Supabase
└── src/
    ├── app/
    │   ├── (app)/              # Rute utama: dashboard, vendors, undangan, angpao, panduan, settings
    │   ├── admin/              # Admin Portal (paket, promo, konten, CS tiket, feedback)
    │   ├── api/                # Checkout, Midtrans webhook, promo, invitations, cron, push, support
    │   ├── blog/               # Halaman artikel panduan SEO (SSG)
    │   ├── kalkulator-nikah/   # Kalkulator biaya nikah publik (tanpa login)
    │   ├── u/[slug]/           # Halaman undangan digital publik
    │   ├── checkout/           # Halaman aktivasi & upgrade Couple Pass
    │   ├── onboarding/         # Wizard setup awal 4 langkah
    │   └── apple-splash/       # Generator splash screen portrait iOS PWA
    ├── components/             # Komponen UI, dashboard, vendors, invitations, pwa, analytics
    ├── hooks/                  # Custom hooks (realtime workspace, PWA install)
    ├── lib/                    # Midtrans, Supabase client/admin, referral, analytics, export PDF/Excel
    ├── store/                  # Zustand app store
    └── types/                  # Definisi tipe TypeScript & skema Database Supabase
```

---

## Instalasi Lokal

### Prasyarat
- **Node.js** `>= 20.x`
- Akun **Supabase** (PostgreSQL + Auth + Storage)
- Akun **Midtrans** (Sandbox untuk development / Production untuk live)

### Langkah Setup
1. **Clone repositori & instal dependensi**
   ```bash
   git clone <repo-url>
   cd nikah-plan
   npm install
   ```

2. **Konfigurasi Environment Variables**
   Buat file `.env.local` di root proyek:
   ```env
   # App URL
   NEXT_PUBLIC_APP_URL=http://localhost:3000

   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<supabase-anon-key>
   SUPABASE_SERVICE_ROLE_KEY=<supabase-service-role-key>

   # Midtrans
   MIDTRANS_IS_PRODUCTION=false
   MIDTRANS_SERVER_KEY=<midtrans-server-key>
   MIDTRANS_PUBLIC_MIDTRANS_CLIENT_KEY=<midtrans-client-key>

   # Admin & Cron
   ADMIN_EMAILS=admin@domainanda.com
   CRON_SECRET=<random-long-secret>

   # Web Push (Opsional)
   NEXT_PUBLIC_VAPID_PUBLIC_KEY=<vapid-public-key>
   VAPID_PRIVATE_KEY=<vapid-private-key>
   VAPID_SUBJECT=mailto:admin@domainanda.com

   # SEO & Analytics (Opsional - Production)
   NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=
   NEXT_PUBLIC_GA_ID=
   NEXT_PUBLIC_META_PIXEL_ID=
   ```

3. **Jalankan Migrasi Database Supabase (`001`–`009`)**
   - Buka **Supabase Dashboard → SQL Editor** lalu jalankan [supabase/combined_migrations.sql](supabase/combined_migrations.sql) (atau jalankan file satu per satu di `supabase/migrations/`).
   - Verifikasi kesiapan tabel & storage bucket:
     ```bash
     npm run db:verify
     ```

4. **Jalankan Server Development**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

---

## Panduan Environment Variables di Vercel

| Variabel | Tipe di Vercel | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | **Config** | Domain produksi (`https://nikahplan.id`) |
| `NEXT_PUBLIC_SUPABASE_URL` | **Config** | Endpoint publik project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Config** | Anon/public key Supabase (dilindungi RLS) |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | **Config** | Public key Web Push |
| `NEXT_PUBLIC_GA_ID` | **Config** | Measurement ID Google Analytics 4 *(opsional)* |
| `NEXT_PUBLIC_META_PIXEL_ID` | **Config** | ID Meta Pixel *(opsional)* |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | **Config** | Meta verification GSC *(opsional)* |
| `MIDTRANS_IS_PRODUCTION` | **Config** | `true` untuk Production, `false` untuk Preview/Dev |
| `MIDTRANS_PUBLIC_MIDTRANS_CLIENT_KEY` | **Config** | Client Key Midtrans Snap |
| `VAPID_SUBJECT` | **Config** | Kontak VAPID (`mailto:...`) |
| `ADMIN_EMAILS` | **Sensitive** / Config | Daftar email admin dipisahkan koma |
| `SUPABASE_SERVICE_ROLE_KEY` | **Sensitive** | **Rahasia** — akses server bypass RLS |
| `MIDTRANS_SERVER_KEY` | **Sensitive** | **Rahasia** — API & verifikasi webhook Midtrans |
| `VAPID_PRIVATE_KEY` | **Sensitive** | **Rahasia** — pengirim push notification |
| `CRON_SECRET` | **Sensitive** | **Rahasia** — autentikasi cron `/api/cron/due-reminders` |

---

## Skrip NPM

```bash
npm run dev        # Jalankan development server (Turbopack)
npm run typecheck  # Cek tipe TypeScript (tsc --noEmit)
npm run lint       # Jalankan ESLint Next.js
npm run build      # Build produksi + bundel Service Worker (/sw.js)
npm run start      # Jalankan server produksi lokal
npm run db:verify  # Verifikasi skema & bucket Supabase
```

---

## Lisensi

Hak cipta &copy; 2026 **NikahPlan**. Seluruh hak cipta dilindungi.
