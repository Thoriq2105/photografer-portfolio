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

    if (body.image_url) {
      const prev = await sql`SELECT storage_path FROM public.film_frames WHERE id = ${id}::uuid`;
      const prevPath = (prev[0] as { storage_path?: string | null } | undefined)?.storage_path;
      const rows = await sql`
        UPDATE public.film_frames
        SET image_url = ${String(body.image_url)}, storage_path = ${body.storage_path || null}
        WHERE id = ${id}::uuid
        RETURNING *
      `;
      if (prevPath) await deleteFromCloudinary(prevPath);
      revalidatePath("/", "layout");
      return NextResponse.json({ frame: rows[0] });
    }

    const rows = await sql`
      UPDATE public.film_frames SET
        frame_number = ${Number(body.frame_number) || 1},
        sort_order = ${Number(body.sort_order) || 1},
        caption = ${String(body.caption || "").trim()}
      WHERE id = ${id}::uuid
      RETURNING *
    `;

    revalidatePath("/", "layout");
    return NextResponse.json({ frame: rows[0] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui frame." },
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
      DELETE FROM public.film_frames WHERE id = ${id}::uuid RETURNING storage_path
    `;
    const storagePath = (deleted[0] as { storage_path?: string | null } | undefined)?.storage_path;
    if (storagePath) await deleteFromCloudinary(storagePath);

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus frame." },
      { status: 500 }
    );
  }
}
