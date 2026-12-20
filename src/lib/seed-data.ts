import type {
  Category,
  FeaturedWork,
  FilmRoll,
  Photo,
  PortfolioInitialData,
  Profile,
  Project,
  SiteSettings,
} from "@/types/database";

export const SEED_PROFILE: Profile = {
  id: "11111111-1111-1111-1111-111111111111",
  photographer_name: "Raka Pratama",
  brand_name: "Atelier Lens",
  tagline: "Documenting human warmth, quiet architecture, and unhurried analog frames.",
  bio: "Berbasis di Jakarta dan Yogyakarta, Raka Pratama menghabiskan delapan tahun terakhir memotret dokumenter budaya, potret editorial, serta keseharian kota dalam format digital dan film seluloid 35mm. Karya-karyanya berfokus pada keheningan di tengah hiruk-pikuk dan cahaya alami senja.",
  philosophy:
    "Saya percaya fotografi bukan tentang memaksakan momen, melainkan menunggu hingga subjek lupa bahwa kamera sedang ada di ruangan yang sama. Setiap bingkai harus punya napas dan kejujuran cahaya.",
  avatar_url:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85",
  whatsapp: "6281234567890",
  instagram: "atelierlens.id",
  email: "hello@atelierlens.studio",
  years_experience: "8+",
};

export const SEED_SETTINGS: SiteSettings = {
  id: "22222222-2222-2222-2222-222222222222",
  site_title: "Atelier Lens — Raka Pratama Photography Portfolio",
  seo_description:
    "Portofolio fotografi editorial, dokumenter, arsitektur, dan arsip film analog 35mm oleh Raka Pratama.",
  hero_image_url:
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1600&q=85",
  hero_headline: "Quiet stories framed in golden light.",
  copyright_text: "© 2026 Atelier Lens · Raka Pratama. All rights reserved.",
  section_visibility: {
    selected_works: true,
    photo_archive: true,
    film_collection: true,
    about: true,
    contact: true,
  },
};

export const SEED_CATEGORIES: Category[] = [
  { id: "33333333-3333-3333-3333-333333333301", name: "Editorial Portrait", slug: "editorial-portrait", sort_order: 1 },
  { id: "33333333-3333-3333-3333-333333333302", name: "Documentary", slug: "documentary", sort_order: 2 },
  { id: "33333333-3333-3333-3333-333333333303", name: "Architecture", slug: "architecture", sort_order: 3 },
  { id: "33333333-3333-3333-3333-333333333304", name: "Street & Travel", slug: "street-travel", sort_order: 4 },
  { id: "33333333-3333-3333-3333-333333333305", name: "35mm Analog", slug: "35mm-analog", sort_order: 5 },
];

const catMap = Object.fromEntries(SEED_CATEGORIES.map((c) => [c.id, c]));

