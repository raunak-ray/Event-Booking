"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { events } from "@/api/events.api";

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => events.deleteEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "events"] });
      queryClient.invalidateQueries({ queryKey: ["public", "events"] });
    },
  });
}
