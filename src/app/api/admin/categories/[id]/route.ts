import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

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
      UPDATE public.categories
      SET name = ${String(body.name).trim()},
          slug = ${String(body.slug).trim()},
          sort_order = ${Number(body.sort_order) || 0}
      WHERE id = ${id}::uuid
      RETURNING *
    `;

    revalidatePath("/", "layout");
    return NextResponse.json({ category: rows[0] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui kategori." },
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
    await sql`DELETE FROM public.categories WHERE id = ${id}::uuid`;

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus kategori." },
      { status: 500 }
    );
  }
}
