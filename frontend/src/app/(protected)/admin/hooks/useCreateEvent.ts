"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type CreateEventPayload, events } from "@/api/events.api";
import { queryKeys } from "@/lib/query-keys";

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateEventPayload) => events.createEvent(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.events.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.publicEvents.all,
        refetchType: "none",
      });
    },
  });
}
