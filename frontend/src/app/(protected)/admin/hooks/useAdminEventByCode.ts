"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type EventItem,
  events,
  type PaginatedEventsResult,
} from "@/api/events.api";
import { queryKeys } from "@/lib/query-keys";

type CachedEvent = {
  event: EventItem;
  updatedAt: number;
};

function findCachedEvent(
  queryClient: ReturnType<typeof useQueryClient>,
  eventCode: string,
): CachedEvent | undefined {
  const normalized = eventCode.toUpperCase();
  const cachedLists = queryClient.getQueryCache().findAll({
    queryKey: queryKeys.admin.events.lists,
  });

  let latest: CachedEvent | undefined;

  for (const query of cachedLists) {
    const result = query.state.data as PaginatedEventsResult | undefined;
    const match = result?.events.find(
      (item) => item.eventCode.toUpperCase() === normalized,
    );

    if (match && (!latest || query.state.dataUpdatedAt > latest.updatedAt)) {
      latest = { event: match, updatedAt: query.state.dataUpdatedAt };
    }
  }

  return latest;
}

export function useAdminEventByCode(eventCode: string) {
  const queryClient = useQueryClient();
  const cachedEvent = findCachedEvent(queryClient, eventCode);

  const query = useQuery<EventItem>({
    queryKey: queryKeys.admin.events.detail(eventCode),
    queryFn: async () => {
      const res = await events.getByCode(eventCode);
      return res.data.event;
    },
    initialData: cachedEvent?.event,
    initialDataUpdatedAt: cachedEvent?.updatedAt,
    staleTime: 60_000,
  });

  return {
    ...query,
    event: query.data,
  };
}
