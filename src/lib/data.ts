import { getSql, hasDatabaseEnv } from "@/lib/db";
import {
  SEED_CATEGORIES,
  SEED_PHOTOS,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_SETTINGS,
  getSeedInitialData,
} from "@/lib/seed-data";
import type {
  Category,
  FeaturedWork,
  FilmFrame,
  FilmRoll,
  Photo,
  PortfolioInitialData,
  Profile,
  Project,
  ProjectGalleryItem,
  SiteSettings,
} from "@/types/database";

export const ARCHIVE_PAGE_SIZE = 9;

interface PhotoRow extends Omit<Photo, "category"> {
  cat_id: string | null;
  cat_name: string | null;
  cat_slug: string | null;
  cat_sort_order: number | null;
}

interface ProjectRow extends Omit<Project, "category"> {
  cat_id: string | null;
  cat_name: string | null;
  cat_slug: string | null;
  cat_sort_order: number | null;
}

function mapPhotoRow(row: PhotoRow): Photo {
  const { cat_id, cat_name, cat_slug, cat_sort_order, ...rest } = row;
  return {
    ...rest,
    taken_at: rest.taken_at ? String(rest.taken_at).slice(0, 10) : null,
    category: cat_id
      ? {
          id: cat_id,
          name: cat_name ?? "",
          slug: cat_slug ?? "",
          sort_order: cat_sort_order ?? 0,
        }
      : null,
  };
}

function mapProjectRow(row: ProjectRow): Project {
  const { cat_id, cat_name, cat_slug, cat_sort_order, ...rest } = row;
  return {
    ...rest,
    gallery_urls: Array.isArray(rest.gallery_urls)
      ? (rest.gallery_urls as ProjectGalleryItem[])
      : [],
    category: cat_id
      ? {
          id: cat_id,
          name: cat_name ?? "",
          slug: cat_slug ?? "",
          sort_order: cat_sort_order ?? 0,
        }
      : null,
  };
}

