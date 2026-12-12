"use client";

import { useQuery } from "@tanstack/react-query";
import {
  type BookingItem,
  type BookingUserSummary,
  bookings,
} from "@/api/bookings.api";

export const adminBookingDetailQueryKey = (bookingId: number | null) =>
  ["admin", "bookings", "detail", bookingId] as const;

export function useAdminBookingById(bookingId: number | null) {
  return useQuery<BookingItem & { user?: BookingUserSummary }>({
    queryKey: adminBookingDetailQueryKey(bookingId),
    enabled: bookingId !== null,
    queryFn: async () => {
      const res = await bookings.getBookingById(bookingId as number);
      return res.data.booking;
    },
  });
}
