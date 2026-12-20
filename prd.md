# Product Requirements Document (PRD) — Personal Photography Portfolio

---
## ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)

### 1. Nama Projek & Problem Statement
- **Nama Projek (Sementara / Default Brand):** **ATELIER LENS** *(oleh **Raka Pratama** — nama fotografer, nama brand, dan seluruh identitas dapat diubah kapan saja melalui Admin Dashboard).*
- **Problem Statement:** Fotografer membutuhkan sebuah rumah digital profesional yang bukan sekadar galeri statis atau marketplace jual-beli foto, melainkan sebuah *editorial storytelling portfolio* yang interaktif, memikat secara visual, terasa hidup (termasuk pengalaman interaktif roll film 35mm dan Lightbox), serta mudah dikelola sendiri tanpa menyentuh kode melalui Admin Dashboard yang aman dan terhubung ke cloud (Supabase).

---

### 2. Peran Pengguna
1. **Pengunjung Publik (Visitor):**
   - Mengakses seluruh halaman publik tanpa login.
   - Melihat karya pilihan (*Selected Works*), menjelajahi *Photo Archive* dengan pencarian/filter kategori/pagination & Lightbox, menggeser strip film analog 35mm interaktif, membaca profil fotografer, melihat halaman detail proyek, mengganti bahasa tampilan (**ID / EN**), dan menghubungi fotografer via WhatsApp, Instagram, atau Email.
   - **Hak Akses Data:** Hanya dapat membaca (`SELECT`) konten berstatus `published` (serta `profiles` dan `site_settings` publik).
2. **Admin / Pemilik Website (Owner):**
   - Masuk melalui halaman `/admin/login` menggunakan **Supabase Authentication** (email & password).
   - Mengakses seluruh fitur CRUD di `/admin/*`: ringkasan dashboard, upload & kelola foto (single/multi-upload ke Supabase Storage), kelola kategori, proyek, koleksi roll film 35mm & frame-nya, kurasi urutan *Selected Works* (10 karya unggulan), profil fotografer, serta pengaturan website & visibilitas section.
   - **Hak Akses Data:** Penuh (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) pada seluruh tabel dan Storage bucket, dilindungi oleh Supabase Auth session + Row Level Security (RLS).

---

### 3. Arsitektur & Lingkungan Kerja
- **Pendekatan Arsitektur:** **Modular Full-Stack Web App** berbasis **Next.js App Router** (TypeScript).
- **Frontend & UI:**
  - **Next.js 15+ (App Router)** + **TypeScript** + **Tailwind CSS**.
  - **Motion** (`motion/react`) untuk seluruh animasi masuk, scroll reveal, transisi Lightbox, animasi drawer mobile, dan interaksi strip film 35mm — wajib mendukung `prefers-reduced-motion`.
  - **Ikonografi:** SVG vektor minimalis seragam (`lucide-react` / custom inline SVG) — bebas emoji berlebihan (*Anti-AI Aesthetic*).
  - **Bilingual (ID / EN):** Kamus terjemahan UI terpusat (`src/lib/i18n.ts`) dengan toggle **ID | EN** di navbar (tersimpan di `localStorage` / state klien) untuk menerjemahkan seluruh menu, heading sistem, tombol, placeholder, dan pesan sistem secara instan.
- **Backend, Database & Storage:**
  - **Supabase PostgreSQL** untuk seluruh data relasional (8 tabel utama).
  - **Supabase Authentication** untuk proteksi rute `/admin` dan operasi mutasi data.
  - **Supabase Storage** untuk penyimpanan gambar (bucket publik terpisah dengan validasi MIME & ukuran file sebelum upload; nol penyimpanan file lokal di server).
  - **Server-side & Client-side Data Access:** Menggunakan `@supabase/ssr` untuk cookie-based auth session di Next.js App Router (Middleware protection untuk `/admin`), tanpa pernah mengekspos `SUPABASE_SERVICE_ROLE_KEY` ke sisi client.
  - **Safe Unconfigured Mode:** Jika `.env.local` belum diisi saat pertama kali dijalankan lokal, aplikasi tetap menampilkan UI rapi dengan data awal (*fallback preview*) dan banner petunjuk konfigurasi Supabase tanpa *crash*, lalu otomatis aktif 100% dinamis begitu kredensial Supabase dipasang.
