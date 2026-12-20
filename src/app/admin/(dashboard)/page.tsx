import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Film,
  FolderKanban,
  Image as ImageIcon,
  Star,
  Tags,
  Upload,
} from "lucide-react";
import { getSql, hasDatabaseEnv } from "@/lib/db";
import type { Photo } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  let totalPhotos = 0;
  let publishedPhotos = 0;
  let draftPhotos = 0;
  let totalCategories = 0;
  let totalProjects = 0;
  let totalFilmRolls = 0;
  let totalFeatured = 0;
  let recentPhotos: Array<Photo & { cat_name?: string | null }> = [];
  const dbReady = hasDatabaseEnv();

  if (dbReady) {
    try {
      const sql = getSql();
      const [countsRows, recentRows] = await Promise.all([
        sql`
          SELECT
            (SELECT COUNT(*)::int FROM public.photos) AS total_photos,
            (SELECT COUNT(*)::int FROM public.photos WHERE status = 'published') AS published_photos,
            (SELECT COUNT(*)::int FROM public.photos WHERE status = 'draft') AS draft_photos,
            (SELECT COUNT(*)::int FROM public.categories) AS total_categories,
            (SELECT COUNT(*)::int FROM public.projects) AS total_projects,
            (SELECT COUNT(*)::int FROM public.film_rolls) AS total_rolls,
            (SELECT COUNT(*)::int FROM public.featured_works) AS total_featured
        `,
        sql`
          SELECT ph.*, c.name AS cat_name
          FROM public.photos ph
          LEFT JOIN public.categories c ON c.id = ph.category_id
          ORDER BY ph.created_at DESC
          LIMIT 6
        `,
      ]);

      const c = countsRows[0] as Record<string, number> | undefined;
      if (c) {
        totalPhotos = c.total_photos ?? 0;
        publishedPhotos = c.published_photos ?? 0;
        draftPhotos = c.draft_photos ?? 0;
        totalCategories = c.total_categories ?? 0;
        totalProjects = c.total_projects ?? 0;
        totalFilmRolls = c.total_rolls ?? 0;
        totalFeatured = c.total_featured ?? 0;
      }
      recentPhotos = recentRows as Array<Photo & { cat_name?: string | null }>;
    } catch (error) {
      console.error("Failed to load Neon overview:", error);
    }
  }

  const metrics = [
    {
      label: "Total Foto",
      value: totalPhotos,
      sub: `${publishedPhotos} Published · ${draftPhotos} Draft`,
      icon: ImageIcon,
      href: "/admin/photos",
    },
    {
      label: "Total Kategori",
      value: totalCategories,
      sub: "Disiplin & kurasi",
      icon: Tags,
      href: "/admin/categories",
    },
    {
      label: "Total Proyek",
      value: totalProjects,
      sub: "Dokumentasi & cerita",
      icon: FolderKanban,
      href: "/admin/projects",
    },
    {
      label: "Koleksi Roll Film",
      value: totalFilmRolls,
      sub: "Strip analog 35mm",
      icon: Film,
      href: "/admin/films",
    },
    {
      label: "Karya Unggulan",
      value: totalFeatured,
      sub: "Maksimal 10 di beranda",
      icon: Star,
      href: "/admin/featured",
    },
    {
      label: "Draft vs Published",
      value: `${draftPhotos} / ${publishedPhotos}`,
      sub: "Status foto arsip",
      icon: Upload,
      href: "/admin/photos",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[family-name:var(--font-serif)] text-3xl font-semibold text-[#1D1510]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-[#6C5A4C]">
            Ringkasan koleksi portofolio di Neon PostgreSQL & Cloudinary.
          </p>
        </div>

        <Link
          href="/admin/photos"
          className="inline-flex items-center gap-2 self-start rounded-full bg-[#3B1C0B] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#522710]"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Upload Foto Baru</span>
        </Link>
      </div>

      {!dbReady && (
        <div className="rounded-3xl border border-amber-300 bg-amber-50 p-5 text-xs leading-relaxed text-amber-950">
          <p className="font-semibold">Neon DATABASE_URL Belum Diisi</p>
          <p className="mt-1">
            Isi <code className="rounded bg-amber-100 px-1 py-0.5">DATABASE_URL</code> dan{" "}
            <code className="rounded bg-amber-100 px-1 py-0.5">CLOUDINARY_*</code> di{" "}
            <code className="rounded bg-amber-100 px-1 py-0.5">.env.local</code> lalu jalankan{" "}
            <code className="rounded bg-amber-100 px-1 py-0.5">db/schema.sql</code> sesuai panduan di{" "}
            <code className="rounded bg-amber-100 px-1 py-0.5">DEPLOY_GUIDE.md</code>.
          </p>
        </div>
      )}

      {/* 2-3 Column Compact Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.label}
              href={m.href}
              className="group rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-5 shadow-xs transition hover:border-[#C87D4B] hover:bg-white"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6C5A4C]">{m.label}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFE4D4] text-[#8A4B1F] transition group-hover:bg-[#3B1C0B] group-hover:text-white">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-[#1D1510] sm:text-3xl">
                {m.value}
              </p>
              <p className="mt-1 text-xs text-[#7D6B5D]">{m.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Recent Upload Activity */}
      <section className="rounded-3xl border border-[#E5D8C7] bg-[#FAF6F0] p-6">
        <div className="flex items-center justify-between border-b border-[#E5D8C7] pb-4">
          <h2 className="font-[family-name:var(--font-serif)] text-2xl font-semibold text-[#1D1510]">
            Aktivitas Upload Terbaru
          </h2>
          <Link
            href="/admin/photos"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A4B1F] hover:underline"
          >
            <span>Kelola Semua</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentPhotos.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#7D6B5D]">
            Belum ada foto yang diupload. Mulai dengan mengupload foto di menu Foto & Upload.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#EFE4D4]">
            {recentPhotos.map((photo) => (
              <div key={photo.id} className="flex items-center justify-between gap-4 py-3.5">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#DFD1BE] bg-[#EAE0D2]">
                    <Image
                      src={photo.image_url}
                      alt={photo.title}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1D1510]">
                      {photo.title}
                    </p>
                    <p className="truncate text-xs text-[#7D6B5D]">
                      {photo.cat_name || "Tanpa Kategori"}
                      {photo.location ? ` · ${photo.location}` : ""}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${
                    photo.status === "published"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {photo.status === "published" ? "Published" : "Draft"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
