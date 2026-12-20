import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const sql = getSql();
    const rows = await sql`SELECT * FROM public.profiles LIMIT 1`;
    return NextResponse.json({ profile: rows[0] ?? null });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat profil." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const sql = getSql();
    const existing = await sql`SELECT id FROM public.profiles LIMIT 1`;

    if (existing[0]?.id) {
      await sql`
        UPDATE public.profiles SET
          photographer_name = ${String(body.photographer_name).trim()},
          brand_name = ${String(body.brand_name).trim()},
          tagline = ${String(body.tagline || "").trim()},
          bio = ${String(body.bio || "").trim()},
          philosophy = ${String(body.philosophy || "").trim()},
          avatar_url = ${body.avatar_url || null},
          whatsapp = ${body.whatsapp ? String(body.whatsapp).trim() : null},
          instagram = ${body.instagram ? String(body.instagram).trim() : null},
          email = ${body.email ? String(body.email).trim() : null},
          years_experience = ${String(body.years_experience || "8+").trim()}
        WHERE id = ${existing[0].id}::uuid
      `;
    } else {
      await sql`
        INSERT INTO public.profiles (
          photographer_name, brand_name, tagline, bio, philosophy,
          avatar_url, whatsapp, instagram, email, years_experience
        ) VALUES (
          ${String(body.photographer_name).trim()},
          ${String(body.brand_name).trim()},
          ${String(body.tagline || "").trim()},
          ${String(body.bio || "").trim()},
          ${String(body.philosophy || "").trim()},
          ${body.avatar_url || null},
          ${body.whatsapp ? String(body.whatsapp).trim() : null},
          ${body.instagram ? String(body.instagram).trim() : null},
          ${body.email ? String(body.email).trim() : null},
          ${String(body.years_experience || "8+").trim()}
        )
      `;
    }

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan profil." },
      { status: 500 }
    );
  }
}