export const SEED_PROJECTS: Project[] = [
  {
    id: "44444444-4444-4444-4444-444444444401",
    title: "Amber Solitude",
    slug: "amber-solitude",
    description:
      "Seri potret editorial yang mengeksplorasi ketenangan cahaya sore di pesisir selatan Jawa menggunakan lensa prime 50mm.",
    category_id: "33333333-3333-3333-3333-333333333301",
    category: catMap["33333333-3333-3333-3333-333333333301"],
    year: 2026,
    location: "Yogyakarta, Indonesia",
    cover_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85",
    gallery_urls: [
      { url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1400&q=85", caption: "Golden hour portrait at studio terrace" },
      { url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1400&q=85", caption: "Quiet window reflection" },
      { url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1400&q=85", caption: "Warm amber shadow play" },
    ],
    status: "published",
    sort_order: 1,
  },
  {
    id: "44444444-4444-4444-4444-444444444402",
    title: "Monsoon Craft",
    slug: "monsoon-craft",
    description:
      "Dokumentasi pengrajin keramik tradisional di tengah musim penghujan, menyoroti detail tangan, tanah liat basah, dan asap tungku.",
    category_id: "33333333-3333-3333-3333-333333333302",
    category: catMap["33333333-3333-3333-3333-333333333302"],
    year: 2026,
    location: "Kasongan, Bantul",
    cover_url: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85",
    gallery_urls: [
      { url: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1400&q=85", caption: "Morning kiln preparation" },
      { url: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1400&q=85", caption: "Clay shaping under skylight" },
    ],
    status: "published",
    sort_order: 2,
  },
  {
    id: "44444444-4444-4444-4444-444444444403",
    title: "Concrete & Shadow",
    slug: "concrete-and-shadow",
    description:
      "Studi geometri arsitektur tropis modern dan bagaimana cahaya matahari khatulistiwa memahat sudut beton mentah.",
    category_id: "33333333-3333-3333-3333-333333333303",
    category: catMap["33333333-3333-3333-3333-333333333303"],
    year: 2025,
    location: "Jakarta Selatan",
    cover_url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85",
    gallery_urls: [
      { url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85", caption: "Midday architectural line" },
      { url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85", caption: "Courtyard pavilion" },
    ],
    status: "published",
    sort_order: 3,
  },
  {
    id: "44444444-4444-4444-4444-444444444404",
    title: "Kyoto Dawn Trains",
    slug: "kyoto-dawn-trains",
    description: "Catatan perjalanan subuh menyusuri peron kereta tua di Kyoto sebelum kota terbangun sepenuhnya.",
    category_id: "33333333-3333-3333-3333-333333333304",
    category: catMap["33333333-3333-3333-3333-333333333304"],
    year: 2025,
    location: "Kyoto, Japan",
    cover_url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85",
    gallery_urls: [
      { url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=85", caption: "First light over Higashiyama" },
      { url: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1400&q=85", caption: "Lantern alley after rain" },
    ],
    status: "published",
    sort_order: 4,
  },
  {
    id: "44444444-4444-4444-4444-444444444405",
    title: "Portra Sundays",
    slug: "portra-sundays",
    description: "Esai foto 35mm tentang minggu pagi yang lambat di sudut kota tua dengan gulungan film Kodak Portra 400.",
    category_id: "33333333-3333-3333-3333-333333333305",
    category: catMap["33333333-3333-3333-3333-333333333305"],
    year: 2025,
    location: "Semarang, Indonesia",
    cover_url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=85",
    gallery_urls: [
      { url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1400&q=85", caption: "Misty highland ridge" },
    ],
    status: "published",
    sort_order: 5,
  },
  {
    id: "44444444-4444-4444-4444-444444444406",
    title: "Salt Farmers of Bali",
    slug: "salt-farmers-of-bali",
    description:
      "Kisah ketekunan petani garam tradisional di pesisir timur Bali yang bertahan menjaga warisan teknik penguapan alami.",
    category_id: "33333333-3333-3333-3333-333333333302",
    category: catMap["33333333-3333-3333-3333-333333333302"],
    year: 2025,
    location: "Kusamba, Bali",
    cover_url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85",
    gallery_urls: [
      { url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85", caption: "Black sand shoreline at dawn" },
    ],
    status: "published",
    sort_order: 6,
  },
  {
    id: "44444444-4444-4444-4444-444444444407",
    title: "The Linen Atelier",
    slug: "the-linen-atelier",
    description:
      "Kampanye visual untuk studio tekstil berkelanjutan yang menonjolkan tekstur serat alami dan pencahayaan jendela utara.",
    category_id: "33333333-3333-3333-3333-333333333301",
    category: catMap["33333333-3333-3333-3333-333333333301"],
    year: 2024,
    location: "Bandung, Indonesia",
    cover_url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85",
    gallery_urls: [
      { url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=85", caption: "Studio natural light frame" },
    ],
    status: "published",
    sort_order: 7,
  },
  {
    id: "44444444-4444-4444-4444-444444444408",
    title: "Terracotta Silence",
    slug: "terracotta-silence",
    description:
      "Eksplorasi bangunan bata merah vernakular dan ritme bayangan di halaman dalam saat matahari condong ke barat.",
    category_id: "33333333-3333-3333-3333-333333333303",
    category: catMap["33333333-3333-3333-3333-333333333303"],
    year: 2024,
    location: "Cirebon, Indonesia",
    cover_url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85",
    gallery_urls: [
      { url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=85", caption: "Warm terracotta facade" },
    ],
    status: "published",
    sort_order: 8,
  },
  {
    id: "44444444-4444-4444-4444-444444444409",
    title: "Night Markets of Taipei",
    slug: "night-markets-of-taipei",
    description: "Kehangatan lampu tungsten dan uap masakan jalanan direkam dengan film Cinestill 800T.",
    category_id: "33333333-3333-3333-3333-333333333304",
    category: catMap["33333333-3333-3333-3333-333333333304"],
    year: 2024,
    location: "Taipei, Taiwan",
    cover_url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=85",
    gallery_urls: [
      { url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=85", caption: "Midnight food stall glow" },
    ],
    status: "published",
    sort_order: 9,
  },
  {
    id: "44444444-4444-4444-4444-444444444410",
    title: "Quiet Horizons",
    slug: "quiet-horizons",
    description: "Kumpulan lanskap pesisir tenang untuk pameran tunggal pertama Atelier Lens.",
    category_id: "33333333-3333-3333-3333-333333333305",
    category: catMap["33333333-3333-3333-3333-333333333305"],
    year: 2024,
    location: "Sumba, Indonesia",
    cover_url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85",
    gallery_urls: [
      { url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85", caption: "Endless savanna road" },
    ],
    status: "published",
    sort_order: 10,
  },
];

export const SEED_FEATURED_WORKS: FeaturedWork[] = SEED_PROJECTS.map((project, idx) => ({
  id: `55555555-5555-5555-5555-5555555555${String(idx + 1).padStart(2, "0")}`,
  project_id: project.id,
  photo_id: null,
  custom_title: null,
  sort_order: idx + 1,
  project,
  photo: null,
}));

export const SEED_PHOTOS: Photo[] = [
  { id: "66666666-6666-6666-6666-666666666601", title: "Golden Window Study", description: "Cahaya sore menembus tirai linen tipis di studio.", image_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333301", category: catMap["33333333-3333-3333-3333-333333333301"], taken_at: "2026-02-14", location: "Yogyakarta", status: "published", is_featured: true, sort_order: 1 },
  { id: "66666666-6666-6666-6666-666666666602", title: "Warm Espresso Hour", description: "Potret hangat dengan tone cokelat keemasan alami.", image_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333301", category: catMap["33333333-3333-3333-3333-333333333301"], taken_at: "2026-01-20", location: "Jakarta", status: "published", is_featured: true, sort_order: 2 },
  { id: "66666666-6666-6666-6666-666666666603", title: "Clay & Fire", description: "Tangan pengrajin membentuk tembikar di pagi hari.", image_url: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333302", category: catMap["33333333-3333-3333-3333-333333333302"], taken_at: "2025-11-12", location: "Bantul", status: "published", is_featured: false, sort_order: 3 },
  { id: "66666666-6666-6666-6666-666666666604", title: "Brutalist Lightbeam", description: "Garis bayangan tegas pada dinding beton ekspos.", image_url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333303", category: catMap["33333333-3333-3333-3333-333333333303"], taken_at: "2025-10-08", location: "Jakarta Selatan", status: "published", is_featured: false, sort_order: 4 },
  { id: "66666666-6666-6666-6666-666666666605", title: "Pagoda Mist", description: "Kabut pagi menyelimuti atap kuil kayu.", image_url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333304", category: catMap["33333333-3333-3333-3333-333333333304"], taken_at: "2025-09-19", location: "Kyoto", status: "published", is_featured: true, sort_order: 5 },
  { id: "66666666-6666-6666-6666-666666666606", title: "Highland Breath", description: "Lembah berkabut setelah hujan turun semalaman.", image_url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333305", category: catMap["33333333-3333-3333-3333-333333333305"], taken_at: "2025-08-25", location: "Dieng", status: "published", is_featured: false, sort_order: 6 },
  { id: "66666666-6666-6666-6666-666666666607", title: "Kusamba Tide", description: "Ombak tenang menyentuh pasir vulkanik hitam.", image_url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333302", category: catMap["33333333-3333-3333-3333-333333333302"], taken_at: "2025-07-11", location: "Bali", status: "published", is_featured: false, sort_order: 7 },
  { id: "66666666-6666-6666-6666-666666666608", title: "Linen Silhouette", description: "Siluet lembut di ruang jahit dengan cahaya samping.", image_url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333301", category: catMap["33333333-3333-3333-3333-333333333301"], taken_at: "2025-06-03", location: "Bandung", status: "published", is_featured: false, sort_order: 8 },
  { id: "66666666-6666-6666-6666-666666666609", title: "Terracotta Courtyard", description: "Pantulan matahari di fasad hangat.", image_url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333303", category: catMap["33333333-3333-3333-3333-333333333303"], taken_at: "2025-05-14", location: "Cirebon", status: "published", is_featured: false, sort_order: 9 },
  { id: "66666666-6666-6666-6666-666666666610", title: "Savanna Dusk", description: "Jalan lengang menuju cakrawala senja.", image_url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333304", category: catMap["33333333-3333-3333-3333-333333333304"], taken_at: "2025-04-22", location: "Sumba", status: "published", is_featured: false, sort_order: 10 },
  { id: "66666666-6666-6666-6666-666666666611", title: "Rainy Lantern Alley", description: "Cahaya lentera memantul di jalan batu basah.", image_url: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333305", category: catMap["33333333-3333-3333-3333-333333333305"], taken_at: "2025-03-17", location: "Kyoto", status: "published", is_featured: false, sort_order: 11 },
  { id: "66666666-6666-6666-6666-666666666612", title: "Quiet Gaze", description: "Tatapan tenang di tengah suasana studio senja.", image_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333301", category: catMap["33333333-3333-3333-3333-333333333301"], taken_at: "2025-02-09", location: "Jakarta", status: "published", is_featured: false, sort_order: 12 },
  { id: "66666666-6666-6666-6666-666666666613", title: "Morning Courtyard", description: "Minimalisme kayu dan cahaya pagi.", image_url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85", storage_path: null, category_id: "33333333-3333-3333-3333-333333333303", category: catMap["33333333-3333-3333-3333-333333333303"], taken_at: "2025-01-15", location: "Bali", status: "published", is_featured: false, sort_order: 13 },
];

export const SEED_FILM_ROLLS: FilmRoll[] = [
  {
    id: "77777777-7777-7777-7777-777777777701",
    roll_name: "Roll 042 — Java Golden Coast",
    film_stock: "Kodak Portra 400 · 35mm",
    description: "Perjalanan lima hari menyusuri pesisir selatan Jawa dengan kamera Leica M6 dan lensa 35mm Summicron.",
    status: "published",
    sort_order: 1,
    frames: [
      { id: "88888888-8888-8888-8888-888888888801", roll_id: "77777777-7777-7777-7777-777777777701", photo_id: null, frame_number: 1, image_url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85", storage_path: null, caption: "First kilometer heading south at 06:10 AM.", sort_order: 1 },
      { id: "88888888-8888-8888-8888-888888888802", roll_id: "77777777-7777-7777-7777-777777777701", photo_id: null, frame_number: 2, image_url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=85", storage_path: null, caption: "Valley mist lifting before noon.", sort_order: 2 },
      { id: "88888888-8888-8888-8888-888888888803", roll_id: "77777777-7777-7777-7777-777777777701", photo_id: null, frame_number: 3, image_url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85", storage_path: null, caption: "Low tide shoreline near Pacitan.", sort_order: 3 },
      { id: "88888888-8888-8888-8888-888888888804", roll_id: "77777777-7777-7777-7777-777777777701", photo_id: null, frame_number: 4, image_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85", storage_path: null, caption: "Afternoon rest at wooden veranda.", sort_order: 4 },
      { id: "88888888-8888-8888-8888-888888888805", roll_id: "77777777-7777-7777-7777-777777777701", photo_id: null, frame_number: 5, image_url: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85", storage_path: null, caption: "Potter workshop before dusk.", sort_order: 5 },
      { id: "88888888-8888-8888-8888-888888888806", roll_id: "77777777-7777-7777-7777-777777777701", photo_id: null, frame_number: 6, image_url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85", storage_path: null, caption: "Last warm shadow across terracotta wall.", sort_order: 6 },
    ],
  },
  {
    id: "77777777-7777-7777-7777-777777777702",
    roll_name: "Roll 038 — Midnight Rain Kyoto",
    film_stock: "Cinestill 800T · 35mm",
    description: "Eksperimen cahaya neon dan lentera basah setelah hujan di distrik tua Gion.",
    status: "published",
    sort_order: 2,
    frames: [
      { id: "88888888-8888-8888-8888-888888888807", roll_id: "77777777-7777-7777-7777-777777777702", photo_id: null, frame_number: 1, image_url: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=85", storage_path: null, caption: "Wet cobblestones reflecting lantern amber.", sort_order: 1 },
      { id: "88888888-8888-8888-8888-888888888808", roll_id: "77777777-7777-7777-7777-777777777702", photo_id: null, frame_number: 2, image_url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85", storage_path: null, caption: "Blue hour silhouettes near temple gate.", sort_order: 2 },
      { id: "88888888-8888-8888-8888-888888888809", roll_id: "77777777-7777-7777-7777-777777777702", photo_id: null, frame_number: 3, image_url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=85", storage_path: null, caption: "Steam rising from late-night ramen counter.", sort_order: 3 },
      { id: "88888888-8888-8888-8888-888888888810", roll_id: "77777777-7777-7777-7777-777777777702", photo_id: null, frame_number: 4, image_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=85", storage_path: null, caption: "Train window reflections heading back.", sort_order: 4 },
    ],
  },
];

export function getSeedInitialData(): PortfolioInitialData {
  return {
    profile: SEED_PROFILE,
    settings: SEED_SETTINGS,
    categories: SEED_CATEGORIES,
    featuredWorks: SEED_FEATURED_WORKS,
    projects: SEED_PROJECTS,
    filmRolls: SEED_FILM_ROLLS,
    initialPhotos: SEED_PHOTOS.slice(0, 9),
    totalPublishedPhotos: SEED_PHOTOS.length,
    isConfigured: false,
  };
}
