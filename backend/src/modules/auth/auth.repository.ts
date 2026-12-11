import { eq } from "drizzle-orm";
import { db } from "../../config/database";
import { type UserRow, users } from "../../db/schema/index";

export type CreateUserRecord = {
  name: string;
  email: string;
  passwordHash: string;
};

/**
 * Data access layer for user persistence.
 */
export class AuthRepository {
  async findByEmail(email: string): Promise<UserRow | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return user;
  }

  async findById(id: string): Promise<UserRow | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return user;
  }

  async createUser(data: CreateUserRecord): Promise<UserRow> {
    const [created] = await db
      .insert(users)
      .values({
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
      })
      .returning();

    if (!created) {
      throw new Error("Failed to create user record");
    }

    return created;
  }
}
