import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcrypt";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import app from "../src/app";
import { db } from "../src/config/database";
import { bookings, events, users } from "../src/db/schema/index";

const UPLOAD_DIR = path.resolve(process.cwd(), "uploads/events");

async function createAndLoginUser(role: "user" | "admin", email: string) {
  const passwordHash = await bcrypt.hash("Password123!", 10);
  await db.insert(users).values({
    name: role === "admin" ? "Admin User" : "Normal User",
    email,
    passwordHash,
    role,
  });

  const loginRes = await request(app).post("/api/auth/login").send({
    email,
    password: "Password123!",
  });

  return loginRes.body.data.token as string;
}

const futureIso = (daysAhead = 10) =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

const pastIso = (daysAgo = 5) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

describe("Events Admin API", () => {
  let adminToken: string;
  let userToken: string;
  const createdFiles: string[] = [];

  beforeEach(async () => {
    await db.delete(bookings);
    await db.delete(events);
    await db.delete(users);
    adminToken = await createAndLoginUser("admin", "admin@ticketry.io");
    userToken = await createAndLoginUser("user", "user@ticketry.io");
  });

  afterAll(async () => {
    await db.delete(bookings);
    await db.delete(events);
    await db.delete(users);
    for (const filePath of createdFiles) {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  });

  describe("RBAC & Auth Guards", () => {
    it("rejects unauthenticated requests to admin event endpoints with 401", async () => {
      const createRes = await request(app).post("/api/events").send({});
      expect(createRes.status).toBe(401);

      const listAdminRes = await request(app).get("/api/events/admin");
      expect(listAdminRes.status).toBe(401);

      const updateRes = await request(app).put("/api/events/1").send({});
      expect(updateRes.status).toBe(401);

      const deleteRes = await request(app).delete("/api/events/1");
      expect(deleteRes.status).toBe(401);

      const seatsRes = await request(app)
        .post("/api/events/1/add-seats")
        .send({ seats: 10 });
      expect(seatsRes.status).toBe(401);
    });

    it("rejects non-admin users with 403 Forbidden", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventCode: "EVT-100",
          name: "Rock Night",
          venue: "Mumbai Arena",
          category: "concert",
          dateTime: futureIso(),
          ticketPrice: 499,
          seatsAvailable: 100,
        });

      expect(res.status).toBe(403);
      expect(res.body.code).toBe("FORBIDDEN");
    });
  });

  describe("POST /api/events", () => {
    it("creates an event as admin, stores price in paise, and returns INR price", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: " evt-dss-26 ",
          name: "Design Systems Summit",
          description: "Annual UI engineering conference",
          venue: "Jio World Centre, Mumbai",
          category: "conference",
          dateTime: futureIso(14),
          ticketPrice: 1499.5,
          seatsAvailable: 120,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.event).toMatchObject({
        id: expect.any(Number),
        eventCode: "EVT-DSS-26",
        name: "Design Systems Summit",
        description: "Annual UI engineering conference",
        venue: "Jio World Centre, Mumbai",
        category: "conference",
        ticketPrice: 1499.5,
        totalSeats: 120,
        seatsAvailable: 120,
      });

      const [row] = await db.select().from(events);
      expect(row?.pricePaise).toBe(149950);
    });

    it("rejects duplicate eventCode with clear 409 Conflict message", async () => {
      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "EVT-DUP-1",
          name: "First Event",
          venue: "Delhi",
          category: "concert",
          dateTime: futureIso(),
          ticketPrice: 500,
          seatsAvailable: 50,
        });

      const dupRes = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "evt-dup-1",
          name: "Second Event",
          venue: "Pune",
          category: "concert",
          dateTime: futureIso(),
          ticketPrice: 600,
          seatsAvailable: 60,
        });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.code).toBe("CONFLICT");
      expect(dupRes.body.message).toMatch(/same code|already exists/i);
    });

    it("rejects invalid event fields with 400 and field errors", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "",
          name: "A",
          venue: "",
          category: "",
          dateTime: "not-a-date",
          ticketPrice: -10,
          seatsAvailable: -5,
        });

      expect(res.status).toBe(400);
      expect(res.body.code).toBe("BAD_REQUEST");
      expect(res.body.fields).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: "eventCode" }),
          expect.objectContaining({ field: "name" }),
          expect.objectContaining({ field: "venue" }),
          expect.objectContaining({ field: "ticketPrice" }),
          expect.objectContaining({ field: "seatsAvailable" }),
        ]),
      );
    });
  });

  describe("PUT /api/events/:id", () => {
    it("updates an event and rejects duplicate eventCode from another event", async () => {
      const first = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "EVT-ONE",
          name: "Event One",
          venue: "Bengaluru",
          category: "conference",
          dateTime: futureIso(5),
          ticketPrice: 999,
          seatsAvailable: 80,
        });

      const second = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "EVT-TWO",
          name: "Event Two",
          venue: "Hyderabad",
          category: "sports",
          dateTime: futureIso(8),
          ticketPrice: 799,
          seatsAvailable: 40,
        });

      const firstId = first.body.data.event.id as number;
      const secondId = second.body.data.event.id as number;

      // Updating own code to same value succeeds
      const updateOk = await request(app)
        .put(`/api/events/${firstId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "EVT-ONE",
          name: "Event One Updated",
          ticketPrice: 1200,
        });

      expect(updateOk.status).toBe(200);
      expect(updateOk.body.data.event.name).toBe("Event One Updated");
      expect(updateOk.body.data.event.ticketPrice).toBe(1200);

      // Colliding with another event's code returns 409
      const conflictRes = await request(app)
        .put(`/api/events/${secondId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "EVT-ONE",
        });

      expect(conflictRes.status).toBe(409);
      expect(conflictRes.body.code).toBe("CONFLICT");
      expect(conflictRes.body.message).toMatch(/same code|already exists/i);
    });

    it("returns 404 for unknown event ID and 400 for non-numeric ID", async () => {
      const badId = await request(app)
        .put("/api/events/abc")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "Updated" });
      expect(badId.status).toBe(400);

      const missing = await request(app)
        .put("/api/events/999999")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "Updated" });
      expect(missing.status).toBe(404);
    });
  });

  describe("POST /api/events/:id/add-seats & DELETE /api/events/:id", () => {
    it("atomically adds seats and validates positive whole numbers", async () => {
      const created = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "EVT-SEATS",
          name: "Jazz Evening",
          venue: "NCPA Mumbai",
          category: "concert",
          dateTime: futureIso(10),
          ticketPrice: 850,
          seatsAvailable: 20,
        });

      const eventId = created.body.data.event.id as number;

      const badSeats = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(badSeats.status).toBe(400);

      const addRes = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });
      expect(addRes.status).toBe(200);
      expect(addRes.body.data.event.seatsAvailable).toBe(70);
      expect(addRes.body.data.event.totalSeats).toBe(70);
    });

    it("deletes an event and returns 404 if already deleted", async () => {
      const created = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "EVT-DEL",
          name: "Temp Event",
          venue: "Chennai",
          category: "theatre",
          dateTime: futureIso(5),
          ticketPrice: 300,
          seatsAvailable: 30,
        });

      const eventId = created.body.data.event.id as number;

      const delRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);

      const againRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(againRes.status).toBe(404);
    });

    it("blocks deleting an event with existing bookings and returns 409 Conflict", async () => {
      const created = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "EVT-LOCKED",
          name: "Locked Event",
          venue: "Bengaluru",
          category: "conference",
          dateTime: futureIso(8),
          ticketPrice: 999,
          seatsAvailable: 40,
        });

      const eventId = created.body.data.event.id as number;

      await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId, quantity: 2 });

      const delRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(delRes.status).toBe(409);
      expect(delRes.body.code).toBe("CONFLICT");
      expect(delRes.body.message).toMatch(/booking/i);
    });
  });

  describe("GET /api/events & GET /api/events/admin (Page/Offset Pagination)", () => {
    beforeEach(async () => {
      const samples = [
        {
          eventCode: "EVT-PAST",
          name: "Past Gala",
          venue: "Kolkata",
          category: "theatre",
          dateTime: pastIso(3),
          ticketPrice: 400,
          seatsAvailable: 10,
        },
        {
          eventCode: "EVT-UP-1",
          name: "Indie Concert",
          venue: "Mumbai",
          category: "concert",
          dateTime: futureIso(2),
          ticketPrice: 750,
          seatsAvailable: 100,
        },
        {
          eventCode: "EVT-UP-2",
          name: "React Conf India",
          venue: "Bengaluru",
          category: "conference",
          dateTime: futureIso(4),
          ticketPrice: 1999,
          seatsAvailable: 200,
        },
        {
          eventCode: "EVT-UP-3",
          name: "Cricket Final Screening",
          venue: "Ahmedabad",
          category: "sports",
          dateTime: futureIso(6),
          ticketPrice: 350,
          seatsAvailable: 50,
        },
      ];

      for (const item of samples) {
        await request(app)
          .post("/api/events")
          .set("Authorization", `Bearer ${adminToken}`)
          .send(item);
      }
    });

    it("returns paginated upcoming events on GET /api/events (excluding past)", async () => {
      const page1 = await request(app).get("/api/events?page=1&limit=2");
      expect(page1.status).toBe(200);
      expect(page1.body.data.events).toHaveLength(2);
      expect(page1.body.data.categories).toEqual([
        "concert",
        "conference",
        "sports",
      ]);
      expect(page1.body.data.pagination).toEqual({
        page: 1,
        limit: 2,
        total: 3,
        totalPages: 2,
      });

      const page2 = await request(app).get("/api/events?page=2&limit=2");
      expect(page2.status).toBe(200);
      expect(page2.body.data.events).toHaveLength(1);
    });

    it("returns all events with search & category filters on GET /api/events/admin", async () => {
      const allAdmin = await request(app)
        .get("/api/events/admin?page=1&limit=10")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(allAdmin.status).toBe(200);
      expect(allAdmin.body.data.pagination.total).toBe(4);
      expect(allAdmin.body.data.categories).toEqual([
        "concert",
        "conference",
        "sports",
        "theatre",
      ]);

      const filtered = await request(app)
        .get("/api/events/admin?search=react&category=conference")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(filtered.status).toBe(200);
      expect(filtered.body.data.events).toHaveLength(1);
      expect(filtered.body.data.events[0].eventCode).toBe("EVT-UP-2");
      expect(filtered.body.data.categories).toEqual([
        "concert",
        "conference",
        "sports",
        "theatre",
      ]);
    });
  });

  describe("Event Image Upload (Server Disk, 10MB Limit, Image Types Only)", () => {
    it("uploads a valid PNG image on POST /api/events/upload and serves it statically", async () => {
      const pngBuffer = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        "base64",
      );

      const res = await request(app)
        .post("/api/events/upload")
        .set("Authorization", `Bearer ${adminToken}`)
        .attach("image", pngBuffer, {
          filename: "banner.png",
          contentType: "image/png",
        });

      expect(res.status).toBe(201);
      expect(res.body.data.imageUrl).toMatch(/^\/uploads\/events\/.+\.png$/);

      const filename = path.basename(res.body.data.imageUrl as string);
      createdFiles.push(path.join(UPLOAD_DIR, filename));

      const staticRes = await request(app).get(
        res.body.data.imageUrl as string,
      );
      expect(staticRes.status).toBe(200);
    });

    it("rejects non-image file types with 400 Bad Request", async () => {
      const res = await request(app)
        .post("/api/events/upload")
        .set("Authorization", `Bearer ${adminToken}`)
        .attach("image", Buffer.from("not an image"), {
          filename: "notes.txt",
          contentType: "text/plain",
        });

      expect(res.status).toBe(400);
      expect(res.body.code).toBe("BAD_REQUEST");
      expect(res.body.message).toMatch(/image/i);
    });

    it("rejects image files larger than 10MB with 400 Bad Request", async () => {
      const oversizedBuffer = Buffer.alloc(10 * 1024 * 1024 + 1024);

      const res = await request(app)
        .post("/api/events/upload")
        .set("Authorization", `Bearer ${adminToken}`)
        .attach("image", oversizedBuffer, {
          filename: "huge.png",
          contentType: "image/png",
        });

      expect(res.status).toBe(400);
      expect(res.body.code).toBe("BAD_REQUEST");
      expect(res.body.message).toMatch(/10MB/i);
    });
  });

  describe("Admin Overview Stats (GET /api/events/admin/stats)", () => {
    it("rejects unauthenticated requests with 401", async () => {
      const res = await request(app).get("/api/events/admin/stats");
      expect(res.status).toBe(401);
    });

    it("rejects non-admin users with 403 Forbidden", async () => {
      const res = await request(app)
        .get("/api/events/admin/stats")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(403);
      expect(res.body.code).toBe("FORBIDDEN");
    });

    it("returns zeroed stats when no events exist", async () => {
      const res = await request(app)
        .get("/api/events/admin/stats")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.stats).toEqual({
        totalEvents: 0,
        totalCategories: 0,
        upcomingEvents: 0,
        nextEventDate: null,
        totalBookings: 0,
        totalTicketsSold: 0,
      });
    });

    it("returns accurate totals, categories, upcoming count, next event date, and sold tickets", async () => {
      const nextDate = new Date(futureIso(3));
      const laterDate = new Date(futureIso(12));
      const oldDate = new Date(pastIso(4));

      await db.insert(events).values([
        {
          eventCode: "STAT-1",
          name: "Past Rock Show",
          venue: "Arena A",
          category: "Concert",
          dateTime: oldDate,
          pricePaise: 50000,
          totalSeats: 100,
          seatsAvailable: 90,
        },
        {
          eventCode: "STAT-2",
          name: "Upcoming Jazz Night",
          venue: "Arena B",
          category: "concert",
          dateTime: nextDate,
          pricePaise: 75000,
          totalSeats: 80,
          seatsAvailable: 75,
        },
        {
          eventCode: "STAT-3",
          name: "Tech Conf 2026",
          venue: "Hall C",
          category: "Conference",
          dateTime: laterDate,
          pricePaise: 120000,
          totalSeats: 200,
          seatsAvailable: 200,
        },
      ]);

      const statsRes = await request(app)
        .get("/api/events/admin/stats")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(statsRes.status).toBe(200);
      expect(statsRes.body.data.stats).toEqual({
        totalEvents: 3,
        totalCategories: 2,
        upcomingEvents: 2,
        nextEventDate: nextDate.toISOString(),
        totalBookings: 0,
        totalTicketsSold: 15,
      });
    });

    it("retrieves a single public event by eventCode and returns 404 for unknown codes", async () => {
      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "GET-BY-CODE",
          name: "Code Lookup Concert",
          venue: "Mumbai",
          category: "concert",
          dateTime: futureIso(5),
          ticketPrice: 750,
          seatsAvailable: 60,
        });

      const foundRes = await request(app).get("/api/events/get-by-code");
      expect(foundRes.status).toBe(200);
      expect(foundRes.body.data.event.eventCode).toBe("GET-BY-CODE");

      const missingRes = await request(app).get("/api/events/NO-SUCH-CODE");
      expect(missingRes.status).toBe(404);
      expect(missingRes.body.code).toBe("NOT_FOUND");
    });
  });
});
