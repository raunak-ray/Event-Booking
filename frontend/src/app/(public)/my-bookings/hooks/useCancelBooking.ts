"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bookings } from "@/api/bookings.api";

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: number) => bookings.cancelBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["public", "events"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "events"] });
    },
  });
}
