import { v2 as cloudinary } from "cloudinary";

export function hasCloudinaryEnv(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET &&
      !process.env.CLOUDINARY_CLOUD_NAME.includes("your-cloud-name")
  );
}

function configureCloudinary() {
  if (!hasCloudinaryEnv()) {
    throw new Error("Kredensial Cloudinary belum dikonfigurasi di environment variables.");
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: "photos" | "projects" | "films" | "profile" | "settings"
): Promise<{ url: string; publicId: string }> {
  configureCloudinary();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `atelier-lens/${folder}`,
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error || !result) {
          reject(new Error(error?.message || "Gagal upload ke Cloudinary."));
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(publicId: string | null | undefined) {
  if (!publicId || !hasCloudinaryEnv()) return;
  try {
    configureCloudinary();
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch {
    // Non-blocking cleanup
  }
}
