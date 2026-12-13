"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { events, type UpdateEventPayload } from "@/api/events.api";
import { queryKeys } from "@/lib/query-keys";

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
    onSuccess: (res) => {
      const event = res.data.event;

      // The edit screen already has the new event; update it without a refetch.
      queryClient.setQueryData(
        queryKeys.admin.events.detail(event.eventCode),
        event,
      );
      queryClient.setQueryData(
        queryKeys.publicEvents.detail(event.eventCode),
        event,
      );

      queryClient.invalidateQueries({ queryKey: queryKeys.admin.events.lists });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.events.stats });
      queryClient.invalidateQueries({
        queryKey: queryKeys.publicEvents.all,
        refetchType: "none",
      });
    },
  });
}
