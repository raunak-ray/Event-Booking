"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { events } from "@/api/events.api";

export function useAddSeats() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, seats }: { id: number; seats: number }) =>
      events.addSeats(id, seats),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "events"] });
      queryClient.invalidateQueries({ queryKey: ["public", "events"] });
    },
  });
}
