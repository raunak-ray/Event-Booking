import type { Request, Response } from "express";
import { UnauthorizedError } from "../../utils/AppError";
import { logAction } from "../../utils/logger";
import { successResponse } from "../../utils/responseHelpers";
import type { BookingsService } from "./bookings.service";
import type {
  BookingIdParam,
  CreateBookingInput,
  ListAdminBookingsQuery,
  ListMyBookingsQuery,
} from "./bookings.validation";

function requireUser(req: Request) {
  if (!req.user) {
    throw new UnauthorizedError("Authentication required");
  }
  return req.user;
}

/**
 * HTTP handlers for ticket booking, cancellation, user history, and admin listing.
 */
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  create = async (req: Request, res: Response): Promise<Response> => {
    const user = requireUser(req);
    const input = req.body as CreateBookingInput;
    const booking = await this.bookingsService.bookTickets(
      { id: user.id, name: user.name },
      input,
    );

    logAction(
      user.id,
      "BOOKING_CREATE",
      `bookingId=${booking.id} eventId=${booking.eventId} quantity=${booking.quantity}`,
    );

    return successResponse(res, {
      statusCode: 201,
      message:
        booking.status === "confirmed"
          ? "Free tickets booked successfully"
          : "Tickets held for 7 minutes. Complete payment to confirm.",
      data: { booking },
    });
  };

  listMine = async (req: Request, res: Response): Promise<Response> => {
    const user = requireUser(req);
    const query = req.query as unknown as ListMyBookingsQuery;
    const data = await this.bookingsService.listMyBookings(user.id, query);

    return successResponse(res, {
      statusCode: 200,
      message: "Your bookings retrieved successfully",
      data,
    });
  };

  listAdmin = async (req: Request, res: Response): Promise<Response> => {
    const query = req.query as unknown as ListAdminBookingsQuery;
    const data = await this.bookingsService.listAdminBookings(query);

    return successResponse(res, {
      statusCode: 200,
      message: "Bookings retrieved successfully",
      data,
    });
  };

  getById = async (req: Request, res: Response): Promise<Response> => {
    const user = requireUser(req);
    const { id } = req.params as unknown as BookingIdParam;
    const booking = await this.bookingsService.getBookingById(id, {
      id: user.id,
      role: user.role,
    });

    return successResponse(res, {
      statusCode: 200,
      message: "Booking retrieved successfully",
      data: { booking },
    });
  };

  cancel = async (req: Request, res: Response): Promise<Response> => {
    const user = requireUser(req);
    const { id } = req.params as unknown as BookingIdParam;
    const booking = await this.bookingsService.cancelBooking(id, {
      id: user.id,
      role: user.role,
    });

    logAction(
      user.id,
      "BOOKING_CANCEL",
      `bookingId=${booking.id} eventId=${booking.eventId}`,
    );

    return successResponse(res, {
      statusCode: 200,
      message: "Booking cancelled successfully",
      data: { booking },
    });
  };
}
