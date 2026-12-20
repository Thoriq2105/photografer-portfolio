import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const sql = getSql();
    const [featured, projects, photos] = await Promise.all([
      sql`
        SELECT fw.*,
          CASE WHEN p.id IS NOT NULL THEN json_build_object('id', p.id, 'title', p.title, 'slug', p.slug, 'cover_url', p.cover_url, 'year', p.year, 'status', p.status) ELSE NULL END AS project,
          CASE WHEN ph.id IS NOT NULL THEN json_build_object('id', ph.id, 'title', ph.title, 'image_url', ph.image_url, 'status', ph.status) ELSE NULL END AS photo
        FROM public.featured_works fw
        LEFT JOIN public.projects p ON p.id = fw.project_id
        LEFT JOIN public.photos ph ON ph.id = fw.photo_id
        ORDER BY fw.sort_order ASC
      `,
      sql`SELECT * FROM public.projects WHERE status = 'published' ORDER BY sort_order ASC`,
      sql`SELECT * FROM public.photos WHERE status = 'published' ORDER BY sort_order ASC`,
    ]);

    return NextResponse.json({ featured, projects, photos });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat karya unggulan." },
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
      INSERT INTO public.featured_works (project_id, photo_id, custom_title, sort_order)
      VALUES (
        ${body.project_id || null},
        ${body.photo_id || null},
        ${body.custom_title ? String(body.custom_title).trim() : null},
        ${Number(body.sort_order) || 1}
      )
      RETURNING *
    `;

    revalidatePath("/", "layout");
    return NextResponse.json({ featured: rows[0] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menambah karya unggulan." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { orderedIds?: string[] };
    const ids = Array.isArray(body.orderedIds) ? body.orderedIds : [];
    const sql = getSql();

    for (let i = 0; i < ids.length; i++) {
      await sql`
        UPDATE public.featured_works SET sort_order = ${i + 1} WHERE id = ${ids[i]}::uuid
      `;
    }

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengubah urutan." },
      { status: 500 }
    );
  }
}
