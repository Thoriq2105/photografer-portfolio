# Panduan Konfigurasi Neon PostgreSQL, Cloudinary & Deployment Vercel

Dokumen ini memandu Anda langkah demi langkah menghubungkan website **Personal Photography Portfolio (Atelier Lens)** ke **Neon PostgreSQL**, **Cloudinary**, dan **Vercel**.

---

## 1. Setup Database di Neon PostgreSQL

1. Buka [console.neon.tech](https://console.neon.tech) dan buat project baru (pilih region terdekat, mis. `Asia Pacific (Singapore)`).
2. Buka **SQL Editor** di dashboard Neon:
   - Salin seluruh isi file `db/schema.sql` → tempel ke SQL Editor → klik **Run**.
   - *(Opsional untuk data awal)* Salin seluruh isi file `db/seed.sql` → tempel ke SQL Editor → klik **Run** agar website langsung terisi 10 proyek, arsip foto, dan 2 roll film 35mm awal.
3. Buka **Connection Details** → salin string `DATABASE_URL` (`postgresql://...sslmode=require`).

---

## 2. Setup Storage Foto di Cloudinary

1. Daftar / masuk ke [cloudinary.com](https://cloudinary.com) (gratis 25 credits/GB + optimasi gambar otomatis).
2. Di **Dashboard → Programmable Media**, catat:
   - `Cloud Name`
   - `API Key`
   - `API Secret`

---

## 3. Konfigurasi Environment Variables (Lokal)

1. Salin `.env.example` menjadi `.env.local` di root folder projek dan isi seluruh nilainya:
   ```env
   DATABASE_URL=postgresql://user:password@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require

   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=123456789012345
   CLOUDINARY_API_SECRET=your-api-secret

   ADMIN_EMAIL=admin@atelierlens.studio
   ADMIN_PASSWORD=PasswordKuatAnda123!
   ADMIN_SESSION_SECRET=string-acak-rahasia-minimal-32-karakter
   ```
   > **Penting:** Seluruh variabel di atas hanya berjalan di sisi server dan tidak pernah terekspos ke browser.
2. Jalankan server lokal:
   ```bash
   npm run dev
   ```
3. Buka `http://localhost:3000` untuk website publik dan `http://localhost:3000/admin/login` untuk login dengan `ADMIN_EMAIL` dan `ADMIN_PASSWORD` Anda.

---

## 4. Deploy ke GitHub & Vercel

1. **Push ke GitHub:**
   ```bash
   git init
   git add .
   git commit -m "feat: personal photography portfolio with neon and cloudinary"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo-name>.git
   git push -u origin main
   ```
   *(File `.env.local` otomatis diabaikan oleh `.gitignore`).*

2. **Deploy di Vercel:**
   - Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repository GitHub Anda.
   - Pada bagian **Environment Variables**, masukkan ke-7 variabel dari `.env.local`:
     - `DATABASE_URL`
     - `CLOUDINARY_CLOUD_NAME`
     - `CLOUDINARY_API_KEY`
     - `CLOUDINARY_API_SECRET`
     - `ADMIN_EMAIL`
     - `ADMIN_PASSWORD`
     - `ADMIN_SESSION_SECRET`
   - Klik **Deploy**.
