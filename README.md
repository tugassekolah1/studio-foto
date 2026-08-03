# 📸 Booking Studio Foto

Web sederhana untuk booking sesi foto studio: pilih tanggal di kalender, pilih jam yang tersedia,
isi data diri, selesai. Ada juga dashboard admin untuk mengelola booking dan menutup tanggal tertentu.

Tanggal/jam yang sudah lewat otomatis ter-disable, begitu juga slot yang sudah dibooking orang lain.

## Fitur

- Kalender bulanan (tanpa library eksternal)
- Grid jam operasional 09:00–17:00 (bisa diubah di `lib/schedule.js`)
- Tanggal & jam yang sudah lewat otomatis disabled
- Slot yang sudah dibooking otomatis disabled untuk user lain
- Dashboard admin (login sederhana) untuk:
  - Melihat & filter semua booking per tanggal
  - Konfirmasi / batalkan / hapus booking
  - Menutup ("block") tanggal tertentu (studio libur)

## Stack

- Next.js 15 (App Router) — frontend + API dalam satu project
- Prisma ORM + PostgreSQL (disarankan pakai [Neon](https://neon.tech), gratis tanpa kartu kredit)
- Tailwind CSS

---

## 1. Setup Database (Neon — gratis, tanpa kartu kredit)

1. Buka [neon.tech](https://neon.tech) → daftar/login (bisa pakai akun Google).
2. Buat project baru, kasih nama bebas misal `studio-booking`.
3. Setelah project dibuat, cari **Connection string** (biasanya langsung tampil di dashboard).
   Formatnya seperti ini:
   ```
   postgresql://user:password@ep-xxxx-xxxx.region.aws.neon.tech/neondb?sslmode=require
   ```
4. Copy connection string tersebut, nanti dipakai di langkah berikutnya.

## 2. Setup di Komputer Lokal (opsional, kalau mau coba dulu sebelum deploy)

```bash
npm install
cp .env.example .env
```

Buka file `.env`, isi:
```
DATABASE_URL="postgresql://...connection-string-dari-neon..."
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="password-kamu-sendiri"
SESSION_SECRET="string-acak-panjang-bebas"
```

Lalu push schema ke database Neon:
```bash
npm run db:push
```

Jalankan lokal:
```bash
npm run dev
```

Buka `http://localhost:3000` untuk halaman booking, dan `http://localhost:3000/admin/login` untuk admin.

## 3. Deploy ke Vercel

1. Push folder ini ke repo GitHub kamu (atau upload langsung via drag-drop di Vercel — Vercel mendukung upload folder/zip juga).
2. Buka [vercel.com](https://vercel.com) → **Add New Project** → import repo kamu (atau upload).
3. Saat setup, isi **Environment Variables**:
   | Key | Value |
   |---|---|
   | `DATABASE_URL` | connection string dari Neon |
   | `ADMIN_USERNAME` | username admin pilihan kamu |
   | `ADMIN_PASSWORD` | password admin pilihan kamu |
   | `SESSION_SECRET` | string acak bebas (semakin panjang semakin aman) |
4. Klik **Deploy**. Vercel akan otomatis menjalankan `prisma generate && next build` (sudah diatur di `vercel.json`).
5. **Penting:** setelah deploy pertama kali, database masih kosong (belum ada tabel). Jalankan ini SEKALI dari komputer lokal kamu (dengan `.env` yang sama isinya dengan Vercel):
   ```bash
   npm run db:push
   ```
   Ini akan membuat tabel `Booking` dan `BlockedDate` di database Neon kamu. Setelah itu web-nya siap dipakai.

## 4. Struktur Project

```
app/
  page.js                     → halaman booking utama
  admin/login/page.js         → halaman login admin
  admin/page.js                → dashboard admin (redirect ke login kalau belum auth)
  api/slots/route.js          → GET slot jam tersedia untuk 1 tanggal
  api/bookings/route.js       → POST booking baru
  api/admin/login/route.js    → POST login admin
  api/admin/logout/route.js   → POST logout admin
  api/admin/bookings/route.js → GET/PATCH/DELETE booking (admin only)
  api/admin/blocked-dates/route.js → GET/POST/DELETE tanggal tutup (admin only)
components/
  Calendar.js       → komponen kalender
  TimeSlots.js      → komponen grid jam
  BookingPage.js    → halaman booking (client component)
  AdminDashboard.js → dashboard admin (client component)
lib/
  prisma.js    → koneksi database
  schedule.js  → konfigurasi jam operasional & helper tanggal
  auth.js      → helper login admin sederhana
prisma/
  schema.prisma → struktur tabel database
```

## 5. Kustomisasi

- **Ubah jam operasional:** edit `OPEN_HOUR` dan `CLOSE_HOUR` di `lib/schedule.js`.
- **Ubah warna tema:** edit `tailwind.config.js` bagian `colors.brand`, atau ganti class `pink-*` di komponen.
- **Tambah field form** (misal pilih paket foto dropdown): edit `components/BookingPage.js` (form) dan
  `app/api/bookings/route.js` (validasi + simpan), lalu tambahkan kolom baru di `prisma/schema.prisma`
  dan jalankan `npm run db:push` lagi.

## Catatan Keamanan

- Login admin memakai username/password dari environment variable (bukan hardcode di kode), jadi aman
  untuk demo dan skala kecil. Untuk penggunaan lebih serius/produksi dengan banyak admin, pertimbangkan
  upgrade ke sistem auth yang lebih lengkap seperti NextAuth.
- Ganti `ADMIN_PASSWORD` dan `SESSION_SECRET` dengan nilai yang benar-benar unik sebelum deploy publik.
