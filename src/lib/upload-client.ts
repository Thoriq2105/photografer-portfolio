import { validateImageFile } from "@/lib/upload-validation";

export interface UploadImageResult {
  url: string;
  path: string;
}

export async function uploadImageViaServer(
  file: File,
  folder: "photos" | "projects" | "films" | "profile" | "settings"
): Promise<UploadImageResult> {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error || "File tidak valid.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });

  const data = (await res.json()) as { url?: string; publicId?: string; error?: string };
  if (!res.ok || !data.url) {
    throw new Error(data.error || "Gagal mengupload gambar ke Cloudinary.");
  }

  return {
    url: data.url,
    path: data.publicId || "",
  };
}
