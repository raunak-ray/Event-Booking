import crypto from "node:crypto";
import { ForbiddenError, NotFoundError } from "../../utils/AppError";
import type { UserRole } from "../auth/auth.types";
import type {
  BookingsRepository,
  BookingWithRelations,
} from "./bookings.repository";
import type { PaginatedBookingsResult, PublicBooking } from "./bookings.types";
import type {
  CreateBookingInput,
  ListAdminBookingsQuery,
  ListMyBookingsQuery,
} from "./bookings.validation";

const HOLD_DURATION_MS = 7 * 60 * 1000;

/**
 * Business logic for booking tickets, cancelling bookings, and retrieving booking history.
 */
export class BookingsService {
  constructor(private readonly bookingsRepository: BookingsRepository) {}

  async bookTickets(
    user: { id: string; name: string },
    input: CreateBookingInput,
  ): Promise<PublicBooking> {
    const attendeeName = input.attendeeName?.trim() || user.name;
    const bookingCode = `TKT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    const record = await this.bookingsRepository.createBookingAtomically({
      userId: user.id,
      eventId: input.eventId,
      attendeeName,
      quantity: input.quantity,
      bookingCode,
      holdExpiresAt: new Date(Date.now() + HOLD_DURATION_MS),
    });

    return this.toPublicBooking(record, false);
  }

  async listMyBookings(
    userId: string,
    query: ListMyBookingsQuery,
  ): Promise<PaginatedBookingsResult> {
    const { rows, total } = await this.bookingsRepository.findPaginated({
      page: query.page,
      limit: query.limit,
      userId,
      status: query.status,
      timeframe: query.timeframe,
    });

    return {
      bookings: rows.map((row) => this.toPublicBooking(row, false)),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
      },
    };
  }

  async listAdminBookings(
    query: ListAdminBookingsQuery,
  ): Promise<PaginatedBookingsResult> {
    const { rows, total } = await this.bookingsRepository.findPaginated({
      page: query.page,
      limit: query.limit,
      search: query.search,
      status: query.status,
      eventId: query.eventId,
      eventCode: query.eventCode,
    });

    return {
      bookings: rows.map((row) => this.toPublicBooking(row, true)),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
      },
    };
  }

  async getBookingById(
    bookingId: number,
    requester: { id: string; role: UserRole },
  ): Promise<PublicBooking> {
    const record = await this.bookingsRepository.findById(bookingId);
    if (!record) {
      throw new NotFoundError("Booking not found");
    }

    if (requester.role !== "admin" && record.booking.userId !== requester.id) {
      throw new ForbiddenError(
        "You do not have permission to view this booking",
      );
    }

    return this.toPublicBooking(record, requester.role === "admin");
  }

  async cancelBooking(
    bookingId: number,
    requester: { id: string; role: UserRole },
  ): Promise<PublicBooking> {
    const record = await this.bookingsRepository.cancelBookingAtomically(
      bookingId,
      requester,
    );

    return this.toPublicBooking(record, requester.role === "admin");
  }

  private toPublicBooking(
    record: BookingWithRelations,
    includeUser: boolean,
  ): PublicBooking {
    const { booking, event, user } = record;

    return {
      id: booking.id,
      bookingCode: booking.bookingCode,
      eventId: booking.eventId,
      userId: booking.userId,
      attendeeName: booking.attendeeName,
      quantity: booking.quantity,
      unitPrice: Number((booking.unitPricePaise / 100).toFixed(2)),
      totalPrice: Number((booking.totalPricePaise / 100).toFixed(2)),
      status: booking.status,
      holdExpiresAt: booking.holdExpiresAt
        ? booking.holdExpiresAt.toISOString()
        : null,
      cancelledAt: booking.cancelledAt
        ? booking.cancelledAt.toISOString()
        : null,
      createdAt: booking.createdAt.toISOString(),
      updatedAt: booking.updatedAt.toISOString(),
      event: {
        id: event.id,
        eventCode: event.eventCode,
        name: event.name,
        venue: event.venue,
        category: event.category,
        dateTime: event.dateTime.toISOString(),
        imageUrl: event.imageUrl,
        ticketPrice: Number((event.pricePaise / 100).toFixed(2)),
        seatsAvailable: event.seatsAvailable,
      },
      ...(includeUser ? { user } : {}),
    };
  }
}
