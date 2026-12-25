import { z } from "zod";
import { BOOKING_QUERY_STATUSES } from "./bookings.types";

export const bookingIdParamSchema = z.object({
  id: z.coerce
    .number("Invalid booking ID")
    .int("Invalid booking ID")
    .min(1, "Invalid booking ID"),
});

export const createBookingSchema = z.object({
  eventId: z.coerce
    .number("Event ID is required")
    .int("Invalid event ID")
    .min(1, "Invalid event ID"),
  quantity: z.coerce
    .number("Quantity is required")
    .int("Ticket quantity must be a whole number")
    .min(1, "Book at least 1 ticket")
    .max(10, "You can book at most 10 tickets per transaction"),
  attendeeName: z
    .string()
    .trim()
    .min(2, "Attendee name must be at least 2 characters")
    .max(120, "Attendee name cannot exceed 120 characters")
    .optional(),
});

export const listMyBookingsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(BOOKING_QUERY_STATUSES).default("all"),
  timeframe: z.enum(["all", "upcoming", "past"]).default("all"),
});

export const listAdminBookingsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  status: z.enum(BOOKING_QUERY_STATUSES).default("all"),
  eventId: z.coerce.number().int().min(1).optional(),
  eventCode: z
    .string()
    .trim()
    .transform((value) => value.toUpperCase())
    .optional(),
});

export type BookingIdParam = z.infer<typeof bookingIdParamSchema>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type ListMyBookingsQuery = z.infer<typeof listMyBookingsQuerySchema>;
export type ListAdminBookingsQuery = z.infer<
  typeof listAdminBookingsQuerySchema
>;
