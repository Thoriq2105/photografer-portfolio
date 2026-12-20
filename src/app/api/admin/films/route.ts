import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";
import type { FilmFrame, FilmRoll } from "@/types/database";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const sql = getSql();
    const [rolls, frames, photos] = await Promise.all([
      sql`SELECT * FROM public.film_rolls ORDER BY sort_order ASC`,
      sql`SELECT * FROM public.film_frames ORDER BY sort_order ASC, frame_number ASC`,
      sql`SELECT * FROM public.photos ORDER BY created_at DESC LIMIT 50`,
    ]);

    const frameMap = new Map<string, FilmFrame[]>();
    for (const f of frames as FilmFrame[]) {
      const list = frameMap.get(f.roll_id) ?? [];
      list.push(f);
      frameMap.set(f.roll_id, list);
    }

    const combined = (rolls as FilmRoll[]).map((r) => ({
      ...r,
      frames: frameMap.get(r.id) ?? [],
    }));

    return NextResponse.json({ rolls: combined, photos });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat koleksi film." },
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
      INSERT INTO public.film_rolls (roll_name, film_stock, description, status, sort_order)
      VALUES (
        ${String(body.roll_name).trim()},
        ${String(body.film_stock).trim()},
        ${String(body.description || "").trim()},
        ${body.status === "published" ? "published" : "draft"},
        ${Number(body.sort_order) || 0}
      )
      RETURNING *
    `;

    revalidatePath("/", "layout");
    return NextResponse.json({ roll: rows[0] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membuat roll film." },
      { status: 500 }
    );
  }
}
