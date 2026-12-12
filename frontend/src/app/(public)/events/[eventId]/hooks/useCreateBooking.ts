"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bookings, type CreateBookingPayload } from "@/api/bookings.api";

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBookingPayload) =>
      bookings.createBooking(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["public", "events"] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "events"] });
    },
  });
}