export async function getPortfolioInitialData(): Promise<PortfolioInitialData> {
  if (!hasDatabaseEnv()) {
    return getSeedInitialData();
  }

  try {
    const sql = getSql();

    const [
      profileRows,
      settingsRows,
      categoryRows,
      projectRows,
      featuredRows,
      rollRows,
      frameRows,
      photoRows,
      photoCountRows,
    ] = await Promise.all([
      sql`SELECT * FROM public.profiles LIMIT 1`,
      sql`SELECT * FROM public.site_settings LIMIT 1`,
      sql`SELECT * FROM public.categories ORDER BY sort_order ASC, name ASC`,
      sql`
        SELECT p.*, c.id AS cat_id, c.name AS cat_name, c.slug AS cat_slug, c.sort_order AS cat_sort_order
        FROM public.projects p
        LEFT JOIN public.categories c ON c.id = p.category_id
        WHERE p.status = 'published'
        ORDER BY p.sort_order ASC, p.year DESC
      `,
      sql`
        SELECT id, project_id, photo_id, custom_title, sort_order
        FROM public.featured_works
        ORDER BY sort_order ASC
        LIMIT 10
      `,
      sql`
        SELECT * FROM public.film_rolls
        WHERE status = 'published'
        ORDER BY sort_order ASC
      `,
      sql`
        SELECT ff.*
        FROM public.film_frames ff
        INNER JOIN public.film_rolls fr ON fr.id = ff.roll_id
        WHERE fr.status = 'published'
        ORDER BY ff.sort_order ASC, ff.frame_number ASC
      `,
      sql`
        SELECT ph.*, c.id AS cat_id, c.name AS cat_name, c.slug AS cat_slug, c.sort_order AS cat_sort_order
        FROM public.photos ph
        LEFT JOIN public.categories c ON c.id = ph.category_id
        WHERE ph.status = 'published'
        ORDER BY ph.sort_order ASC, ph.created_at DESC
        LIMIT ${ARCHIVE_PAGE_SIZE}
      `,
      sql`SELECT COUNT(*)::int AS total FROM public.photos WHERE status = 'published'`,
    ]);

    const projects = (projectRows as ProjectRow[]).map(mapProjectRow);
    const projectMap = new Map(projects.map((p) => [p.id, p]));

    // Fetch any featured photos that might not be in the first page
    const featuredPhotoIds = (featuredRows as Array<{ photo_id: string | null }>)
      .map((f) => f.photo_id)
      .filter((id): id is string => Boolean(id));

    const featuredPhotosMap = new Map<string, Photo>();
    if (featuredPhotoIds.length > 0) {
      const fPhotos = await sql`
        SELECT ph.*, c.id AS cat_id, c.name AS cat_name, c.slug AS cat_slug, c.sort_order AS cat_sort_order
        FROM public.photos ph
        LEFT JOIN public.categories c ON c.id = ph.category_id
        WHERE ph.id = ANY(${featuredPhotoIds}::uuid[]) AND ph.status = 'published'
      `;
      for (const row of fPhotos as PhotoRow[]) {
        featuredPhotosMap.set(row.id, mapPhotoRow(row));
      }
    }

    const featuredWorks: FeaturedWork[] = (
      featuredRows as Array<{
        id: string;
        project_id: string | null;
        photo_id: string | null;
        custom_title: string | null;
        sort_order: number;
      }>
    )
      .map((fw) => ({
        ...fw,
        project: fw.project_id ? projectMap.get(fw.project_id) ?? null : null,
        photo: fw.photo_id ? featuredPhotosMap.get(fw.photo_id) ?? null : null,
      }))
      .filter((fw) => Boolean(fw.project || fw.photo));

    const framesByRoll = new Map<string, FilmFrame[]>();
    for (const frame of frameRows as FilmFrame[]) {
      const list = framesByRoll.get(frame.roll_id) ?? [];
      list.push(frame);
      framesByRoll.set(frame.roll_id, list);
    }

    const filmRolls: FilmRoll[] = (rollRows as FilmRoll[]).map((r) => ({
      ...r,
      frames: framesByRoll.get(r.id) ?? [],
    }));

    return {
      profile: (profileRows[0] as Profile | undefined) ?? SEED_PROFILE,
      settings: (settingsRows[0] as SiteSettings | undefined) ?? SEED_SETTINGS,
      categories: (categoryRows as Category[]) ?? [],
      projects,
      featuredWorks,
      filmRolls,
      initialPhotos: (photoRows as PhotoRow[]).map(mapPhotoRow),
      totalPublishedPhotos: Number((photoCountRows[0] as { total: number } | undefined)?.total ?? 0),
      isConfigured: true,
    };
  } catch (error) {
    console.error("Failed to fetch Neon portfolio data:", error);
    return getSeedInitialData();
  }
}

