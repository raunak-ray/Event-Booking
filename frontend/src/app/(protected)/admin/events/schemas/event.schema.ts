import { z } from "zod";

export const EVENT_CATEGORIES = [
  "concert",
  "conference",
  "sports",
  "theatre",
  "workshop",
  "exhibition",
  "festival",
  "comedy",
  "networking",
  "meetup",
  "seminar",
  "hackathon",
  "film",
  "dance",
  "charity",
  "art",
  "food & drink",
  "wellness",
  "gaming",
  "family",
] as const;

export const createEventSchema = z.object({
  eventCode: z
    .string()
    .trim()
    .min(1, "Event code is required")
    .max(50, "Event code cannot exceed 50 characters"),
  name: z
    .string()
    .trim()
    .min(2, "Event name must be at least 2 characters")
    .max(150, "Event name cannot exceed 150 characters"),
  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters")
    .optional(),
  venue: z
    .string()
    .trim()
    .min(2, "Venue must be at least 2 characters")
    .max(200, "Venue cannot exceed 200 characters"),
  category: z
    .string()
    .trim()
    .min(2, "Category must be at least 2 characters")
    .max(80, "Category cannot exceed 80 characters"),
  dateTime: z
    .string()
    .min(1, "Event date and time is required")
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "Enter a valid date and time",
    }),
  ticketPrice: z
    .number({ message: "Enter a valid ticket price" })
    .min(0, "Ticket price cannot be negative"),
  seatsAvailable: z
    .number({ message: "Enter a valid seat count" })
    .int("Seats available must be a whole number")
    .min(0, "Seats available cannot be negative"),
});

export type CreateEventFormValues = z.infer<typeof createEventSchema>;
