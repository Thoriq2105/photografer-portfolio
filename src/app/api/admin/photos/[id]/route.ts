import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { deleteFromCloudinary } from "@/lib/cloudinary";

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
      UPDATE public.photos SET
        title = ${String(body.title || "").trim()},
        description = ${String(body.description || "").trim()},
        category_id = ${body.category_id || null},
        taken_at = ${body.taken_at || null},
        location = ${body.location ? String(body.location).trim() : null},
        status = ${body.status === "published" ? "published" : "draft"},
        is_featured = ${Boolean(body.is_featured)},
        sort_order = ${Number(body.sort_order) || 0}
      WHERE id = ${id}::uuid
      RETURNING *
    `;

    revalidatePath("/", "layout");
    return NextResponse.json({ photo: rows[0] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui foto." },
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
      DELETE FROM public.photos WHERE id = ${id}::uuid RETURNING storage_path
    `;

    const storagePath = (deleted[0] as { storage_path?: string | null } | undefined)?.storage_path;
    if (storagePath) {
      await deleteFromCloudinary(storagePath);
    }

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus foto." },
      { status: 500 }
    );
  }
}