- **Version Control & Deployment:**
  - **GitHub** (repository kode sumber + dokumentasi SQL migration).
  - **Vercel** (production hosting untuk Next.js App Router, kompatibel penuh tanpa ketergantungan filesystem lokal).

---

### 4. Alur Kerja Aplikasi (User Flow)

#### A. Alur Pengunjung Publik
1. **Buka Homepage (`/`):**
   - Disambut animasi masuk halus (*fade & reveal*), navbar transparan/melayang dengan indikator section aktif + tombol **ID / EN** + mobile drawer menu.
   - **Hero Section (Warm Espresso & Amber Editorial):** Menampilkan brand & nama fotografer, headline besar dengan gerak masuk halus, tagline, foto unggulan penuh, tombol CTA bentuk pil ("Jelajahi Karya" / "Explore Works"), kartu info ringkas bergaya *glassmorphism*, dan *scroll indicator*.
2. **Selected Works (`#selected-works`):**
   - Menampilkan hingga **10 karya fotografi unggulan** sesuai urutan yang diatur Admin (termasuk showcase kurasi visual yang elegan dengan hover zoom halus).
   - Setiap kartu menampilkan foto, judul, kategori, dan tahun. Klik kartu langsung membuka halaman **Project Detail (`/projects/[slug]`)**.
3. **Interactive 35mm Film Collection (`#film-collection` — Mode Darkroom):**
   - Pengunjung memilih roll film (jika ada lebih dari 1 roll), melihat info **Nama Roll**, **Jenis Film** (mis. Kodak Portra 400 / Ilford HP5), dan **Nomor Frame**.
   - Strip film 35mm bergaya analog realistis (lengkap dengan lubang perforasi film & kode frame) dapat digeser via **mouse drag**, **touchscreen swipe**, **scroll snap**, serta **tombol panah kiri/kanan & keyboard ArrowLeft/ArrowRight**.
   - Klik salah satu frame untuk menampilkannya dalam viewer ukuran lebih besar dengan transisi halus.
4. **Photo Archive (`#archive` — Mode Darkroom):**
   - Mengambil data foto `published` langsung dari backend/Supabase dengan dukungan **filter kategori**, **pencarian judul** (debounced query ke backend), dan **Load More / Pagination** (Limit & Offset).
   - Klik foto membuka **Lightbox** beranimasi halus dengan informasi foto (judul, deskripsi, kategori, tanggal, lokasi), tombol prev/next, serta dukungan keyboard (`Escape`, `ArrowLeft`, `ArrowRight`).
5. **About Photographer (`#about` — Warm Cream Editorial + Radial Arc Showcase):**
   - Terinspirasi langsung dari referensi visual: bagian atas menampilkan **busur dial melingkar (*radial tick-mark arc*)** dengan kartu foto perjalanan yang tersusun melengkung di atasnya, diikuti badge "ABOUT", headline editorial, biografi & filosofi fotografi, foto profil fotografer, dan statistik ringkas.
6. **Contact (`#contact`):**
   - Menampilkan tombol aksi nyata menuju **WhatsApp** (`https://wa.me/...`), **Instagram** (`https://instagram.com/...`), dan **Email** (`mailto:...`) sesuai data di dashboard.
7. **Project Detail (`/projects/[slug]`):**
   - Halaman khusus proyek dengan breadcrumb kembali ke beranda, judul, deskripsi lengkap, kategori, tahun, lokasi, cover besar, galeri foto proyek (bisa dibuka ke Lightbox), serta navigasi **Previous Project** dan **Next Project**.

#### B. Alur Admin Dashboard (`/admin`)
1. **Login (`/admin/login`):**
   - Form email & password terhubung ke Supabase Auth.
   - Middleware Next.js otomatis mencegat akses ke `/admin/*` (kecuali `/admin/login`) jika belum ada sesi admin yang valid.
2. **Overview (`/admin`):**
   - Menampilkan ringkasan dalam grid responsif 2–3 kolom: Total Foto, Total Kategori, Total Proyek, Total Roll Film, Total Karya Unggulan, Jumlah Foto Draft vs Published, dan daftar **Aktivitas Upload Terbaru**.
3. **Kelola Foto (`/admin/photos`):**
   - Upload 1 atau banyak foto sekaligus (*multi-file dropzone*) dengan preview lokal sebelum upload, validasi ekstensi (`JPG, PNG, WEBP`) & ukuran maksimal (mis. 10 MB/file), lalu upload ke Supabase Storage (`portfolio-media/photos/...`).
   - Edit metadata (judul, deskripsi, kategori, tanggal pengambilan, lokasi, status `draft`/`published`, toggle unggulan, urutan tampil), serta hapus foto (menghapus baris DB & file di Storage).
