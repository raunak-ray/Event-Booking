"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bookings, type CreateBookingPayload } from "@/api/bookings.api";
import type { EventItem } from "@/api/events.api";
import { queryKeys } from "@/lib/query-keys";

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBookingPayload) =>
      bookings.createBooking(payload),
    onSuccess: (res) => {
      const booking = res.data.booking;
      const updateAvailableSeats = (event: EventItem | undefined) =>
        event
          ? { ...event, seatsAvailable: booking.event.seatsAvailable }
          : event;

      queryClient.setQueryData(
        queryKeys.publicEvents.detail(booking.event.eventCode),
        updateAvailableSeats,
      );

      // Mark related data stale without refetching the page we are leaving.
      queryClient.invalidateQueries({
        queryKey: queryKeys.publicEvents.all,
        refetchType: "none",
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.myBookings.all,
        refetchType: "none",
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.events.all,
        refetchType: "none",
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.bookings.all,
        refetchType: "none",
      });
    },
  });
}
