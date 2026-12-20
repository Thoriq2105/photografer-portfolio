import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const sql = getSql();
    const [projects, categories] = await Promise.all([
      sql`
        SELECT p.*,
          CASE WHEN c.id IS NOT NULL THEN json_build_object('id', c.id, 'name', c.name, 'slug', c.slug, 'sort_order', c.sort_order) ELSE NULL END AS category
        FROM public.projects p
        LEFT JOIN public.categories c ON c.id = p.category_id
        ORDER BY p.sort_order ASC, p.year DESC
      `,
      sql`SELECT * FROM public.categories ORDER BY sort_order ASC, name ASC`,
    ]);
    return NextResponse.json({ projects, categories });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat proyek." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO public.projects (
        title, slug, description, category_id, year, location, cover_url, gallery_urls, status, sort_order
      ) VALUES (
        ${String(body.title).trim()},
        ${String(body.slug).trim()},
        ${String(body.description || "").trim()},
        ${body.category_id || null},
        ${Number(body.year) || 2026},
        ${body.location ? String(body.location).trim() : null},
        ${String(body.cover_url).trim()},
        ${JSON.stringify(Array.isArray(body.gallery_urls) ? body.gallery_urls : [])}::jsonb,
        ${body.status === "published" ? "published" : "draft"},
        ${Number(body.sort_order) || 0}
      )
      RETURNING *
    `;

    revalidatePath("/", "layout");
    revalidatePath("/projects/[slug]", "page");
    return NextResponse.json({ project: rows[0] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membuat proyek." },
      { status: 500 }
    );
  }
}
