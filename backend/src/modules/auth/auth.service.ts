import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import type { UserRow } from "../../db/schema/index";
import { ConflictError, UnauthorizedError } from "../../utils/AppError";
import type { AuthRepository } from "./auth.repository";
import type { AuthResult, AuthTokenPayload, PublicUser } from "./auth.types";
import type { LoginInput, RegisterInput } from "./auth.validation";

const SALT_ROUNDS = 10;

/**
 * Business logic for user registration, credential verification, and JWT sessions.
 */
export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await this.authRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictError("An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const created = await this.authRepository.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    const user = this.toPublicUser(created);
    const token = this.signToken({
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
    return { user, token };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const existing = await this.authRepository.findByEmail(input.email);
    if (!existing) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const isMatch = await bcrypt.compare(input.password, existing.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const user = this.toPublicUser(existing);
    const token = this.signToken({
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
    return { user, token };
  }

  verifyToken(token: string): AuthTokenPayload {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET, {
        algorithms: ["HS256"],
      });

      if (typeof decoded !== "object" || decoded === null) {
        throw new UnauthorizedError("Invalid or expired authentication token");
      }

      const { sub, name, email, role } = decoded as {
        sub?: unknown;
        name?: unknown;
        email?: unknown;
        role?: unknown;
      };

      if (
        typeof sub !== "string" ||
        typeof name !== "string" ||
        typeof email !== "string" ||
        (role !== "user" && role !== "admin")
      ) {
        throw new UnauthorizedError("Invalid or expired authentication token");
      }

      return { sub, name, email, role };
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw error;
      }
      throw new UnauthorizedError("Invalid or expired authentication token");
    }
  }

  private signToken(payload: AuthTokenPayload): string {
    return jwt.sign(
      { name: payload.name, email: payload.email, role: payload.role },
      env.JWT_SECRET,
      {
        algorithm: "HS256",
        subject: payload.sub,
        expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
      },
    );
  }

  private toPublicUser(row: UserRow): PublicUser {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      createdAt: row.createdAt,
    };
  }
}
