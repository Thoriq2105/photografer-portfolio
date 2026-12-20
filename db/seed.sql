-- ==============================================================================
-- Atelier Lens — Initial Seed Data for Neon PostgreSQL (Idempotent)
-- Jalankan setelah db/schema.sql
-- ==============================================================================

INSERT INTO public.profiles (
  id, photographer_name, brand_name, tagline, bio, philosophy,
  avatar_url, whatsapp, instagram, email, years_experience
)
SELECT
  '11111111-1111-1111-1111-111111111111',
  'Raka Pratama',
  'Atelier Lens',
  'Documenting human warmth, quiet architecture, and unhurried analog frames.',
  'Berbasis di Jakarta dan Yogyakarta, Raka Pratama menghabiskan delapan tahun terakhir memotret dokumenter budaya, potret editorial, serta keseharian kota dalam format digital dan film seluloid 35mm. Karya-karyanya berfokus pada keheningan di tengah hiruk-pikuk dan cahaya alami senja.',
  'Saya percaya fotografi bukan tentang memaksakan momen, melainkan menunggu hingga subjek lupa bahwa kamera sedang ada di ruangan yang sama. Setiap bingkai harus punya napas dan kejujuran cahaya.',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85',
  '6281234567890',
  'atelierlens.id',
  'hello@atelierlens.studio',
  '8+'
WHERE NOT EXISTS (SELECT 1 FROM public.profiles);

INSERT INTO public.site_settings (
  id, site_title, seo_description, hero_image_url, hero_headline, copyright_text, section_visibility
)
SELECT
  '22222222-2222-2222-2222-222222222222',
  'Atelier Lens — Raka Pratama Photography Portfolio',
  'Portofolio fotografi editorial, dokumenter, arsitektur, dan arsip film analog 35mm oleh Raka Pratama.',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1600&q=85',
  'Quiet stories framed in golden light.',
  '© 2026 Atelier Lens · Raka Pratama. All rights reserved.',
  '{"selected_works":true,"photo_archive":true,"film_collection":true,"about":true,"contact":true}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

