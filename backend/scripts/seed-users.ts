import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { closeDatabase, db } from "../src/config/database";
import { users } from "../src/db/schema/index";

const SALT_ROUNDS = 10;

const SEED_ACCOUNTS = [
  {
    name: "Maya Lin (Admin)",
    email: "admin@ticketry.io",
    password: "AdminPass123!",
    role: "admin" as const,
  },
  {
    name: "Alex Rivera (User)",
    email: "user@ticketry.io",
    password: "UserPass123!",
    role: "user" as const,
  },
];

async function seedUsers(): Promise<void> {
  console.log("Seeding Ticketry development accounts...\n");

  for (const account of SEED_ACCOUNTS) {
    const [existing] = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(eq(users.email, account.email))
      .limit(1);

    if (existing) {
      console.log(
        `[EXISTS] ${account.role.toUpperCase()} | Email: ${account.email} | Password: ${account.password}`,
      );
      continue;
    }

    const passwordHash = await bcrypt.hash(account.password, SALT_ROUNDS);
    await db.insert(users).values({
      name: account.name,
      email: account.email,
      passwordHash,
      role: account.role,
    });

    console.log(
      `[CREATED] ${account.role.toUpperCase()} | Email: ${account.email} | Password: ${account.password}`,
    );
  }
}

try {
  await seedUsers();
} finally {
  await closeDatabase();
}
