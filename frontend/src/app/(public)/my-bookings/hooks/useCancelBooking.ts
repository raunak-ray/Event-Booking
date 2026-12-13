"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bookings } from "@/api/bookings.api";
import type { EventItem } from "@/api/events.api";
import { queryKeys } from "@/lib/query-keys";

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: number) => bookings.cancelBooking(bookingId),
    onSuccess: (res) => {
      const booking = res.data.booking;
      const updateAvailableSeats = (event: EventItem | undefined) =>
        event
          ? { ...event, seatsAvailable: booking.event.seatsAvailable }
          : event;

      // The detail dialog already has the updated booking in the response.
      queryClient.setQueryData(
        queryKeys.admin.bookings.detail(booking.id),
        booking,
      );

      // Keep cached event summaries accurate without triggering a refetch.
      queryClient.setQueryData(
        queryKeys.admin.events.detail(booking.event.eventCode),
        updateAvailableSeats,
      );
      queryClient.setQueryData(
        queryKeys.publicEvents.detail(booking.event.eventCode),
        updateAvailableSeats,
      );

      // Active booking lists need to reflect the cancellation immediately.
      queryClient.invalidateQueries({ queryKey: queryKeys.myBookings.lists });
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.bookings.lists,
      });

      // Stats are only refetched if currently visible (e.g. overview dialog).
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.events.stats });

      // Event seats changed, but these pages are usually not mounted here.
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.events.lists,
        refetchType: "none",
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.publicEvents.all,
        refetchType: "none",
      });
    },
  });
}
