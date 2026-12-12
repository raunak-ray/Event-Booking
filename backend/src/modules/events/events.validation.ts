import { z } from "zod";

export const eventIdParamSchema = z.object({
  id: z.coerce
    .number("Invalid event ID")
    .int("Invalid event ID")
    .min(1, "Invalid event ID"),
});

export const eventCodeParamSchema = z.object({
  eventCode: z
    .string("Event code is required")
    .trim()
    .min(1, "Event code is required")
    .max(50, "Event code cannot exceed 50 characters")
    .transform((value) => value.toUpperCase()),
});

export const listEventsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
});

export const createEventSchema = z.object({
  eventCode: z
    .string("Event code is required")
    .trim()
    .min(1, "Event code is required")
    .max(50, "Event code cannot exceed 50 characters")
    .transform((value) => value.toUpperCase()),
  name: z
    .string("Event name is required")
    .trim()
    .min(2, "Event name must be at least 2 characters")
    .max(150, "Event name cannot exceed 150 characters"),
  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters")
    .optional()
    .nullable(),
  imageUrl: z
    .string()
    .trim()
    .max(500, "Image URL cannot exceed 500 characters")
    .optional()
    .nullable(),
  venue: z
    .string("Venue is required")
    .trim()
    .min(2, "Venue must be at least 2 characters")
    .max(200, "Venue cannot exceed 200 characters"),
  category: z
    .string("Category is required")
    .trim()
    .min(2, "Category must be at least 2 characters")
    .max(80, "Category cannot exceed 80 characters"),
  dateTime: z.coerce.date("Enter a valid event date and time"),
  ticketPrice: z.coerce
    .number("Ticket price must be a valid number")
    .min(0, "Ticket price cannot be negative"),
  seatsAvailable: z.coerce
    .number("Seats available must be a valid number")
    .int("Seats available must be a whole number")
    .min(0, "Seats available cannot be negative"),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

export const addSeatsSchema = z.object({
  seats: z.coerce
    .number("Seats must be a valid number")
    .int("Seats must be a whole number")
    .min(1, "Seats to add must be at least 1"),
});

export type EventIdParam = z.infer<typeof eventIdParamSchema>;
export type EventCodeParam = z.infer<typeof eventCodeParamSchema>;
export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
