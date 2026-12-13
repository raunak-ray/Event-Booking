"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { events } from "@/api/events.api";
import { queryKeys } from "@/lib/query-keys";

export function useAddSeats() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, seats }: { id: number; seats: number }) =>
      events.addSeats(id, seats),
    onSuccess: (res) => {
      const event = res.data.event;

      // The detail screen already has the updated event; no refetch needed.
      queryClient.setQueryData(
        queryKeys.admin.events.detail(event.eventCode),
        event,
      );
      queryClient.setQueryData(
        queryKeys.publicEvents.detail(event.eventCode),
        event,
      );

      // An active admin list (cards/table) should refresh once.
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.events.lists });
      queryClient.invalidateQueries({
        queryKey: queryKeys.publicEvents.all,
        refetchType: "none",
      });
    },
  });
}
