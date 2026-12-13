import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number("PORT must be a valid number").default(3000),
  BASE_URL: z
    .url("BASE_URL must be a valid url")
    .default("http://localhost:3000"),
  NODE_ENV: z
    .enum(["development", "production", "testing"])
    .default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  TEST_DATABASE_URL: z.string().min(1).optional(),
  JWT_SECRET: z
    .string()
    .min(16, "JWT_SECRET must be at least 16 characters")
    .default("ticketry_dev_jwt_secret_change_me"),
  JWT_EXPIRES_IN: z.string().min(1).default("7d"),
  FRONTEND_ORIGIN: z
    .url("FRONTEND_ORIGIN must be a valid url")
    .default("http://localhost:3000"),
  COOKIE_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((val) => val === "true"),
  // Optional: image uploads use Cloudinary when NODE_ENV=production.
  CLOUDINARY_CLOUD_NAME: z.string().trim().optional(),
  CLOUDINARY_API_KEY: z.string().trim().optional(),
  CLOUDINARY_API_SECRET: z.string().trim().optional(),
});

function loadEnv() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error(z.prettifyError(result.error));
  }

  return result.data;
}

export const env = loadEnv();
