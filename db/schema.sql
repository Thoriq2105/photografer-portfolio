-- ==============================================================================
-- Atelier Lens — Personal Photography Portfolio
-- Neon PostgreSQL Schema (Standard PostgreSQL, Idempotent)
-- Jalankan di Neon SQL Editor
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Helper trigger function to automatically update updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  photographer_name text NOT NULL,
  brand_name text NOT NULL,
  tagline text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  philosophy text NOT NULL DEFAULT '',
  avatar_url text,
  whatsapp text,
  instagram text,
  email text,
  years_experience text NOT NULL DEFAULT '8+',
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 2. categories
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_categories_sort ON public.categories (sort_order, name);

-- 3. photos
CREATE TABLE IF NOT EXISTS public.photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL,
  storage_path text,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  taken_at date,
  location text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  is_featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_photos_status_sort ON public.photos (status, sort_order, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_photos_category ON public.photos (category_id);
CREATE INDEX IF NOT EXISTS idx_photos_title ON public.photos (title);

DROP TRIGGER IF EXISTS trg_photos_updated_at ON public.photos;
CREATE TRIGGER trg_photos_updated_at
  BEFORE UPDATE ON public.photos
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 4. projects
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  year integer NOT NULL DEFAULT 2026,
  location text,
  cover_url text NOT NULL,
  gallery_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_status_sort ON public.projects (status, sort_order, year DESC);
CREATE INDEX IF NOT EXISTS idx_projects_slug ON public.projects (slug);

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 5. film_rolls
CREATE TABLE IF NOT EXISTS public.film_rolls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  roll_name text NOT NULL,
  film_stock text NOT NULL,
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_film_rolls_status_sort ON public.film_rolls (status, sort_order);

-- 6. film_frames
CREATE TABLE IF NOT EXISTS public.film_frames (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  roll_id uuid NOT NULL REFERENCES public.film_rolls(id) ON DELETE CASCADE,
  photo_id uuid REFERENCES public.photos(id) ON DELETE SET NULL,
  frame_number integer NOT NULL CHECK (frame_number > 0),
  image_url text NOT NULL,
  storage_path text,
  caption text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_film_frames_roll_number UNIQUE (roll_id, frame_number)
);

CREATE INDEX IF NOT EXISTS idx_film_frames_roll_sort ON public.film_frames (roll_id, sort_order, frame_number);

-- 7. featured_works
CREATE TABLE IF NOT EXISTS public.featured_works (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  photo_id uuid REFERENCES public.photos(id) ON DELETE CASCADE,
  custom_title text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_featured_target CHECK (project_id IS NOT NULL OR photo_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_featured_works_sort ON public.featured_works (sort_order, created_at);

-- 8. site_settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title text NOT NULL,
  seo_description text NOT NULL DEFAULT '',
  hero_image_url text,
  hero_headline text NOT NULL DEFAULT 'Quiet stories framed in natural light.',
  copyright_text text NOT NULL DEFAULT '© 2026 Atelier Lens. All rights reserved.',
  section_visibility jsonb NOT NULL DEFAULT '{"selected_works":true,"photo_archive":true,"film_collection":true,"about":true,"contact":true}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
