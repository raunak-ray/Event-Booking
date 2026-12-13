import { v2 as cloudinary } from "cloudinary";
import { env } from "./env";

export const EVENT_IMAGE_FOLDER = "EventBooking";

const cloudName = env.CLOUDINARY_CLOUD_NAME;
const apiKey = env.CLOUDINARY_API_KEY;
const apiSecret = env.CLOUDINARY_API_SECRET;

export const isCloudinaryConfigured = Boolean(cloudName && apiKey && apiSecret);

if (cloudName && apiKey && apiSecret) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
} else if (env.NODE_ENV === "production") {
  console.warn(
    "[cloudinary] NODE_ENV=production but Cloudinary credentials are missing. Image uploads will fail.",
  );
}

export function assertCloudinaryConfigured(): void {
  if (!isCloudinaryConfigured) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }
}

/**
 * Uploads an image to Cloudinary and returns its public HTTPS URL.
 * `source` can be a local file path or an in-memory buffer.
 */
export async function uploadImageToCloudinary(
  source: string | Buffer,
  options: { publicId?: string } = {},
): Promise<string> {
  assertCloudinaryConfigured();

  const uploadOptions = {
    folder: EVENT_IMAGE_FOLDER,
    overwrite: true,
    resource_type: "image" as const,
    ...(options.publicId ? { public_id: options.publicId } : {}),
  };

  if (typeof source === "string") {
    const result = await cloudinary.uploader.upload(source, uploadOptions);
    return result.secure_url;
  }

  const result = await new Promise<{ secure_url: string }>(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, uploadResult) => {
          if (error) {
            reject(error);
            return;
          }
          if (!uploadResult) {
            reject(new Error("Cloudinary upload returned no result"));
            return;
          }
          resolve(uploadResult);
        },
      );

      stream.end(source);
    },
  );

  return result.secure_url;
}
