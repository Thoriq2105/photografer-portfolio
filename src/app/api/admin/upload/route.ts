import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { uploadBufferToCloudinary } from "@/lib/cloudinary";
import { validateImageFile } from "@/lib/upload-validation";

const VALID_FOLDERS = new Set(["photos", "projects", "films", "profile", "settings"]);

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "photos");
    const folder = (VALID_FOLDERS.has(folderRaw) ? folderRaw : "photos") as
      | "photos"
      | "projects"
      | "films"
      | "profile"
      | "settings";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File gambar tidak ditemukan." }, { status: 400 });
    }

    const check = validateImageFile(file);
    if (!check.valid) {
      return NextResponse.json({ error: check.error || "File tidak valid." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const result = await uploadBufferToCloudinary(buffer, folder);

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengupload gambar." },
      { status: 500 }
    );
  }
}
