export type PublishStatus = "draft" | "published";

export interface Profile {
  id: string;
  photographer_name: string;
  brand_name: string;
  tagline: string;
  bio: string;
  philosophy: string;
  avatar_url: string | null;
  whatsapp: string | null;
  instagram: string | null;
  email: string | null;
  years_experience: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  created_at?: string;
}

export interface Photo {
  id: string;
  title: string;
  description: string;
  image_url: string;
  storage_path: string | null;
  category_id: string | null;
  category?: Category | null;
  taken_at: string | null;
  location: string | null;
  status: PublishStatus;
  is_featured: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectGalleryItem {
  url: string;
  caption?: string;
  storage_path?: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  category_id: string | null;
  category?: Category | null;
  year: number;
  location: string | null;
  cover_url: string;
  gallery_urls: ProjectGalleryItem[];
  status: PublishStatus;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface FilmRoll {
  id: string;
  roll_name: string;
  film_stock: string;
  description: string;
  status: PublishStatus;
  sort_order: number;
  created_at?: string;
  frames?: FilmFrame[];
}

export interface FilmFrame {
  id: string;
  roll_id: string;
  photo_id: string | null;
  frame_number: number;
  image_url: string;
  storage_path: string | null;
  caption: string;
  sort_order: number;
  created_at?: string;
}

export interface FeaturedWork {
  id: string;
  project_id: string | null;
  photo_id: string | null;
  custom_title: string | null;
  sort_order: number;
  project?: Project | null;
  photo?: Photo | null;
}

export interface SectionVisibility {
  selected_works: boolean;
  photo_archive: boolean;
  film_collection: boolean;
  about: boolean;
  contact: boolean;
}

export interface SiteSettings {
  id: string;
  site_title: string;
  seo_description: string;
  hero_image_url: string | null;
  hero_headline: string;
  copyright_text: string;
  section_visibility: SectionVisibility;
  updated_at?: string;
}

export interface PortfolioInitialData {
  profile: Profile;
  settings: SiteSettings;
  categories: Category[];
  featuredWorks: FeaturedWork[];
  projects: Project[];
  filmRolls: FilmRoll[];
  initialPhotos: Photo[];
  totalPublishedPhotos: number;
  isConfigured: boolean;
}
