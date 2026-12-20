import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const sql = getSql();
    const rows = await sql`SELECT * FROM public.site_settings LIMIT 1`;
    return NextResponse.json({ settings: rows[0] ?? null });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat pengaturan." },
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
    const existing = await sql`SELECT id FROM public.site_settings LIMIT 1`;

    if (existing[0]?.id) {
      await sql`
        UPDATE public.site_settings SET
          site_title = ${String(body.site_title).trim()},
          seo_description = ${String(body.seo_description || "").trim()},
          hero_image_url = ${body.hero_image_url || null},
          hero_headline = ${String(body.hero_headline || "").trim()},
          copyright_text = ${String(body.copyright_text || "").trim()},
          section_visibility = ${JSON.stringify(body.section_visibility ?? {})}::jsonb
        WHERE id = ${existing[0].id}::uuid
      `;
    } else {
      await sql`
        INSERT INTO public.site_settings (
          site_title, seo_description, hero_image_url, hero_headline, copyright_text, section_visibility
        ) VALUES (
          ${String(body.site_title).trim()},
          ${String(body.seo_description || "").trim()},
          ${body.hero_image_url || null},
          ${String(body.hero_headline || "").trim()},
          ${String(body.copyright_text || "").trim()},
          ${JSON.stringify(body.section_visibility ?? {})}::jsonb
        )
      `;
    }

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan pengaturan." },
      { status: 500 }
    );
  }
}