export async function queryPublishedPhotos({
  categorySlug,
  search,
  limit = ARCHIVE_PAGE_SIZE,
  offset = 0,
}: {
  categorySlug?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{ photos: Photo[]; total: number }> {
  const safeLimit = Math.min(Math.max(limit, 1), 36);
  const safeOffset = Math.max(offset, 0);

  if (!hasDatabaseEnv()) {
    let filtered = SEED_PHOTOS.filter((p) => p.status === "published");
    if (categorySlug && categorySlug !== "all") {
      const cat = SEED_CATEGORIES.find((c) => c.slug === categorySlug);
      filtered = cat ? filtered.filter((p) => p.category_id === cat.id) : [];
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter((p) => p.title.toLowerCase().includes(q));
    }
    return {
      photos: filtered.slice(safeOffset, safeOffset + safeLimit),
      total: filtered.length,
    };
  }

  try {
    const sql = getSql();
    const catSlug = categorySlug && categorySlug !== "all" ? categorySlug : null;
    const searchTerm = search && search.trim() ? `%${search.trim()}%` : null;

    const [rows, countRows] = await Promise.all([
      sql`
        SELECT ph.*, c.id AS cat_id, c.name AS cat_name, c.slug AS cat_slug, c.sort_order AS cat_sort_order
        FROM public.photos ph
        LEFT JOIN public.categories c ON c.id = ph.category_id
        WHERE ph.status = 'published'
          AND (${catSlug}::text IS NULL OR c.slug = ${catSlug})
          AND (${searchTerm}::text IS NULL OR ph.title ILIKE ${searchTerm})
        ORDER BY ph.sort_order ASC, ph.created_at DESC
        LIMIT ${safeLimit} OFFSET ${safeOffset}
      `,
      sql`
        SELECT COUNT(*)::int AS total
        FROM public.photos ph
        LEFT JOIN public.categories c ON c.id = ph.category_id
        WHERE ph.status = 'published'
          AND (${catSlug}::text IS NULL OR c.slug = ${catSlug})
          AND (${searchTerm}::text IS NULL OR ph.title ILIKE ${searchTerm})
      `,
    ]);

    return {
      photos: (rows as PhotoRow[]).map(mapPhotoRow),
      total: Number((countRows[0] as { total: number } | undefined)?.total ?? 0),
    };
  } catch (error) {
    console.error("Error querying Neon photos:", error);
    return { photos: [], total: 0 };
  }
}

export async function getProjectBySlug(slug: string): Promise<{
  project: Project | null;
  prevProject: Pick<Project, "title" | "slug"> | null;
  nextProject: Pick<Project, "title" | "slug"> | null;
  profile: Profile;
  settings: SiteSettings;
}> {
  if (!hasDatabaseEnv()) {
    const idx = SEED_PROJECTS.findIndex((p) => p.slug === slug);
    const project = idx >= 0 ? SEED_PROJECTS[idx] : null;
    const prevProject =
      idx > 0 ? { title: SEED_PROJECTS[idx - 1].title, slug: SEED_PROJECTS[idx - 1].slug } : null;
    const nextProject =
      idx >= 0 && idx < SEED_PROJECTS.length - 1
        ? { title: SEED_PROJECTS[idx + 1].title, slug: SEED_PROJECTS[idx + 1].slug }
        : null;
    return { project, prevProject, nextProject, profile: SEED_PROFILE, settings: SEED_SETTINGS };
  }

  try {
    const sql = getSql();
    const [projectRows, profileRows, settingsRows] = await Promise.all([
      sql`
        SELECT p.*, c.id AS cat_id, c.name AS cat_name, c.slug AS cat_slug, c.sort_order AS cat_sort_order
        FROM public.projects p
        LEFT JOIN public.categories c ON c.id = p.category_id
        WHERE p.status = 'published'
        ORDER BY p.sort_order ASC, p.year DESC
      `,
      sql`SELECT * FROM public.profiles LIMIT 1`,
      sql`SELECT * FROM public.site_settings LIMIT 1`,
    ]);

    const list = (projectRows as ProjectRow[]).map(mapProjectRow);
    const idx = list.findIndex((p) => p.slug === slug);
    const project = idx >= 0 ? list[idx] : null;
    const prevProject = idx > 0 ? { title: list[idx - 1].title, slug: list[idx - 1].slug } : null;
    const nextProject =
      idx >= 0 && idx < list.length - 1
        ? { title: list[idx + 1].title, slug: list[idx + 1].slug }
        : null;

    return {
      project,
      prevProject,
      nextProject,
      profile: (profileRows[0] as Profile | undefined) ?? SEED_PROFILE,
      settings: (settingsRows[0] as SiteSettings | undefined) ?? SEED_SETTINGS,
    };
  } catch (error) {
    console.error("Failed to fetch Neon project by slug:", error);
    return {
      project: null,
      prevProject: null,
      nextProject: null,
      profile: SEED_PROFILE,
      settings: SEED_SETTINGS,
    };
  }
}
