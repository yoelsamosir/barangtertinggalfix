# Lost and Found — Balai Perpustakaan DPAD DIY

Next.js 16 (App Router, TypeScript, Tailwind) + Supabase (Postgres, Auth, Storage).
Dokumentasi endpoint: [docs/API.md](docs/API.md).

## Arsitektur backend

Setiap folder punya satu tugas. Alur sebuah request:

```
Browser / Postman
  │
  ├─ proxy.ts ─────────── CSP ber-nonce, tolak CSRF /api, 401 /api/petugas, redirect halaman
  │
  ├─ app/api/**/route.ts ─┐   ADAPTER (kulit tipis): baca request -> panggil -> tulis response
  ├─ lib/actions/*        ─┘
  │
  ├─ lib/services/*  ──── USE CASE: cek akses -> validasi -> rate limit/captcha -> file -> DB -> refresh
  ├─ lib/queries/*   ──── BACA data (cek akses petugas di sini)
  │
  ├─ lib/mutations/* ──── TULIS ke database saja
  ├─ lib/storage/*   ──── file di Supabase Storage + validasi foto
  ├─ lib/security/*  ──── rate limit, Turnstile, CSP, origin, IP klien
  │
  └─ Supabase ─────────── RLS + fungsi database (aturan bisnis & lapisan keamanan terakhir)
```

```
supabase/migrations/
  01_skema            tipe, tabel, relasi, indeks (tanpa logika)
  02_otomasi          penomoran BLG/CLM & trigger integritas
  03_akses            is_petugas, RLS tabel, bucket & policy Storage
  04_fungsi_publik    cari/detail barang publik, ajukan klaim (khusus server)
  05_fungsi_petugas   verifikasi klaim, proses pengembalian
  06_fungsi_laporan   statistik dashboard & laporan
  07_rate_limit       tabel & fungsi pembatas percobaan
  08_akun             cek password lama
  09_perbaikan_keamanan  cek kuota tanpa memakai (anti kunci akun), foto bukti wajib di folder klaimnya
  10_batas_no_hp       nomor HP klaim maksimal 13 digit
  11_peran_admin       peran petugas/admin, is_admin, daftar/ubah status/atur peran petugas (khusus admin)
  12_hak_tabel         hak tabel eksplisit (project Supabase baru tidak memberi hak bawaan)
  13_laporan_kehilangan laporan barang tertinggal dari pengunjung (lost_reports)
supabase/seed.sql     data contoh (lokal saja)
supabase/tests/       tes pgTAP (40 tes alur + keamanan)

app/api/              REST API (lihat docs/API.md)
lib/
  services/     use case: auth, akun, barang, klaim, pengembalian, petugas (kelola akun, khusus admin)
  queries/      baca data: publik, barang, klaim, pengembalian, dashboard, laporan, petugas
  mutations/    tulis database: barang, klaim, pengembalian, akun, petugas
  actions/      Server Action untuk form UI (+ jalankan.ts: sesi habis -> /login)
  api/          helper REST: baca body/query, tulis response & status HTTP
  security/     rate-limit, turnstile, csp, origin, ip-klien
  storage/      foto-barang (publik), bukti-serah-terima (privat), validasi-foto
  validation/   skema zod per domain
  supabase/     klien browser/server/admin, sesi proxy, filter, tipe hasil generate
  auth.ts       identitas petugas: getPetugas, pastikanPetugas (lempar), requirePetugas (redirect),
                pastikanAdmin / requireAdmin untuk halaman & data khusus admin
  result.ts     bentuk hasil semua operasi { ok, data } | { ok:false, jenis, error }
  errors.ts     error database -> pesan & jenis
  env-server.ts variabel rahasia (divalidasi)
  revalidate.ts, routes.ts, domain.ts, config.ts, pagination.ts, form.ts, utils/
```

