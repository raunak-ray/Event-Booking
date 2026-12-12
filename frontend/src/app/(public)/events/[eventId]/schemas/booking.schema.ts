import { z } from "zod";

export const createBookingFormSchema = z.object({
  quantity: z
    .number()
    .int("Ticket quantity must be a whole number")
    .min(1, "Book at least 1 ticket")
    .max(10, "You can book at most 10 tickets per transaction"),
  attendeeName: z
    .string()
    .trim()
    .min(2, "Please enter attendee full name (at least 2 characters)")
    .max(120, "Attendee name cannot exceed 120 characters"),
});

export type CreateBookingFormValues = z.infer<typeof createBookingFormSchema>;
