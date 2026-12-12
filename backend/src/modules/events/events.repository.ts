import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  ilike,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { db } from "../../config/database";
import { bookings, type EventRow, events } from "../../db/schema/index";
import { ConflictError } from "../../utils/AppError";
import type { AdminEventStats } from "./events.types";

export type CreateEventRecord = {
  eventCode: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  venue: string;
  category: string;
  dateTime: Date;
  pricePaise: number;
  totalSeats: number;
  seatsAvailable: number;
};

export type UpdateEventRecord = Partial<CreateEventRecord>;

export type ListEventsFilter = {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  onlyUpcoming: boolean;
};

function isPgUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const err = error as { code?: unknown; cause?: { code?: unknown } };
  return err.code === "23505" || err.cause?.code === "23505";
}

function isPgForeignKeyViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const err = error as { code?: unknown; cause?: { code?: unknown } };
  return err.code === "23503" || err.cause?.code === "23503";
}

/**
 * Data access layer for event persistence and seat updates.
 */
export class EventsRepository {
  async findById(id: number): Promise<EventRow | undefined> {
    const [event] = await db
      .select()
      .from(events)
      .where(eq(events.id, id))
      .limit(1);

    return event;
  }

  async findByCode(eventCode: string): Promise<EventRow | undefined> {
    const [event] = await db
      .select()
      .from(events)
      .where(eq(events.eventCode, eventCode))
      .limit(1);

    return event;
  }

  async findPaginated(
    filter: ListEventsFilter,
  ): Promise<{ rows: EventRow[]; categories: string[]; total: number }> {
    const conditions: SQL[] = [];
    const baseCondition = filter.onlyUpcoming
      ? gt(events.dateTime, new Date())
      : undefined;

    if (baseCondition) {
      conditions.push(baseCondition);
    }

    if (
      filter.category &&
      filter.category.length > 0 &&
      filter.category.toLowerCase() !== "all"
    ) {
      conditions.push(ilike(events.category, filter.category));
    }

    if (filter.search && filter.search.length > 0) {
      const pattern = `%${filter.search}%`;
      const searchCondition = or(
        ilike(events.name, pattern),
        ilike(events.eventCode, pattern),
        ilike(events.venue, pattern),
      );
      if (searchCondition) {
        conditions.push(searchCondition);
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (filter.page - 1) * filter.limit;

    const categoryExpr = sql<string>`lower(trim(${events.category}))`;

    const [countRow, rows, categoryRows] = await Promise.all([
      db.select({ total: count() }).from(events).where(whereClause),
      db
        .select()
        .from(events)
        .where(whereClause)
        .orderBy(
          filter.onlyUpcoming ? asc(events.dateTime) : desc(events.dateTime),
        )
        .limit(filter.limit)
        .offset(offset),
      db
        .selectDistinct({ category: categoryExpr })
        .from(events)
        .where(baseCondition)
        .orderBy(asc(categoryExpr)),
    ]);

    return {
      rows,
      categories: categoryRows
        .map((item) => item.category)
        .filter((value) => value.length > 0),
      total: Number(countRow[0]?.total ?? 0),
    };
  }

  async getAdminStats(): Promise<AdminEventStats> {
    const nowIso = new Date().toISOString();
    const [[row], [bookingRow]] = await Promise.all([
      db
        .select({
          totalEvents: count(),
          totalCategories: sql<number>`count(distinct lower(${events.category}))`,
          upcomingEvents: sql<number>`count(*) filter (where ${events.dateTime} > ${nowIso}::timestamptz)`,
          nextEventDate: sql<
            Date | string | null
          >`min(${events.dateTime}) filter (where ${events.dateTime} > ${nowIso}::timestamptz)`,
          totalTicketsSold: sql<number>`coalesce(sum(${events.totalSeats} - ${events.seatsAvailable}), 0)`,
        })
        .from(events),
      db
        .select({
          totalBookings: count(),
        })
        .from(bookings)
        .where(eq(bookings.status, "confirmed")),
    ]);

    const nextDate =
      row?.nextEventDate instanceof Date
        ? row.nextEventDate
        : row?.nextEventDate
          ? new Date(row.nextEventDate)
          : null;

    return {
      totalEvents: Number(row?.totalEvents ?? 0),
      totalCategories: Number(row?.totalCategories ?? 0),
      upcomingEvents: Number(row?.upcomingEvents ?? 0),
      nextEventDate: nextDate ? nextDate.toISOString() : null,
      totalBookings: Number(bookingRow?.totalBookings ?? 0),
      totalTicketsSold: Number(row?.totalTicketsSold ?? 0),
    };
  }

  async create(data: CreateEventRecord): Promise<EventRow> {
    try {
      const [created] = await db.insert(events).values(data).returning();
      if (!created) {
        throw new Error("Failed to create event record");
      }
      return created;
    } catch (error) {
      if (isPgUniqueViolation(error)) {
        throw new ConflictError(
          `An event with the same code '${data.eventCode}' already exists. Please change the event code and try again.`,
        );
      }
      throw error;
    }
  }

  async update(
    id: number,
    data: UpdateEventRecord,
  ): Promise<EventRow | undefined> {
    try {
      const [updated] = await db
        .update(events)
        .set(data)
        .where(eq(events.id, id))
        .returning();

      return updated;
    } catch (error) {
      if (isPgUniqueViolation(error)) {
        throw new ConflictError(
          `An event with the same code '${data.eventCode ?? ""}' already exists. Please change the event code and try again.`,
        );
      }
      throw error;
    }
  }

  async delete(id: number): Promise<EventRow | undefined> {
    const [existingBooking] = await db
      .select({ id: bookings.id })
      .from(bookings)
      .where(eq(bookings.eventId, id))
      .limit(1);

    if (existingBooking) {
      throw new ConflictError(
        "Cannot delete this event because bookings already exist for it.",
      );
    }

    try {
      const [deleted] = await db
        .delete(events)
        .where(eq(events.id, id))
        .returning();

      return deleted;
    } catch (error) {
      if (isPgForeignKeyViolation(error)) {
        throw new ConflictError(
          "Cannot delete this event because bookings already exist for it.",
        );
      }
      throw error;
    }
  }

  async addSeats(id: number, seats: number): Promise<EventRow | undefined> {
    const [updated] = await db
      .update(events)
      .set({
        seatsAvailable: sql`${events.seatsAvailable} + ${seats}`,
        totalSeats: sql`${events.totalSeats} + ${seats}`,
      })
      .where(eq(events.id, id))
      .returning();

    return updated;
  }
}
