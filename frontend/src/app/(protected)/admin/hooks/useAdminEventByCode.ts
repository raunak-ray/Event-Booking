"use client";

import { useQueryClient } from "@tanstack/react-query";
import type { EventItem, PaginatedEventsResult } from "@/api/events.api";
import { useAdminEvents } from "./useAdminEvents";

function findCachedEvent(
  queryClient: ReturnType<typeof useQueryClient>,
  eventCode: string,
): EventItem | undefined {
  const cachedQueries = queryClient.getQueriesData<PaginatedEventsResult>({
    queryKey: ["admin", "events", "list"],
  });

  for (const [, result] of cachedQueries) {
    const match = result?.events.find(
      (item) => item.eventCode.toLowerCase() === eventCode.toLowerCase(),
    );
    if (match) return match;
  }

  return undefined;
}

export function useAdminEventByCode(eventCode: string) {
  const queryClient = useQueryClient();
  const cachedEvent = findCachedEvent(queryClient, eventCode);

  const query = useAdminEvents({
    page: 1,
    limit: 10,
    search: eventCode,
  });

  const matchedFromQuery = query.data?.events.find(
    (item) => item.eventCode.toLowerCase() === eventCode.toLowerCase(),
  );

  return {
    ...query,
    event: matchedFromQuery ?? cachedEvent,
  };
}
