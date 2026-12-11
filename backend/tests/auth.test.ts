import bcrypt from "bcrypt";
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../src/app";
import { db } from "../src/config/database";
import { users } from "../src/db/schema/index";
import errorMiddleware from "../src/middleware/error.middleware";
import { authMiddleware } from "../src/modules/auth/auth.middleware";

describe("Auth Module API", () => {
  beforeEach(async () => {
    await db.delete(users);
  });

  describe("POST /api/auth/register", () => {
    it("registers a new user, hashes password, returns JWT and sets HttpOnly cookie", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Maya Lin",
        email: "  Maya@Example.com ",
        password: "Password123!",
        role: "admin", // Must be ignored — public registration always creates 'user'
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user).toEqual({
        id: expect.any(String),
        name: "Maya Lin",
        email: "maya@example.com",
        role: "user",
        createdAt: expect.any(String),
      });
      expect(res.body.data.user.passwordHash).toBeUndefined();

      const cookies = res.headers["set-cookie"] as unknown as string[];
      expect(cookies).toBeDefined();
      expect(cookies.some((c) => c.startsWith("ticketry_session="))).toBe(true);
      expect(cookies.some((c) => c.includes("HttpOnly"))).toBe(true);
    });

    it("rejects duplicate email with 409 Conflict", async () => {
      await request(app).post("/api/auth/register").send({
        name: "Maya Lin",
        email: "maya@example.com",
        password: "Password123!",
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "Other Maya",
        email: "MAYA@example.com",
        password: "Password123!",
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe("CONFLICT");
      expect(res.body.message).toBe(
        "An account with this email already exists",
      );
    });

    it("rejects invalid registration fields with 400 and field errors", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "M",
        email: "not-an-email",
        password: "short",
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe("BAD_REQUEST");
      expect(res.body.fields).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: "name" }),
          expect.objectContaining({ field: "email" }),
          expect.objectContaining({ field: "password" }),
        ]),
      );
    });

    it("rejects password missing uppercase, number, or special character", async () => {
      const noUpper = await request(app).post("/api/auth/register").send({
        name: "Maya Lin",
        email: "maya1@example.com",
        password: "password1!",
      });
      expect(noUpper.status).toBe(400);
      expect(noUpper.body.fields).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "password",
            message: "Password must contain at least one uppercase letter",
          }),
        ]),
      );

      const noNumber = await request(app).post("/api/auth/register").send({
        name: "Maya Lin",
        email: "maya2@example.com",
        password: "Password!",
      });
      expect(noNumber.status).toBe(400);
      expect(noNumber.body.fields).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "password",
            message: "Password must contain at least one number",
          }),
        ]),
      );

      const noSpecial = await request(app).post("/api/auth/register").send({
        name: "Maya Lin",
        email: "maya3@example.com",
        password: "Password1",
      });
      expect(noSpecial.status).toBe(400);
      expect(noSpecial.body.fields).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "password",
            message: "Password must contain at least one special character",
          }),
        ]),
      );
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      const passwordHash = await bcrypt.hash("Password123!", 10);
      await db.insert(users).values({
        name: "Maya Lin",
        email: "maya@example.com",
        passwordHash,
        role: "user",
      });
    });

    it("logs in with valid credentials and returns JWT + HttpOnly cookie", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "MAYA@example.com",
        password: "Password123!",
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user.email).toBe("maya@example.com");
      expect(res.body.data.user.passwordHash).toBeUndefined();

      const cookies = res.headers["set-cookie"] as unknown as string[];
      expect(cookies.some((c) => c.startsWith("ticketry_session="))).toBe(true);
    });

    it("rejects wrong password with 401 Unauthorized", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "maya@example.com",
        password: "WrongPassword!",
      });

      expect(res.status).toBe(401);
      expect(res.body.code).toBe("UNAUTHORIZED");
      expect(res.body.message).toBe("Invalid email or password");
    });

    it("rejects unknown email with 401 Unauthorized", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "nobody@example.com",
        password: "Password123!",
      });

      expect(res.status).toBe(401);
      expect(res.body.code).toBe("UNAUTHORIZED");
      expect(res.body.message).toBe("Invalid email or password");
    });
  });

  describe("GET /api/auth/me, POST /api/auth/logout & RBAC middleware", () => {
    it("authenticates via Bearer token and via HttpOnly cookie", async () => {
      const regRes = await request(app).post("/api/auth/register").send({
        name: "Maya Lin",
        email: "maya@example.com",
        password: "Password123!",
      });

      const token = regRes.body.data.token as string;
      const cookieHeader = regRes.headers["set-cookie"];

      const bearerRes = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);
      expect(bearerRes.status).toBe(200);
      expect(bearerRes.body.data.user.email).toBe("maya@example.com");

      const cookieRes = await request(app)
        .get("/api/auth/me")
        .set("Cookie", cookieHeader);
      expect(cookieRes.status).toBe(200);
      expect(cookieRes.body.data.user.email).toBe("maya@example.com");
    });

    it("rejects missing or invalid tokens with 401", async () => {
      const missingRes = await request(app).get("/api/auth/me");
      expect(missingRes.status).toBe(401);
      expect(missingRes.body.message).toBe("Authentication required");

      const invalidRes = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid.jwt.token");
      expect(invalidRes.status).toBe(401);
      expect(invalidRes.body.message).toBe(
        "Invalid or expired authentication token",
      );
    });

    it("clears the session cookie on POST /api/auth/logout", async () => {
      const res = await request(app).post("/api/auth/logout");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      const cookies = res.headers["set-cookie"] as unknown as string[];
      expect(
        cookies.some(
          (c) =>
            c.startsWith("ticketry_session=;") ||
            c.includes("Expires=Thu, 01 Jan 1970"),
        ),
      ).toBe(true);
    });

    it("enforces requireRole('admin') returning 403 for normal users and 200 for admins", async () => {
      const rbacApp = express();
      rbacApp.get(
        "/admin-only",
        authMiddleware.authenticate,
        authMiddleware.requireRole("admin"),
        (_req, res) => {
          res.status(200).json({ ok: true });
        },
      );
      rbacApp.use(errorMiddleware);

      // Register normal user
      const userRes = await request(app).post("/api/auth/register").send({
        name: "Regular User",
        email: "user@example.com",
        password: "Password123!",
      });

      const forbiddenRes = await request(rbacApp)
        .get("/admin-only")
        .set("Authorization", `Bearer ${userRes.body.data.token}`);
      expect(forbiddenRes.status).toBe(403);
      expect(forbiddenRes.body.code).toBe("FORBIDDEN");

      // Insert admin and log in
      const passwordHash = await bcrypt.hash("AdminPass123!", 10);
      await db.insert(users).values({
        name: "Admin User",
        email: "admin@example.com",
        passwordHash,
        role: "admin",
      });

      const adminLoginRes = await request(app).post("/api/auth/login").send({
        email: "admin@example.com",
        password: "AdminPass123!",
      });

      const allowedRes = await request(rbacApp)
        .get("/admin-only")
        .set("Authorization", `Bearer ${adminLoginRes.body.data.token}`);
      expect(allowedRes.status).toBe(200);
      expect(allowedRes.body).toEqual({ ok: true });
    });
  });
});
