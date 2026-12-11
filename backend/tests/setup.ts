import { migrate } from "drizzle-orm/node-postgres/migrator";
import { afterAll, beforeAll } from "vitest";
import { closeDatabase, db } from "../src/config/database";

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "./src/db/migrations" });
});

afterAll(async () => {
  await closeDatabase();
});