4. **Kelola Kategori (`/admin/categories`):**
   - Tambah, edit, hapus kategori, atur nama, slug otomatis/manual, dan urutan tampil (`sort_order`).
5. **Kelola Proyek (`/admin/projects`):**
   - Buat, edit, hapus proyek; atur judul, slug, kategori, tahun, lokasi, deskripsi, cover image (upload/pilih dari Storage), galeri foto proyek (multi-pilih atau upload), status `draft`/`published`, dan urutan tampil.
6. **Kelola Koleksi Film 35mm (`/admin/films`):**
   - Buat, edit, hapus roll film (nama roll, jenis film, deskripsi, status `draft`/`published`, urutan).
   - Tambahkan foto ke dalam roll (pilih foto existing atau upload baru), atur nomor frame (`01`, `02`, `03`...) & urutan frame, ganti atau hapus frame.
7. **Kelola Karya Unggulan (`/admin/featured`):**
   - Pilih hingga 10 karya (dari foto atau proyek) untuk ditampilkan di *Selected Works*, atur urutan tampil (atas/bawah atau nomor urut), hapus dari daftar unggulan, dan lihat **live preview** urutan hasil di halaman yang sama.
8. **Kelola Profil (`/admin/profile`):**
   - Ubah nama fotografer, nama brand, tagline, foto profil (upload ke Storage), biografi, filosofi fotografi, serta kontak (WhatsApp, Instagram, Email).
9. **Pengaturan Website (`/admin/settings`):**
   - Ubah hero image (upload ke Storage), judul website (SEO Title), deskripsi SEO, teks copyright, serta sakelar **visibilitas section** (tampilkan/sembunyikan `Selected Works`, `Photo Archive`, `35mm Film Collection`, `About`, `Contact`).

---

### 5. Desain Basis Data (Supabase PostgreSQL)

Seluruh skema disiapkan dalam file migrasi SQL idempoten (`supabase/migrations/001_init_schema.sql`) beserta script data awal (`supabase/seed.sql`).

1. **`profiles`** (1 baris utama identitas fotografer)
   - `id` (`uuid`, PK, default `gen_random_uuid()`)
   - `photographer_name` (`text`, NOT NULL)
   - `brand_name` (`text`, NOT NULL)
   - `tagline` (`text`, NOT NULL, default `''`)
   - `bio` (`text`, NOT NULL, default `''`)
   - `philosophy` (`text`, NOT NULL, default `''`)
   - `avatar_url` (`text`)
   - `whatsapp` (`text`)
   - `instagram` (`text`)
   - `email` (`text`)
   - `years_experience` (`text`, default `'6+'`)
   - `updated_at` (`timestamptz`, default `now()`)

2. **`categories`**
   - `id` (`uuid`, PK, default `gen_random_uuid()`)
   - `name` (`text`, NOT NULL)
   - `slug` (`text`, NOT NULL, UNIQUE)
   - `sort_order` (`integer`, NOT NULL, default `0`)
   - `created_at` (`timestamptz`, default `now()`)

3. **`photos`**
   - `id` (`uuid`, PK, default `gen_random_uuid()`)
   - `title` (`text`, NOT NULL)
   - `description` (`text`, default `''`)
   - `image_url` (`text`, NOT NULL)
   - `storage_path` (`text`)
   - `category_id` (`uuid`, FK → `categories.id` ON DELETE SET NULL)
   - `taken_at` (`date`)
   - `location` (`text`)
   - `status` (`text`, NOT NULL, CHECK `status IN ('draft', 'published')`, default `'draft'`)
   - `is_featured` (`boolean`, NOT NULL, default `false`)
   - `sort_order` (`integer`, NOT NULL, default `0`)
   - `created_at` (`timestamptz`, default `now()`)
   - `updated_at` (`timestamptz`, default `now()`)
   - *Indeks:* `idx_photos_status_sort` (`status`, `sort_order`), `idx_photos_category` (`category_id`), `idx_photos_title` (`title`).

