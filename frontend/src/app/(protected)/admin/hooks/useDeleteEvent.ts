"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { events } from "@/api/events.api";
import { queryKeys } from "@/lib/query-keys";

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => events.deleteEvent(id),
    onSuccess: (res) => {
      const event = res.data.event;

      // Mark detail caches stale without refetching the page we are leaving.
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.events.detail(event.eventCode),
        refetchType: "none",
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.publicEvents.detail(event.eventCode),
        refetchType: "none",
      });

      // An active events list refreshes once; stats refresh when visible.
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.events.lists });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.events.stats });
      queryClient.invalidateQueries({
        queryKey: queryKeys.publicEvents.all,
        refetchType: "none",
      });
    },
  });
}