### Peran
| Peran | Masuk lewat | Akses |
|---|---|---|
| Pengunjung | tanpa login | cari & lihat barang (kolom aman), ajukan klaim |
| Petugas aktif | email + password + captcha | semua fitur barang, klaim, pengembalian, laporan |
| Admin | sama dengan petugas | fitur petugas + menu **Kelola Petugas**: tambah akun, nonaktifkan/aktifkan, atur peran, reset password |
| Petugas nonaktif | — | ditolak saat login; sesi lama langsung tidak bisa membaca data |

Admin pertama = akun paling awal saat migrasi 11 dijalankan. Admin tidak bisa menonaktifkan atau menurunkan
perannya sendiri, jadi selalu ada minimal satu admin aktif. Dashboard Supabase tetap bisa dipakai sebagai cadangan.

### Lapisan keamanan
1. **proxy.ts** — CSP ber-nonce, tolak request lintas situs ke `/api`, 401/redirect bila belum login.
2. **Header** — `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (kamera hanya situs ini), HSTS.
3. **Services/queries** — `pastikanPetugas()` di setiap operasi petugas; validasi zod semua input.
4. **Anti-spam** — Cloudflare Turnstile (klaim & login) + rate limit di database (IP/email di-hash).
5. **Database** — RLS & hak eksekusi fungsi; status hanya berubah lewat fungsi alur;
   `ajukan_klaim` hanya bisa dipanggil server (anon key publik tidak bisa melewati captcha).
6. **Storage** — foto bukti di bucket privat, signed URL 5 menit, tidak bisa dihapus setelah tercatat.

## Arsitektur UI

```
app/(publik)/        halaman pengunjung (header + footer bersama): beranda, detail barang, form klaim
app/login/           halaman masuk petugas (?kembali= halaman tujuan, divalidasi hanya /dashboard/...)
app/dashboard/       halaman petugas: layout memanggil requirePetugas() (login + akun aktif)
app/error.tsx, not-found.tsx, global-error.tsx   halaman gagal / 404

components/
  ui/       blok dasar tanpa pengetahuan bisnis: tombol, alert, badge, paginasi, skeleton,
            KepalaHalaman, KartuStatistik, TabelData (tabel desktop / kartu HP), DialogKonfirmasi, PesanInfo,
            GrafikBatang (HTML/CSS tanpa library; warna seri --color-seri-* sudah diuji buta warna),
            TautanAksi & TautanKembali (area sentuh min. 40px)
  form/     FormHasil (menjalankan Server Action, membagikan Hasil), Field/Input, PesanForm, TombolKirim,
            InputPassword, InputFoto (foto dikecilkan di browser: lib/browser/kecilkan-foto.ts), Centang,
            AmbilFotoKamera (getUserMedia + cadangan <input capture>; kamera dimatikan setelah jepret)
  filter/   filter lewat URL: KolomCari, ChipFilter, SelectFilter
  turnstile/ widget captcha (membaca nonce CSP)
  barang/   tampilan barang yang dipakai publik & petugas: FotoBarang, IkonKategori
  publik/   komponen khusus halaman pengunjung
  auth/     form login
  dashboard/ kerangka petugas: menu (menu.ts), sidebar, laci menu HP, tombol keluar
  petugas/  komponen halaman petugas per domain: barang/, klaim/, dashboard/, ...
