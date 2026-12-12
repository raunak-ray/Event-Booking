import {
  and,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  lte,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { db } from "../../config/database";
import {
  type BookingRow,
  bookings,
  type EventRow,
  events,
  users,
} from "../../db/schema/index";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "../../utils/AppError";
import type { UserRole } from "../auth/auth.types";
import type { BookingStatus, BookingUserSummary } from "./bookings.types";

export type BookingWithRelations = {
  booking: BookingRow;
  event: EventRow;
  user: BookingUserSummary;
};

export type CreateBookingParams = {
  userId: string;
  eventId: number;
  attendeeName: string;
  quantity: number;
  bookingCode: string;
};

export type ListBookingsFilter = {
  page: number;
  limit: number;
  userId?: string;
  status?: BookingStatus | "all";
  timeframe?: "all" | "upcoming" | "past";
  search?: string;
  eventId?: number;
  eventCode?: string;
};

/**
 * Data access layer for transactional ticket booking, cancellation, and queries.
 */
export class BookingsRepository {
  async createBookingAtomically(
    params: CreateBookingParams,
  ): Promise<BookingWithRelations> {
    return db.transaction(async (tx) => {
      const [event] = await tx
        .select()
        .from(events)
        .where(eq(events.id, params.eventId))
        .for("update")
        .limit(1);

      if (!event) {
        throw new NotFoundError("Event not found. It may have been deleted.");
      }

      if (event.dateTime <= new Date()) {
        throw new BadRequestError("Cannot book tickets for a past event");
      }

      if (event.seatsAvailable <= 0) {
        throw new ConflictError("Event is sold out");
      }

      if (event.seatsAvailable < params.quantity) {
        throw new ConflictError(
          `Only ${event.seatsAvailable} seat${event.seatsAvailable === 1 ? "" : "s"} available for this event`,
        );
      }

      const [updatedEvent] = await tx
        .update(events)
        .set({
          seatsAvailable: sql`${events.seatsAvailable} - ${params.quantity}`,
        })
        .where(
          and(
            eq(events.id, event.id),
            gte(events.seatsAvailable, params.quantity),
          ),
        )
        .returning();

      if (!updatedEvent) {
        throw new ConflictError("Insufficient seats available for this event");
      }

      const unitPricePaise = updatedEvent.pricePaise;
      const totalPricePaise = unitPricePaise * params.quantity;

      const [createdBooking] = await tx
        .insert(bookings)
        .values({
          bookingCode: params.bookingCode,
          userId: params.userId,
          eventId: updatedEvent.id,
          attendeeName: params.attendeeName,
          quantity: params.quantity,
          unitPricePaise,
          totalPricePaise,
          status: "confirmed",
        })
        .returning();

      if (!createdBooking) {
        throw new Error("Failed to create booking record");
      }

      const [user] = await tx
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
        })
        .from(users)
        .where(eq(users.id, params.userId))
        .limit(1);

      if (!user) {
        throw new NotFoundError("User account not found");
      }

      return {
        booking: createdBooking,
        event: updatedEvent,
        user,
      };
    });
  }

  async cancelBookingAtomically(
    bookingId: number,
    requester: { id: string; role: UserRole },
  ): Promise<BookingWithRelations> {
    return db.transaction(async (tx) => {
      const [booking] = await tx
        .select()
        .from(bookings)
        .where(eq(bookings.id, bookingId))
        .for("update")
        .limit(1);

      if (!booking) {
        throw new NotFoundError("Booking not found");
      }

      if (requester.role !== "admin" && booking.userId !== requester.id) {
        throw new ForbiddenError(
          "You do not have permission to cancel this booking",
        );
      }

      if (booking.status === "cancelled") {
        throw new ConflictError("Booking is already cancelled");
      }

      const [event] = await tx
        .select()
        .from(events)
        .where(eq(events.id, booking.eventId))
        .for("update")
        .limit(1);

      if (!event) {
        throw new NotFoundError("Associated event not found");
      }

      if (event.dateTime <= new Date()) {
        throw new BadRequestError("Cannot cancel a booking for a past event");
      }

      const [updatedBooking] = await tx
        .update(bookings)
        .set({
          status: "cancelled",
          cancelledAt: new Date(),
        })
        .where(eq(bookings.id, booking.id))
        .returning();

      if (!updatedBooking) {
        throw new NotFoundError("Booking not found");
      }

      const [updatedEvent] = await tx
        .update(events)
        .set({
          seatsAvailable: sql`${events.seatsAvailable} + ${booking.quantity}`,
        })
        .where(eq(events.id, event.id))
        .returning();

      if (!updatedEvent) {
        throw new NotFoundError("Associated event not found");
      }

      const [user] = await tx
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
        })
        .from(users)
        .where(eq(users.id, booking.userId))
        .limit(1);

      if (!user) {
        throw new NotFoundError("User account not found");
      }

      return {
        booking: updatedBooking,
        event: updatedEvent,
        user,
      };
    });
  }

  async findById(bookingId: number): Promise<BookingWithRelations | undefined> {
    const [row] = await db
      .select({
        booking: bookings,
        event: events,
        user: {
          id: users.id,
          name: users.name,
          email: users.email,
        },
      })
      .from(bookings)
      .innerJoin(events, eq(bookings.eventId, events.id))
      .innerJoin(users, eq(bookings.userId, users.id))
      .where(eq(bookings.id, bookingId))
      .limit(1);

    return row;
  }

  async findPaginated(
    filter: ListBookingsFilter,
  ): Promise<{ rows: BookingWithRelations[]; total: number }> {
    const conditions: SQL[] = [];

    if (filter.userId) {
      conditions.push(eq(bookings.userId, filter.userId));
    }

    if (filter.status && filter.status !== "all") {
      conditions.push(eq(bookings.status, filter.status));
    }

    if (filter.timeframe === "upcoming") {
      conditions.push(gt(events.dateTime, new Date()));
    } else if (filter.timeframe === "past") {
      conditions.push(lte(events.dateTime, new Date()));
    }

    if (filter.eventId) {
      conditions.push(eq(bookings.eventId, filter.eventId));
    }

    if (filter.eventCode) {
      conditions.push(eq(events.eventCode, filter.eventCode));
    }

    if (filter.search && filter.search.length > 0) {
      const pattern = `%${filter.search}%`;
      const searchCondition = or(
        ilike(bookings.bookingCode, pattern),
        ilike(bookings.attendeeName, pattern),
        ilike(users.name, pattern),
        ilike(users.email, pattern),
        ilike(events.name, pattern),
        ilike(events.eventCode, pattern),
      );
      if (searchCondition) {
        conditions.push(searchCondition);
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (filter.page - 1) * filter.limit;

    const [countRow, rows] = await Promise.all([
      db
        .select({ total: count() })
        .from(bookings)
        .innerJoin(events, eq(bookings.eventId, events.id))
        .innerJoin(users, eq(bookings.userId, users.id))
        .where(whereClause),
      db
        .select({
          booking: bookings,
          event: events,
          user: {
            id: users.id,
            name: users.name,
            email: users.email,
          },
        })
        .from(bookings)
        .innerJoin(events, eq(bookings.eventId, events.id))
        .innerJoin(users, eq(bookings.userId, users.id))
        .where(whereClause)
        .orderBy(desc(bookings.createdAt), desc(bookings.id))
        .limit(filter.limit)
        .offset(offset),
    ]);

    return {
      rows,
      total: Number(countRow[0]?.total ?? 0),
    };
  }
}
