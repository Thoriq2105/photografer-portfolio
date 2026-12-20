import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const sql = getSql();
    const categories = await sql`
      SELECT * FROM public.categories ORDER BY sort_order ASC, name ASC
    `;
    return NextResponse.json({ categories });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat kategori." },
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
      INSERT INTO public.categories (name, slug, sort_order)
      VALUES (${String(body.name).trim()}, ${String(body.slug).trim()}, ${Number(body.sort_order) || 0})
      RETURNING *
    `;

    revalidatePath("/", "layout");
    return NextResponse.json({ category: rows[0] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menambah kategori." },
      { status: 500 }
    );
  }
}