4. **`projects`**
   - `id` (`uuid`, PK, default `gen_random_uuid()`)
   - `title` (`text`, NOT NULL)
   - `slug` (`text`, NOT NULL, UNIQUE)
   - `description` (`text`, NOT NULL, default `''`)
   - `category_id` (`uuid`, FK → `categories.id` ON DELETE SET NULL)
   - `year` (`integer`, NOT NULL, default `2026`)
   - `location` (`text`)
   - `cover_url` (`text`, NOT NULL)
   - `gallery_urls` (`jsonb`, NOT NULL, default `'[]'::jsonb`) *(array objek `{ url, caption, storage_path }`)*
   - `status` (`text`, NOT NULL, CHECK `status IN ('draft', 'published')`, default `'draft'`)
   - `sort_order` (`integer`, NOT NULL, default `0`)
   - `created_at` (`timestamptz`, default `now()`)
   - `updated_at` (`timestamptz`, default `now()`)
   - *Indeks:* `idx_projects_status_sort` (`status`, `sort_order`), `idx_projects_slug` (`slug`).

5. **`film_rolls`**
   - `id` (`uuid`, PK, default `gen_random_uuid()`)
   - `roll_name` (`text`, NOT NULL)
   - `film_stock` (`text`, NOT NULL) *(contoh: `Kodak Portra 400`, `Cinestill 800T`)*
   - `description` (`text`, default `''`)
   - `status` (`text`, NOT NULL, CHECK `status IN ('draft', 'published')`, default `'draft'`)
   - `sort_order` (`integer`, NOT NULL, default `0`)
   - `created_at` (`timestamptz`, default `now()`)

6. **`film_frames`**
   - `id` (`uuid`, PK, default `gen_random_uuid()`)
   - `roll_id` (`uuid`, NOT NULL, FK → `film_rolls.id` ON DELETE CASCADE)
   - `photo_id` (`uuid`, FK → `photos.id` ON DELETE SET NULL)
   - `frame_number` (`integer`, NOT NULL)
   - `image_url` (`text`, NOT NULL)
   - `storage_path` (`text`)
   - `caption` (`text`, default `''`)
   - `sort_order` (`integer`, NOT NULL, default `0`)
   - `created_at` (`timestamptz`, default `now()`)
   - *Constraint:* `UNIQUE (roll_id, frame_number)` & indeks `idx_film_frames_roll_sort` (`roll_id`, `sort_order`).

7. **`featured_works`** (Kurasi 10 karya unggulan di Homepage / Selected Works)
   - `id` (`uuid`, PK, default `gen_random_uuid()`)
   - `project_id` (`uuid`, FK → `projects.id` ON DELETE CASCADE)
   - `photo_id` (`uuid`, FK → `photos.id` ON DELETE CASCADE)
   - `custom_title` (`text`)
   - `sort_order` (`integer`, NOT NULL, default `0`)
   - `created_at` (`timestamptz`, default `now()`)
   - *Constraint:* `CHECK (project_id IS NOT NULL OR photo_id IS NOT NULL)`.

8. **`site_settings`** (1 baris konfigurasi situs)
   - `id` (`uuid`, PK, default `gen_random_uuid()`)
   - `site_title` (`text`, NOT NULL)
   - `seo_description` (`text`, NOT NULL, default `''`)
   - `hero_image_url` (`text`)
   - `hero_headline` (`text`, NOT NULL, default `'Capturing quiet stories in natural light.'`)
   - `copyright_text` (`text`, NOT NULL, default `'© 2026 Atelier Lens. All rights reserved.'`)
   - `section_visibility` (`jsonb`, NOT NULL, default `'{"selected_works":true,"photo_archive":true,"film_collection":true,"about":true,"contact":true}'::jsonb`)
   - `updated_at` (`timestamptz`, default `now()`)

9. **Supabase Storage Bucket & Kebijakan RLS:**
   - Bucket publik: `portfolio-media` (subfolder: `photos/`, `projects/`, `films/`, `profile/`, `settings/`).
   - **RLS Tabel:**
     - `categories`, `profiles`, `site_settings`, `featured_works`: `SELECT` publik (`true`); `INSERT/UPDATE/DELETE` hanya `auth.role() = 'authenticated'`.
     - `photos`, `projects`, `film_rolls`: `SELECT` publik hanya jika `status = 'published'`; `authenticated` admin dapat `SELECT/INSERT/UPDATE/DELETE` semua baris (termasuk `draft`).
     - `film_frames`: `SELECT` publik hanya jika `film_rolls` induknya berstatus `published`; `authenticated` admin akses penuh.
   - **RLS Storage (`storage.objects`):** Publik boleh `SELECT` di bucket `portfolio-media`; hanya user `authenticated` yang boleh `INSERT`, `UPDATE`, `DELETE`.

