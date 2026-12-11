import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import multer from "multer";
import { BadRequestError } from "../utils/AppError";

export const EVENT_UPLOADS_DIR = path.resolve(process.cwd(), "uploads/events");
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

const ALLOWED_MIME_TYPES = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
  ["image/avif", ".avif"],
]);

function ensureUploadsDir(): void {
  if (!fs.existsSync(EVENT_UPLOADS_DIR)) {
    fs.mkdirSync(EVENT_UPLOADS_DIR, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureUploadsDir();
    cb(null, EVENT_UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES.get(file.mimetype) ?? ".png";
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new BadRequestError(
          "Only image files (JPEG, PNG, WebP, GIF, AVIF) are allowed",
          [
            {
              field: "image",
              message:
                "Only image files (JPEG, PNG, WebP, GIF, AVIF) are allowed",
            },
          ],
        ),
      );
    }
    cb(null, true);
  },
});

/**
 * Handles single image upload (max 10MB, image MIME types only) on field `image`.
 * When `required` is false, non-multipart JSON requests pass through untouched.
 */
export function uploadEventImage(required = true): RequestHandler {
  const singleUpload = upload.single("image");

  return (req: Request, res: Response, next: NextFunction): void => {
    if (!required && !req.is("multipart/form-data")) {
      return next();
    }

    singleUpload(req, res, (err: unknown) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return next(
            new BadRequestError("Image file size cannot exceed 10MB", [
              {
                field: "image",
                message: "Image file size cannot exceed 10MB",
              },
            ]),
          );
        }
        return next(
          new BadRequestError(
            "Only a single image file is allowed under field 'image'",
            [{ field: "image", message: "Invalid image upload request" }],
          ),
        );
      }

      if (err) {
        return next(err);
      }

      if (required && !req.file) {
        return next(
          new BadRequestError("Please select an image file to upload", [
            { field: "image", message: "Image file is required" },
          ]),
        );
      }

      if (req.file && req.body && typeof req.body === "object") {
        (req.body as Record<string, unknown>).imageUrl =
          `/uploads/events/${req.file.filename}`;
      }

      next();
    });
  };
}
