import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import app from "../src/app";
import { db } from "../src/config/database";
import { bookings, events, users } from "../src/db/schema/index";
import { BookingsRepository } from "../src/modules/bookings/bookings.repository";

async function createAndLoginUser(
  role: "user" | "admin",
  email: string,
  name: string,
) {
  const passwordHash = await bcrypt.hash("Password123!", 10);
  const [createdUser] = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash,
      role,
    })
    .returning();

  const loginRes = await request(app).post("/api/auth/login").send({
    email,
    password: "Password123!",
  });

  return {
    userId: createdUser.id,
    token: loginRes.body.data.token as string,
  };
}

const futureDate = (daysAhead = 10) =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);

const pastDate = (daysAgo = 5) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

describe("Bookings Module API", () => {
  let adminToken: string;
  let userToken: string;
  let userId: string;
  let otherUserToken: string;

  beforeEach(async () => {
    await db.delete(bookings);
    await db.delete(events);
    await db.delete(users);

    const admin = await createAndLoginUser(
      "admin",
      "admin@ticketry.io",
      "Maya Lin",
    );
    const user = await createAndLoginUser(
      "user",
      "user@ticketry.io",
      "Aarav Sharma",
    );
    const otherUser = await createAndLoginUser(
      "user",
      "other@ticketry.io",
      "Elena Rostova",
    );

    adminToken = admin.token;
    userToken = user.token;
    userId = user.userId;
    otherUserToken = otherUser.token;
  });

  afterAll(async () => {
    await db.delete(bookings);
    await db.delete(events);
    await db.delete(users);
  });

  async function seedEvent(
    overrides: Partial<typeof events.$inferInsert> = {},
  ) {
    const [created] = await db
      .insert(events)
      .values({
        eventCode: overrides.eventCode ?? "CON-2026-01",
        name: overrides.name ?? "Blue Note Late Jazz Quartet",
        venue: overrides.venue ?? "Royal Opera House, Mumbai",
        category: overrides.category ?? "concert",
        dateTime: overrides.dateTime ?? futureDate(10),
        pricePaise: overrides.pricePaise ?? 149900,
        totalSeats: overrides.totalSeats ?? 50,
        seatsAvailable: overrides.seatsAvailable ?? 50,
      })
      .returning();

    return created;
  }

  describe("Auth & Validation Guards", () => {
    it("rejects unauthenticated requests across all booking endpoints with 401", async () => {
      const createRes = await request(app).post("/api/bookings").send({
        eventId: 1,
        quantity: 2,
      });
      expect(createRes.status).toBe(401);

      const myRes = await request(app).get("/api/bookings/me");
      expect(myRes.status).toBe(401);

      const detailRes = await request(app).get("/api/bookings/1");
      expect(detailRes.status).toBe(401);

      const cancelRes = await request(app).post("/api/bookings/1/cancel");
      expect(cancelRes.status).toBe(401);

      const adminRes = await request(app).get("/api/bookings/admin");
      expect(adminRes.status).toBe(401);
    });

    it("rejects invalid payloads on POST /api/bookings with 400 Bad Request", async () => {
      const res = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: 0,
          quantity: 11,
          attendeeName: "A",
        });

      expect(res.status).toBe(400);
      expect(res.body.code).toBe("BAD_REQUEST");
      expect(res.body.fields).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: "eventId" }),
          expect.objectContaining({ field: "quantity" }),
          expect.objectContaining({ field: "attendeeName" }),
        ]),
      );
    });
  });

  describe("POST /api/bookings", () => {
    it("creates a booking atomically, decrements seatsAvailable, and snapshots unit/total price", async () => {
      const event = await seedEvent({
        pricePaise: 149900,
        totalSeats: 20,
        seatsAvailable: 20,
      });

      const res = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event.id,
          quantity: 3,
          attendeeName: "  Aarav Sharma  ",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.booking).toMatchObject({
        id: expect.any(Number),
        bookingCode: expect.stringMatching(/^TKT-/),
        eventId: event.id,
        userId,
        attendeeName: "Aarav Sharma",
        quantity: 3,
        unitPrice: 1499,
        totalPrice: 4497,
        status: "payment_initiated",
        holdExpiresAt: expect.any(String),
        cancelledAt: null,
        event: {
          id: event.id,
          eventCode: "CON-2026-01",
          name: "Blue Note Late Jazz Quartet",
          seatsAvailable: 17,
        },
      });

      const updatedEvent = await db.query.events.findFirst({
        where: (table, { eq }) => eq(table.id, event.id),
      });
      expect(updatedEvent?.seatsAvailable).toBe(17);

      const bookingRecord = await db.query.bookings.findFirst({
        where: (table, { eq }) => eq(table.id, res.body.data.booking.id),
        with: {
          user: true,
          event: true,
        },
      });
      expect(bookingRecord?.unitPricePaise).toBe(149900);
      expect(bookingRecord?.totalPricePaise).toBe(449700);
      expect(bookingRecord?.user.email).toBe("user@ticketry.io");
      expect(bookingRecord?.event.eventCode).toBe("CON-2026-01");

      const holdDurationMs =
        new Date(res.body.data.booking.holdExpiresAt as string).getTime() -
        Date.now();
      expect(holdDurationMs).toBeGreaterThan(6 * 60 * 1000);
      expect(holdDurationMs).toBeLessThanOrEqual(7 * 60 * 1000);
    });

    it("falls back to authenticated user's name when attendeeName is omitted", async () => {
      const event = await seedEvent({ seatsAvailable: 10, totalSeats: 10 });

      const res = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event.id,
          quantity: 1,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.booking.attendeeName).toBe("Aarav Sharma");
    });

    it("returns 404 when event does not exist", async () => {
      const res = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: 999999,
          quantity: 2,
        });

      expect(res.status).toBe(404);
      expect(res.body.code).toBe("NOT_FOUND");
    });

    it("returns 400 when attempting to book a past event", async () => {
      const pastEvent = await seedEvent({
        eventCode: "PAST-2025-01",
        dateTime: pastDate(3),
        seatsAvailable: 15,
      });

      const res = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: pastEvent.id,
          quantity: 1,
        });

      expect(res.status).toBe(400);
      expect(res.body.code).toBe("BAD_REQUEST");
      expect(res.body.message).toMatch(/past event/i);
    });

    it("returns 409 Conflict when event is sold out or lacks requested seats", async () => {
      const lowSeatEvent = await seedEvent({
        eventCode: "LOW-2026-01",
        totalSeats: 10,
        seatsAvailable: 2,
      });

      const exceedRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: lowSeatEvent.id,
          quantity: 3,
        });

      expect(exceedRes.status).toBe(409);
      expect(exceedRes.body.code).toBe("CONFLICT");
      expect(exceedRes.body.message).toMatch(/2 seat/i);

      const soldOutEvent = await seedEvent({
        eventCode: "SOLD-2026-01",
        totalSeats: 10,
        seatsAvailable: 0,
      });

      const soldOutRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: soldOutEvent.id,
          quantity: 1,
        });

      expect(soldOutRes.status).toBe(409);
      expect(soldOutRes.body.code).toBe("CONFLICT");
      expect(soldOutRes.body.message).toMatch(/sold out/i);
    });

    it("prevents overselling under concurrent booking requests", async () => {
      const scarceEvent = await seedEvent({
        eventCode: "RACE-2026-01",
        totalSeats: 5,
        seatsAvailable: 5,
      });

      const [firstRes, secondRes] = await Promise.all([
        request(app)
          .post("/api/bookings")
          .set("Authorization", `Bearer ${userToken}`)
          .send({ eventId: scarceEvent.id, quantity: 3 }),
        request(app)
          .post("/api/bookings")
          .set("Authorization", `Bearer ${otherUserToken}`)
          .send({ eventId: scarceEvent.id, quantity: 3 }),
      ]);

      const statuses = [firstRes.status, secondRes.status].sort();
      expect(statuses).toEqual([201, 409]);

      const updatedEvent = await db.query.events.findFirst({
        where: (table, { eq }) => eq(table.id, scarceEvent.id),
      });
      expect(updatedEvent?.seatsAvailable).toBe(2);
    });

    it("allows only one customer to claim the last available seat", async () => {
      const lastSeatEvent = await seedEvent({
        eventCode: "LAST-2026-01",
        totalSeats: 1,
        seatsAvailable: 1,
      });

      const [firstRes, secondRes] = await Promise.all([
        request(app)
          .post("/api/bookings")
          .set("Authorization", `Bearer ${userToken}`)
          .send({ eventId: lastSeatEvent.id, quantity: 1 }),
        request(app)
          .post("/api/bookings")
          .set("Authorization", `Bearer ${otherUserToken}`)
          .send({ eventId: lastSeatEvent.id, quantity: 1 }),
      ]);

      const statuses = [firstRes.status, secondRes.status].sort();
      expect(statuses).toEqual([201, 409]);

      const successfulRes = [firstRes, secondRes].find(
        (res) => res.status === 201,
      );
      expect(successfulRes?.body.data.booking).toMatchObject({
        eventId: lastSeatEvent.id,
        quantity: 1,
        status: "payment_initiated",
        holdExpiresAt: expect.any(String),
      });

      const bookingRows = await db.query.bookings.findMany({
        where: (table, { eq }) => eq(table.eventId, lastSeatEvent.id),
      });
      expect(bookingRows).toHaveLength(1);
      expect(bookingRows[0]?.quantity).toBe(1);

      const updatedEvent = await db.query.events.findFirst({
        where: (table, { eq }) => eq(table.id, lastSeatEvent.id),
      });
      expect(updatedEvent?.seatsAvailable).toBe(0);
    });
  });

  describe("GET /api/bookings/me & GET /api/bookings/:id", () => {
    it("returns paginated bookings belonging only to the authenticated user", async () => {
      const eventA = await seedEvent({ eventCode: "USR-2026-01" });
      const eventB = await seedEvent({
        eventCode: "USR-2026-02",
        name: "Design Systems Summit",
      });

      await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId: eventA.id, quantity: 1 });

      await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId: eventB.id, quantity: 2 });

      await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${otherUserToken}`)
        .send({ eventId: eventA.id, quantity: 1 });

      const res = await request(app)
        .get("/api/bookings/me?page=1&limit=10")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1,
      });
      expect(res.body.data.bookings).toHaveLength(2);
      expect(
        res.body.data.bookings.every(
          (item: { userId: string }) => item.userId === userId,
        ),
      ).toBe(true);
    });

    it("forbids viewing another user's booking by ID while allowing owner and admin", async () => {
      const event = await seedEvent({ eventCode: "OWN-2026-01" });

      const createRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId: event.id, quantity: 2 });

      const bookingId = createRes.body.data.booking.id as number;

      const otherRes = await request(app)
        .get(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${otherUserToken}`);
      expect(otherRes.status).toBe(403);
      expect(otherRes.body.code).toBe("FORBIDDEN");

      const ownerRes = await request(app)
        .get(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(ownerRes.status).toBe(200);
      expect(ownerRes.body.data.booking.id).toBe(bookingId);

      const adminRes = await request(app)
        .get(`/api/bookings/${bookingId}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(adminRes.status).toBe(200);
      expect(adminRes.body.data.booking.id).toBe(bookingId);
    });
  });

  describe("POST /api/bookings/:id/cancel", () => {
    it("cancels an upcoming booking and restores event seatsAvailable atomically", async () => {
      const event = await seedEvent({
        eventCode: "CAN-2026-01",
        totalSeats: 20,
        seatsAvailable: 20,
        pricePaise: 0,
      });

      const createRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId: event.id, quantity: 4 });
      const bookingId = createRes.body.data.booking.id as number;

      const forbiddenCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${otherUserToken}`);
      expect(forbiddenCancel.status).toBe(403);

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.data.booking).toMatchObject({
        id: bookingId,
        status: "cancelled",
        cancelledAt: expect.any(String),
        event: {
          seatsAvailable: 20,
        },
      });

      const repeatRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(repeatRes.status).toBe(409);
      expect(repeatRes.body.code).toBe("CONFLICT");

      const restoredEvent = await db.query.events.findFirst({
        where: (table, { eq }) => eq(table.id, event.id),
      });
      expect(restoredEvent?.seatsAvailable).toBe(20);
    });

    it("rejects cancelling an unpaid hold with 409 Conflict", async () => {
      const event = await seedEvent({
        eventCode: "HOLD-2026-01",
        totalSeats: 10,
        seatsAvailable: 10,
        pricePaise: 50000,
      });

      const createRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId: event.id, quantity: 2 });

      const cancelRes = await request(app)
        .post(`/api/bookings/${createRes.body.data.booking.id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(409);
      expect(cancelRes.body.code).toBe("CONFLICT");
    });

    it("rejects cancellation for past events with 400 Bad Request", async () => {
      const pastEvent = await seedEvent({
        eventCode: "OLD-2025-01",
        dateTime: pastDate(2),
        totalSeats: 20,
        seatsAvailable: 18,
      });

      const [pastBooking] = await db
        .insert(bookings)
        .values({
          bookingCode: "TKT-PAST0001",
          userId,
          eventId: pastEvent.id,
          attendeeName: "Aarav Sharma",
          quantity: 2,
          unitPricePaise: 149900,
          totalPricePaise: 299800,
          status: "confirmed",
        })
        .returning();

      const res = await request(app)
        .post(`/api/bookings/${pastBooking.id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.code).toBe("BAD_REQUEST");
      expect(res.body.message).toMatch(/past event/i);
    });
  });

  describe("Hold expiry", () => {
    it("expires a due hold, restores seats once, and shows it under expired and payment-pending filters", async () => {
      const repository = new BookingsRepository();
      const event = await seedEvent({
        eventCode: "EXP-2026-01",
        totalSeats: 10,
        seatsAvailable: 10,
        pricePaise: 50000,
      });

      const createRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId: event.id, quantity: 3 });

      const bookingId = createRes.body.data.booking.id as number;

      const pendingRes = await request(app)
        .get("/api/bookings/me?status=payment_pending")
        .set("Authorization", `Bearer ${userToken}`);
      expect(pendingRes.status).toBe(200);
      expect(pendingRes.body.data.bookings).toHaveLength(1);

      await db
        .update(bookings)
        .set({ holdExpiresAt: new Date(Date.now() - 1000) })
        .where(eq(bookings.id, bookingId));

      const now = new Date();
      const dueIds = await repository.findExpiredHoldIds(now);
      expect(dueIds).toContain(bookingId);

      const expired = await repository.expireHoldAtomically(bookingId, now);
      expect(expired).toMatchObject({
        bookingId,
        eventId: event.id,
        quantity: 3,
        seatsAvailable: 10,
      });

      const secondAttempt = await repository.expireHoldAtomically(
        bookingId,
        now,
      );
      expect(secondAttempt).toBeNull();

      const bookingRecord = await db.query.bookings.findFirst({
        where: (table, { eq: equals }) => equals(table.id, bookingId),
      });
      expect(bookingRecord?.status).toBe("expired");

      const restoredEvent = await db.query.events.findFirst({
        where: (table, { eq: equals }) => equals(table.id, event.id),
      });
      expect(restoredEvent?.seatsAvailable).toBe(10);

      const expiredRes = await request(app)
        .get("/api/bookings/me?status=expired")
        .set("Authorization", `Bearer ${userToken}`);
      expect(expiredRes.status).toBe(200);
      expect(expiredRes.body.data.bookings[0].status).toBe("expired");

      const noPendingRes = await request(app)
        .get("/api/bookings/me?status=payment_pending")
        .set("Authorization", `Bearer ${userToken}`);
      expect(noPendingRes.body.data.bookings).toHaveLength(0);
    });
  });

  describe("GET /api/bookings/admin & Admin Stats Integration", () => {
    it("rejects non-admin users on GET /api/bookings/admin with 403", async () => {
      const res = await request(app)
        .get("/api/bookings/admin")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(403);
      expect(res.body.code).toBe("FORBIDDEN");
    });

    it("lists all bookings for admins with user details and eventCode/search filters, and updates admin stats", async () => {
      const eventA = await seedEvent({
        eventCode: "ADM-2026-01",
        name: "Applied AI Lab",
        totalSeats: 30,
        seatsAvailable: 30,
        pricePaise: 0,
      });
      const eventB = await seedEvent({
        eventCode: "ADM-2026-02",
        name: "Jazz Quartet",
        totalSeats: 40,
        seatsAvailable: 40,
        pricePaise: 0,
      });

      await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId: eventA.id, quantity: 2 });

      const secondBookingRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${otherUserToken}`)
        .send({ eventId: eventB.id, quantity: 3 });

      const allRes = await request(app)
        .get("/api/bookings/admin?page=1&limit=10")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(allRes.status).toBe(200);
      expect(allRes.body.data.pagination.total).toBe(2);
      expect(allRes.body.data.bookings[0]).toMatchObject({
        user: {
          name: expect.any(String),
          email: expect.any(String),
        },
        event: {
          eventCode: expect.any(String),
        },
      });

      const byCodeRes = await request(app)
        .get("/api/bookings/admin?eventCode=ADM-2026-01")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(byCodeRes.status).toBe(200);
      expect(byCodeRes.body.data.bookings).toHaveLength(1);
      expect(byCodeRes.body.data.bookings[0].event.eventCode).toBe(
        "ADM-2026-01",
      );

      // Cancel second booking and confirm stats reflect active confirmed bookings only
      await request(app)
        .post(`/api/bookings/${secondBookingRes.body.data.booking.id}/cancel`)
        .set("Authorization", `Bearer ${otherUserToken}`);

      const statsRes = await request(app)
        .get("/api/events/admin/stats")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(statsRes.status).toBe(200);
      expect(statsRes.body.data.stats.totalBookings).toBe(1);
      expect(statsRes.body.data.stats.totalTicketsSold).toBe(2);
    });
  });
});
