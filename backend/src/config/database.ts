import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../db/schema/index";
import { env } from "./env";

const connectionString =
  env.NODE_ENV === "testing"
    ? (env.TEST_DATABASE_URL ?? env.DATABASE_URL)
    : env.DATABASE_URL;

export const pool = new Pool({
  connectionString,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

export const db = drizzle(pool, { schema });

export async function closeDatabase(): Promise<void> {
  await pool.end();
}
