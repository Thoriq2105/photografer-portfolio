import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const sql = getSql();
    const [photos, categories] = await Promise.all([
      sql`
        SELECT ph.*,
          CASE WHEN c.id IS NOT NULL THEN json_build_object('id', c.id, 'name', c.name, 'slug', c.slug, 'sort_order', c.sort_order) ELSE NULL END AS category
        FROM public.photos ph
        LEFT JOIN public.categories c ON c.id = ph.category_id
        ORDER BY ph.sort_order ASC, ph.created_at DESC
      `,
      sql`SELECT * FROM public.categories ORDER BY sort_order ASC, name ASC`,
    ]);
    return NextResponse.json({ photos, categories });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat foto." },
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
      INSERT INTO public.photos (
        title, description, image_url, storage_path, category_id,
        taken_at, location, status, is_featured, sort_order
      ) VALUES (
        ${String(body.title || "Untitled Frame").trim()},
        ${String(body.description || "").trim()},
        ${String(body.image_url)},
        ${body.storage_path || null},
        ${body.category_id || null},
        ${body.taken_at || null},
        ${body.location ? String(body.location).trim() : null},
        ${body.status === "published" ? "published" : "draft"},
        ${Boolean(body.is_featured)},
        ${Number(body.sort_order) || 0}
      )
      RETURNING *
    `;

    revalidatePath("/", "layout");
    return NextResponse.json({ photo: rows[0] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan foto." },
      { status: 500 }
    );
  }
}
