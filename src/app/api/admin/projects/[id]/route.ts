import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import type { ProjectGalleryItem } from "@/types/database";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const body = await request.json();
    const sql = getSql();
    const rows = await sql`
      UPDATE public.projects SET
        title = ${String(body.title).trim()},
        slug = ${String(body.slug).trim()},
        description = ${String(body.description || "").trim()},
        category_id = ${body.category_id || null},
        year = ${Number(body.year) || 2026},
        location = ${body.location ? String(body.location).trim() : null},
        cover_url = ${String(body.cover_url).trim()},
        gallery_urls = ${JSON.stringify(Array.isArray(body.gallery_urls) ? body.gallery_urls : [])}::jsonb,
        status = ${body.status === "published" ? "published" : "draft"},
        sort_order = ${Number(body.sort_order) || 0}
      WHERE id = ${id}::uuid
      RETURNING *
    `;

    revalidatePath("/", "layout");
    revalidatePath("/projects/[slug]", "page");
    return NextResponse.json({ project: rows[0] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui proyek." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const sql = getSql();
    const deleted = await sql`
      DELETE FROM public.projects WHERE id = ${id}::uuid RETURNING gallery_urls
    `;

    const gallery = (deleted[0] as { gallery_urls?: ProjectGalleryItem[] } | undefined)?.gallery_urls ?? [];
    for (const item of gallery) {
      if (item.storage_path) await deleteFromCloudinary(item.storage_path);
    }

    revalidatePath("/", "layout");
    revalidatePath("/projects/[slug]", "page");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus proyek." },
      { status: 500 }
    );
  }
}