INSERT INTO public.categories (id, name, slug, sort_order) VALUES
  ('33333333-3333-3333-3333-333333333301', 'Editorial Portrait', 'editorial-portrait', 1),
  ('33333333-3333-3333-3333-333333333302', 'Documentary', 'documentary', 2),
  ('33333333-3333-3333-3333-333333333303', 'Architecture', 'architecture', 3),
  ('33333333-3333-3333-3333-333333333304', 'Street & Travel', 'street-travel', 4),
  ('33333333-3333-3333-3333-333333333305', '35mm Analog', '35mm-analog', 5)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.projects (id, title, slug, description, category_id, year, location, cover_url, gallery_urls, status, sort_order) VALUES
  ('44444444-4444-4444-4444-444444444401', 'Amber Solitude', 'amber-solitude', 'Seri potret editorial yang mengeksplorasi ketenangan cahaya sore di pesisir selatan Jawa menggunakan lensa prime 50mm.', '33333333-3333-3333-3333-333333333301', 2026, 'Yogyakarta, Indonesia', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85', '[{"url":"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1400&q=85","caption":"Golden hour portrait at studio terrace"},{"url":"https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1400&q=85","caption":"Quiet window reflection"},{"url":"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1400&q=85","caption":"Warm amber shadow play"}]'::jsonb, 'published', 1),
  ('44444444-4444-4444-4444-444444444402', 'Monsoon Craft', 'monsoon-craft', 'Dokumentasi pengrajin keramik tradisional di tengah musim penghujan, menyoroti detail tangan, tanah liat basah, dan asap tungku.', '33333333-3333-3333-3333-333333333302', 2026, 'Kasongan, Bantul', 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85', '[{"url":"https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1400&q=85","caption":"Morning kiln preparation"},{"url":"https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1400&q=85","caption":"Clay shaping under skylight"}]'::jsonb, 'published', 2),
  ('44444444-4444-4444-4444-444444444403', 'Concrete & Shadow', 'concrete-and-shadow', 'Studi geometri arsitektur tropis modern dan bagaimana cahaya matahari khatulistiwa memahat sudut beton mentah.', '33333333-3333-3333-3333-333333333303', 2025, 'Jakarta Selatan', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85', '[{"url":"https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85","caption":"Midday architectural line"},{"url":"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85","caption":"Courtyard pavilion"}]'::jsonb, 'published', 3),
  ('44444444-4444-4444-4444-444444444404', 'Kyoto Dawn Trains', 'kyoto-dawn-trains', 'Catatan perjalanan subuh menyusuri peron kereta tua di Kyoto sebelum kota terbangun sepenuhnya.', '33333333-3333-3333-3333-333333333304', 2025, 'Kyoto, Japan', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85', '[{"url":"https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=85","caption":"First light over Higashiyama"},{"url":"https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1400&q=85","caption":"Lantern alley after rain"}]'::jsonb, 'published', 4),
  ('44444444-4444-4444-4444-444444444405', 'Portra Sundays', 'portra-sundays', 'Esai foto 35mm tentang minggu pagi yang lambat di sudut kota tua dengan gulungan film Kodak Portra 400.', '33333333-3333-3333-3333-333333333305', 2025, 'Semarang, Indonesia', 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=85', '[{"url":"https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1400&q=85","caption":"Misty highland ridge"}]'::jsonb, 'published', 5),
  ('44444444-4444-4444-4444-444444444406', 'Salt Farmers of Bali', 'salt-farmers-of-bali', 'Kisah ketekunan petani garam tradisional di pesisir timur Bali yang bertahan menjaga warisan teknik penguapan alami.', '33333333-3333-3333-3333-333333333302', 2025, 'Kusamba, Bali', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85', '[{"url":"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85","caption":"Black sand shoreline at dawn"}]'::jsonb, 'published', 6),
  ('44444444-4444-4444-4444-444444444407', 'The Linen Atelier', 'the-linen-atelier', 'Kampanye visual untuk studio tekstil berkelanjutan yang menonjolkan tekstur serat alami dan pencahayaan jendela utara.', '33333333-3333-3333-3333-333333333301', 2024, 'Bandung, Indonesia', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85', '[{"url":"https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=85","caption":"Studio natural light frame"}]'::jsonb, 'published', 7),
  ('44444444-4444-4444-4444-444444444408', 'Terracotta Silence', 'terracotta-silence', 'Eksplorasi bangunan bata merah vernakular dan ritme bayangan di halaman dalam saat matahari condong ke barat.', '33333333-3333-3333-3333-333333333303', 2024, 'Cirebon, Indonesia', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85', '[{"url":"https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=85","caption":"Warm terracotta facade"}]'::jsonb, 'published', 8),
  ('44444444-4444-4444-4444-444444444409', 'Night Markets of Taipei', 'night-markets-of-taipei', 'Kehangatan lampu tungsten dan uap masakan jalanan direkam dengan film Cinestill 800T.', '33333333-3333-3333-3333-333333333304', 2024, 'Taipei, Taiwan', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=85', '[{"url":"https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=85","caption":"Midnight food stall glow"}]'::jsonb, 'published', 9),
  ('44444444-4444-4444-4444-444444444410', 'Quiet Horizons', 'quiet-horizons', 'Kumpulan lanskap pesisir tenang untuk pameran tunggal pertama Atelier Lens.', '33333333-3333-3333-3333-333333333305', 2024, 'Sumba, Indonesia', 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85', '[{"url":"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85","caption":"Endless savanna road"}]'::jsonb, 'published', 10)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.featured_works (id, project_id, custom_title, sort_order) VALUES
  ('55555555-5555-5555-5555-555555555501', '44444444-4444-4444-4444-444444444401', NULL, 1),
  ('55555555-5555-5555-5555-555555555502', '44444444-4444-4444-4444-444444444402', NULL, 2),
  ('55555555-5555-5555-5555-555555555503', '44444444-4444-4444-4444-444444444403', NULL, 3),
  ('55555555-5555-5555-5555-555555555504', '44444444-4444-4444-4444-444444444404', NULL, 4),
  ('55555555-5555-5555-5555-555555555505', '44444444-4444-4444-4444-444444444405', NULL, 5),
  ('55555555-5555-5555-5555-555555555506', '44444444-4444-4444-4444-444444444406', NULL, 6),
  ('55555555-5555-5555-5555-555555555507', '44444444-4444-4444-4444-444444444407', NULL, 7),
  ('55555555-5555-5555-5555-555555555508', '44444444-4444-4444-4444-444444444408', NULL, 8),
  ('55555555-5555-5555-5555-555555555509', '44444444-4444-4444-4444-444444444409', NULL, 9),
  ('55555555-5555-5555-5555-555555555510', '44444444-4444-4444-4444-444444444410', NULL, 10)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.photos (id, title, description, image_url, category_id, taken_at, location, status, is_featured, sort_order) VALUES
  ('66666666-6666-6666-6666-666666666601', 'Golden Window Study', 'Cahaya sore menembus tirai linen tipis di studio.', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333301', '2026-02-14', 'Yogyakarta', 'published', true, 1),
  ('66666666-6666-6666-6666-666666666602', 'Warm Espresso Hour', 'Potret hangat dengan tone cokelat keemasan alami.', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333301', '2026-01-20', 'Jakarta', 'published', true, 2),
  ('66666666-6666-6666-6666-666666666603', 'Clay & Fire', 'Tangan pengrajin membentuk tembikar di pagi hari.', 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333302', '2025-11-12', 'Bantul', 'published', false, 3),
  ('66666666-6666-6666-6666-666666666604', 'Brutalist Lightbeam', 'Garis bayangan tegas pada dinding beton ekspos.', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333303', '2025-10-08', 'Jakarta Selatan', 'published', false, 4),
  ('66666666-6666-6666-6666-666666666605', 'Pagoda Mist', 'Kabut pagi menyelimuti atap kuil kayu.', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333304', '2025-09-19', 'Kyoto', 'published', true, 5),
  ('66666666-6666-6666-6666-666666666606', 'Highland Breath', 'Lembah berkabut setelah hujan turun semalaman.', 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333305', '2025-08-25', 'Dieng', 'published', false, 6),
  ('66666666-6666-6666-6666-666666666607', 'Kusamba Tide', 'Ombak tenang menyentuh pasir vulkanik hitam.', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333302', '2025-07-11', 'Bali', 'published', false, 7),
  ('66666666-6666-6666-6666-666666666608', 'Linen Silhouette', 'Siluet lembut di ruang jahit dengan cahaya samping.', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333301', '2025-06-03', 'Bandung', 'published', false, 8),
  ('66666666-6666-6666-6666-666666666609', 'Terracotta Courtyard', 'Pantulan matahari di fasad hangat.', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333303', '2025-05-14', 'Cirebon', 'published', false, 9),
  ('66666666-6666-6666-6666-666666666610', 'Savanna Dusk', 'Jalan lengang menuju cakrawala senja.', 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333304', '2025-04-22', 'Sumba', 'published', false, 10),
  ('66666666-6666-6666-6666-666666666611', 'Rainy Lantern Alley', 'Cahaya lentera memantul di jalan batu basah.', 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333305', '2025-03-17', 'Kyoto', 'published', false, 11),
  ('66666666-6666-6666-6666-666666666612', 'Quiet Gaze', 'Tatapan tenang di tengah suasana studio senja.', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333301', '2025-02-09', 'Jakarta', 'published', false, 12),
  ('66666666-6666-6666-6666-666666666613', 'Morning Courtyard', 'Minimalisme kayu dan cahaya pagi.', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333303', '2025-01-15', 'Bali', 'published', false, 13),
  ('66666666-6666-6666-6666-666666666614', 'Unpublished Test Frame', 'Draft foto uji coba kurasi pameran.', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=85', '33333333-3333-3333-3333-333333333301', '2026-03-01', 'Jakarta', 'draft', false, 14)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.film_rolls (id, roll_name, film_stock, description, status, sort_order) VALUES
  ('77777777-7777-7777-7777-777777777701', 'Roll 042 — Java Golden Coast', 'Kodak Portra 400 · 35mm', 'Perjalanan lima hari menyusuri pesisir selatan Jawa dengan kamera Leica M6 dan lensa 35mm Summicron.', 'published', 1),
  ('77777777-7777-7777-7777-777777777702', 'Roll 038 — Midnight Rain Kyoto', 'Cinestill 800T · 35mm', 'Eksperimen cahaya neon dan lentera basah setelah hujan di distrik tua Gion.', 'published', 2)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.film_frames (id, roll_id, frame_number, image_url, caption, sort_order) VALUES
  ('88888888-8888-8888-8888-888888888801', '77777777-7777-7777-7777-777777777701', 1, 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85', 'First kilometer heading south at 06:10 AM.', 1),
  ('88888888-8888-8888-8888-888888888802', '77777777-7777-7777-7777-777777777701', 2, 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=85', 'Valley mist lifting before noon.', 2),
  ('88888888-8888-8888-8888-888888888803', '77777777-7777-7777-7777-777777777701', 3, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85', 'Low tide shoreline near Pacitan.', 3),
  ('88888888-8888-8888-8888-888888888804', '77777777-7777-7777-7777-777777777701', 4, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85', 'Afternoon rest at wooden veranda.', 4),
  ('88888888-8888-8888-8888-888888888805', '77777777-7777-7777-7777-777777777701', 5, 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=85', 'Potter workshop before dusk.', 5),
  ('88888888-8888-8888-8888-888888888806', '77777777-7777-7777-7777-777777777701', 6, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85', 'Last warm shadow across terracotta wall.', 6),
  ('88888888-8888-8888-8888-888888888807', '77777777-7777-7777-7777-777777777702', 1, 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=85', 'Wet cobblestones reflecting lantern amber.', 1),
  ('88888888-8888-8888-8888-888888888808', '77777777-7777-7777-7777-777777777702', 2, 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85', 'Blue hour silhouettes near temple gate.', 2),
  ('88888888-8888-8888-8888-888888888809', '77777777-7777-7777-7777-777777777702', 3, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=85', 'Steam rising from late-night ramen counter.', 3),
  ('88888888-8888-8888-8888-888888888810', '77777777-7777-7777-7777-777777777702', 4, 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=85', 'Train window reflections heading back.', 4)
ON CONFLICT (roll_id, frame_number) DO NOTHING;
