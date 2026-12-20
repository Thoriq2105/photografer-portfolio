import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO public.film_frames (
        roll_id, photo_id, frame_number, image_url, storage_path, caption, sort_order
      ) VALUES (
        ${body.roll_id}::uuid,
        ${body.photo_id || null},
        ${Number(body.frame_number) || 1},
        ${String(body.image_url)},
        ${body.storage_path || null},
        ${String(body.caption || "").trim()},
        ${Number(body.sort_order) || Number(body.frame_number) || 1}
      )
      RETURNING *
    `;

    revalidatePath("/", "layout");
    return NextResponse.json({ frame: rows[0] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menambah frame." },
      { status: 500 }
    );
  }
}
