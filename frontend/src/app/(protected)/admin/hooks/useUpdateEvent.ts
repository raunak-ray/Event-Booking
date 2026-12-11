"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { events, type UpdateEventPayload } from "@/api/events.api";

export function useUpdateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateEventPayload;
    }) => events.updateEvent(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "events"] });
    },
  });
}
