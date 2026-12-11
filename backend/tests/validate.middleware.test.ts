import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import errorMiddleware from "../src/middleware/error.middleware";
import { validate } from "../src/middleware/validate.middleware";

function createValidationTestApp() {
  const app = express();
  app.use(express.json());

  const bodySchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    count: z.coerce.number().int().min(1),
  });

  const querySchema = z.object({
    q: z.string().trim().min(1).optional(),
    page: z.coerce.number().int().min(1).default(1),
  });

  const paramsSchema = z.object({
    id: z.uuid("Invalid ID format"),
  });

  app.post("/test-body", validate(bodySchema), (req, res) => {
    res.status(200).json({ success: true, data: req.body });
  });

  app.get("/test-query", validate(querySchema, "query"), (req, res) => {
    res.status(200).json({ success: true, data: req.query });
  });

  app.get("/test-params/:id", validate(paramsSchema, "params"), (req, res) => {
    res.status(200).json({ success: true, data: req.params });
  });

  app.use(errorMiddleware);
  return app;
}

describe("validate middleware", () => {
  const app = createValidationTestApp();

  it("defaults to validating req.body and trims/coerces valid values", async () => {
    const res = await request(app)
      .post("/test-body")
      .send({ name: "  Maya Lin  ", count: "3", extra: "ignored" });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ name: "Maya Lin", count: 3 });
  });

  it("returns 400 with field errors when req.body is invalid", async () => {
    const res = await request(app)
      .post("/test-body")
      .send({ name: "A", count: 0 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe("BAD_REQUEST");
    expect(res.body.message).toBe("Validation failed");
    expect(res.body.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          field: "name",
          message: "Name must be at least 2 characters",
        }),
        expect.objectContaining({ field: "count" }),
      ]),
    );
  });

  it("replaces Express 5 read-only req.query using Object.defineProperty", async () => {
    const res = await request(app).get("/test-query?q=%20concert%20&page=2");

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ q: "concert", page: 2 });
  });

  it("returns 400 when req.query fails schema validation", async () => {
    const res = await request(app).get("/test-query?page=0");

    expect(res.status).toBe(400);
    expect(res.body.code).toBe("BAD_REQUEST");
    expect(res.body.fields[0].field).toBe("page");
  });

  it("validates req.params and rejects invalid values", async () => {
    const badRes = await request(app).get("/test-params/not-a-uuid");
    expect(badRes.status).toBe(400);
    expect(badRes.body.fields[0]).toEqual({
      field: "id",
      message: "Invalid ID format",
    });

    const id = "550e8400-e29b-41d4-a716-446655440000";
    const okRes = await request(app).get(`/test-params/${id}`);
    expect(okRes.status).toBe(200);
    expect(okRes.body.data).toEqual({ id });
  });
});
