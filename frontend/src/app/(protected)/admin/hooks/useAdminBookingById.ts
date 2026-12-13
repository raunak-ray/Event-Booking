"use client";

import { useQuery } from "@tanstack/react-query";
import {
  type BookingItem,
  type BookingUserSummary,
  bookings,
} from "@/api/bookings.api";
import { queryKeys } from "@/lib/query-keys";

export function useAdminBookingById(bookingId: number | null) {
  return useQuery<BookingItem & { user?: BookingUserSummary }>({
    queryKey: queryKeys.admin.bookings.detail(bookingId),
    enabled: bookingId !== null,
    queryFn: async () => {
      const res = await bookings.getBookingById(bookingId as number);
      return res.data.booking;
    },
  });
}