---

### 6. Aturan Validasi & Logika Khusus
1. **Validasi Upload File (Client & Server Action / Route Handler):**
   - Tipe file diizinkan: `image/jpeg`, `image/png`, `image/webp` (validasi MIME dan ekstensi).
   - Ukuran maksimal: `10 MB` per file. Upload yang gagal tidak mematikan tombol form (*anti-button deadlock*) dan memunculkan toast error spesifik.
2. **Search, Filter & Pagination di Backend:**
   - Halaman *Photo Archive* memanggil API/query Supabase menggunakan parameter `category`, `q` (pencarian judul `ilike`), `limit` (mis. `12`), dan `offset` — bukan mengambil semua foto sekaligus di client.
3. **Slug Otomatis & Unik:**
   - Pembuatan kategori dan proyek otomatis menghasilkan `slug` bersih (lowercase, strip spasi) dan memvalidasi keunikan sebelum simpan.
4. **Batas Karya Unggulan:**
   - *Selected Works* dibatasi maksimal 10 karya pada homepage dengan mekanisme penomoran urutan yang rapi.
5. **Aksesibilitas & Performa Animasi:**
   - Menggunakan `<MotionConfig reducedMotion="user">` dari `motion/react` sehingga pengguna dengan pengaturan OS `prefers-reduced-motion` tetap mendapat transisi aman tanpa gerakan berlebihan.
6. **Keamanan Kredensial:**
   - Hanya `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` yang boleh ada di kode client. Kunci rahasia tidak pernah ditanam di source code.

---

### 7. Rencana Antarmuka (Desain Hybrid: Referensi Havenly + Darkroom)

1. **Estetika & Palet Warna (Anti-AI Human-Crafted):**
   - **Zona Editorial Hangat (Hero, About, Contact, Project Header):**
     - Latar Hero: Cokelat Espresso ke Amber Hangat (`#4A2511` → `#8B5023`) dengan foto unggulan penuh, teks gading crisp (`#FAF6F0`), pill badge transparan, tombol pil membulat dengan ikon panah lingkaran di dalam badge gelap/putih, serta 2–3 kartu info *glassmorphism* di bagian bawah hero.
     - Bagian About: Latar krem gading bersih (`#FAF7F2` / `#F5EFE6`), **busur pengukur melingkar (*radial tick-mark arc*)** dengan 5 kartu foto miring yang tersusun mengikuti lengkungan busur (terinspirasi langsung dari referensi visual), diikuti foto profil, biografi, filosofi, dan statistik pengalaman.
   - **Zona Darkroom (Selected Works, 35mm Film Collection, Photo Archive, Lightbox):**
     - Latar arang gelap matte (`#11100F` / `#181614`) dengan teks hangat `#F3EDE4` dan aksen amber tembaga (`#C87D4B`) agar warna dan kontras setiap foto tampil maksimal tanpa distraksi.
2. **Halaman & Route:**
   - `/` — Public Homepage (Hero, Selected Works, 35mm Film Collection, Photo Archive, About Photographer, Contact, Footer).
   - `/projects/[slug]` — Halaman Detail Proyek lengkap + galeri + navigasi Prev/Next Project.
   - `/admin/login` — Halaman Login Admin.
   - `/admin` — Overview Dashboard (kartu metrik grid 2–3 kolom + aktivitas upload terbaru).
   - `/admin/photos` — Kelola Foto & Multi-Upload.
   - `/admin/categories` — Kelola Kategori.
   - `/admin/projects` — Kelola Proyek & Galeri Proyek.
   - `/admin/films` — Kelola Koleksi Roll Film 35mm & Frame.
   - `/admin/featured` — Kurasi & Urutan 10 Selected Works + Preview.
   - `/admin/profile` — Pengaturan Profil Fotografer & Kontak.
   - `/admin/settings` — Pengaturan Situs, SEO, Hero Image & Visibilitas Section.
