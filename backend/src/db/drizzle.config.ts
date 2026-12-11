import { defineConfig } from "drizzle-kit";
import { env } from "@/config/env";

const databaseUrl =
  env.NODE_ENV === "testing"
    ? (env.TEST_DATABASE_URL ?? env.DATABASE_URL)
    : env.DATABASE_URL;

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
  strict: true,
  verbose: true,
});
