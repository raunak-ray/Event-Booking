"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type CreateEventPayload, events } from "@/api/events.api";

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateEventPayload) => events.createEvent(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "events"] });
    },
  });
}