3. **Navigasi Mobile-Friendly & State UI:**
   - Desktop: Navbar bersih dengan link section, logo brand di tengah/kiri, dan tombol switch **ID | EN**.
   - Mobile: Navbar ringkas dengan tombol menu drawer beranimasi halus.
   - Tersedia **Skeleton loader**, **Toast notification** (sukses/error), **Custom Confirmation Modal** (tanpa `alert()`/`confirm()` bawaan browser), dan **Empty State** informatif.

---

### 8. Kriteria Pengujian (Checklist Verifikasi)
- [ ] Homepage menampilkan Hero, Selected Works (hingga 10), Photo Archive, 35mm Film Collection, About (dengan busur foto melengkung), dan Contact sesuai visibilitas di `site_settings`.
- [ ] Toggle bahasa **ID / EN** langsung menerjemahkan antarmuka publik tanpa reload error.
- [ ] Photo Archive mendukung filter kategori, pencarian judul, tombol Load More dari backend, dan membuka Lightbox (navigasi prev/next, tombol Escape, info foto).
- [ ] Strip Film 35mm dapat di-drag mouse, di-swipe layar sentuh, digeser tombol panah & keyboard, serta memperbesar frame yang dipilih dengan animasi halus.
- [ ] Halaman `/projects/[slug]` menampilkan detail proyek, galeri, dan tombol prev/next project.
- [ ] Akses ke `/admin` tanpa login otomatis diarahkan ke `/admin/login`.
- [ ] Admin dapat login/logout via Supabase Auth, dan seluruh operasi CRUD (Foto multi-upload ke Supabase Storage, Kategori, Proyek, Roll Film + Frame, Featured Works, Profil, Settings) tersimpan di database dan langsung tampil di halaman publik.
- [ ] Tampilan responsif rapi di Desktop, Tablet, dan Smartphone (tanpa horizontal overflow).
- [ ] `npm run build` (Next.js production build) lolos tanpa error TypeScript/lint/bundling.

---
## ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)

- **Status Arsitektur & Lingkungan Aktif:**
  - Fase: **Implementasi Selesai & Migrasi ke Neon PostgreSQL + Cloudinary Lolos Production Build.**
  - Stack: Next.js 15 App Router + TypeScript + Tailwind CSS v4 + Motion (`motion/react`) + **Neon PostgreSQL** (`@neondatabase/serverless`) + **Cloudinary** (`cloudinary`) + HMAC Cookie Session Auth (`src/lib/auth.ts`) + Vercel-ready.
  - Bahasa UI: Bilingual (**ID / EN**) via `src/lib/i18n.ts` & `LanguageProvider`.
  - Gaya Desain: Hybrid Warm Editorial (espresso/amber/krem + *radial tick-mark arc* di About + tombol pil + *glassmorphism*) + *Darkroom Mode* pada Selected Works, 35mm Film Collection, Photo Archive & Lightbox.
- **Skema Kolom Database Terkini yang Sedang Berjalan:**
  - 8 Tabel PostgreSQL di `db/schema.sql`: `profiles`, `categories`, `photos`, `projects`, `film_rolls`, `film_frames`, `featured_works`, `site_settings` + `db/seed.sql`.
- **Logika Bisnis & Formula Hitung yang Berlaku Saat Ini:**
  - Pengunjung hanya melihat entitas berstatus `published` melalui `src/lib/data.ts` & `/api/photos`; Admin terproteksi oleh cookie session HMAC di `src/middleware.ts` dan seluruh route `/api/admin/*`.
  - Upload media divalidasi (`image/jpeg`, `image/png`, `image/webp`, max 10 MB) dan diupload dari server ke Cloudinary via `/api/admin/upload`, diikuti `revalidatePath` otomatis di setiap mutasi.
- **Log Pembaruan Resmi:**
  - *v1.0 (Initial Build Complete):* Seluruh Public Website, Project Detail, Admin Dashboard (8 modul CRUD + Login) selesai dibangun.
  - *v1.1 (Hero Photo Framing):* Foto Hero pada `src/components/public/HeroSection.tsx` diperbarui menjadi full-bleed tanpa garis batas vertikal dan tampil cerah di depan.
  - *v1.2 (Migrasi Neon PostgreSQL + Cloudinary + Cookie Auth):* Mengganti Supabase dengan Neon PostgreSQL (`db/schema.sql`, `src/lib/db.ts`), Cloudinary (`src/lib/cloudinary.ts`, `/api/admin/upload`), dan proteksi Admin via HMAC cookie session (`src/lib/auth.ts`, `/api/admin/*`).
