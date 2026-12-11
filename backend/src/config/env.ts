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
});

function loadEnv() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error(z.prettifyError(result.error));
  }

  return result.data;
}

export const env = loadEnv();