```

Warna memakai token di `app/globals.css` (palet logo Balai Yanpus), bukan kode warna langsung.

## Di mana menaruh kode baru

| Kebutuhan | Tempat |
|---|---|
| Aturan bisnis sebuah aksi (cek akses → validasi → simpan → refresh) | `lib/services/<domain>.ts` |
| Membaca data untuk halaman / API | `lib/queries/<domain>.ts` |
| Query tulis ke database | `lib/mutations/<domain>.ts` (dipanggil services saja) |
| Form UI memanggil aksi | `lib/actions/<domain>.ts` — satu baris ke services |
| Endpoint REST | `app/api/**/route.ts` — satu baris ke services/queries |
| Skema validasi input | `lib/validation/<domain>.ts` |
| Label & daftar pilihan (kategori, status) | `lib/domain.ts` |
| Path halaman | `lib/routes.ts` (jangan menulis string path di komponen) |
| Kontak & identitas instansi | `lib/aplikasi.ts` |
| Label & susunan laporan (halaman, cetak, CSV) | `lib/laporan.ts` |
| Komponen dipakai lebih dari satu area | `components/ui` / `components/form` / `components/filter` |
| Komponen khusus satu area | `components/<area>/` |

Batas lapisan ini **dicek otomatis** oleh ESLint (`eslint.config.ts`): misalnya komponen yang
mengimpor `lib/mutations` atau `lib/services` langsung akan gagal `npm run lint`.

Aturan kecil:
- Satu file = satu tugas (satu komponen utama / satu use case per fungsi).
- Semua operasi mengembalikan `Hasil` (`lib/result.ts`); UI membacanya lewat `FormHasil`.
- Sebelum commit: `npm run cek` (typecheck + lint + format). Rapikan format dengan `npm run format`.

## Menjalankan lokal

Butuh Node.js 22.18+ (disarankan 24 LTS) dan Docker Desktop.

> **Simpan proyek di drive NTFS** (mis. `C:\proyek\`). Di drive FAT32/exFAT, `npm run build` gagal
> (tidak mendukung symlink yang dipakai Next.js untuk `sharp`) dan git menolak repo (*dubious ownership*).
> Cek format drive: `Get-Volume -DriveLetter D`.

```bash
npm install
npm run db:start            # Supabase lokal (migrasi + seed otomatis)
cp .env.example .env.local  # isi kunci dari `npx supabase status`; kunci Turnstile uji sudah terisi
npm run dev
```

Login petugas lokal: `petugas@dpad.test` / `petugas123` (captcha lokal memakai kunci uji Cloudflare yang selalu lolos).
Supabase Studio lokal: http://127.0.0.1:55323 (port lokal 55xxx karena rentang 543xx sering dicadangkan Windows/Hyper-V)

| Perintah | Fungsi |
|---|---|
| `npm run db:reset` | Bangun ulang database lokal dari migrasi + seed |
| `npm run db:test` | Tes database (pgTAP) |
| `npm run db:types` | Generate ulang `lib/supabase/database.types.ts` setelah mengubah skema |
| `npm run typecheck` / `npm run lint` | Cek TypeScript / ESLint (termasuk batas lapisan) |
| `npm run format` | Rapikan format kode (Prettier + urutan class Tailwind) |
| `npm run cek` | Typecheck + lint + cek format sekaligus — jalankan sebelum commit |
| `npm run test:api` | Uji end-to-end REST API (lihat docs/API.md) |

## Deploy (gratis): Supabase Free + Vercel Hobby

**Panduan lengkap langkah demi langkah: [docs/DEPLOY.md](docs/DEPLOY.md)** — membuat project Supabase,
mengirim migrasi, widget Cloudflare Turnstile, import ke Vercel beserta 7 environment variable,
akun petugas, pemeriksaan setelah deploy, pembaruan, cadangan data, dan pemecahan masalah.

Ringkasnya: `npx supabase db push` (tanpa seed) → atur Authentication di dashboard Supabase
(pendaftaran ditutup, captcha Turnstile, JWT expiry 600 detik, Site URL) → import repo ke Vercel
dengan environment variable dari `.env.example` + `APP_URL` → region fungsi Singapore.

**Syarat hosting.** Aplikasi ini dirancang untuk **Vercel**: IP pengunjung untuk rate limit dibaca dari
`x-forwarded-for` yang ditulis ulang oleh Vercel (`lib/security/ip-klien.ts`). Bila dipindah ke hosting lain,
pastikan ada proxy tepercaya yang menimpa header itu. Bila tidak, rate limit bisa diakali dengan header palsu.
