"use client";

import {
  type InfiniteData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import axios from "axios";
import {
  type EventItem,
  events,
  type PaginatedEventsResult,
} from "@/api/events.api";

export const publicEventDetailQueryKey = (eventCode: string) =>
  ["public", "events", "detail", eventCode.toUpperCase()] as const;

function findCachedPublicEvent(
  queryClient: ReturnType<typeof useQueryClient>,
  eventCode: string,
): EventItem | undefined {
  const cachedLists = queryClient.getQueriesData<
    InfiniteData<PaginatedEventsResult>
  >({
    queryKey: ["public", "events", "infinite"],
  });

  const normalized = eventCode.toUpperCase();
  for (const [, infiniteData] of cachedLists) {
    if (!infiniteData) continue;
    for (const page of infiniteData.pages) {
      const match = page.events.find(
        (item) => item.eventCode.toUpperCase() === normalized,
      );
      if (match) return match;
    }
  }

  return undefined;
}

export function usePublicEventByCode(eventCode: string) {
  const queryClient = useQueryClient();
  const cachedEvent = findCachedPublicEvent(queryClient, eventCode);

  return useQuery<EventItem>({
    queryKey: publicEventDetailQueryKey(eventCode),
    queryFn: async () => {
      const res = await events.getByCode(eventCode);
      return res.data.event;
    },
    initialData: cachedEvent,
    initialDataUpdatedAt: cachedEvent ? 0 : undefined,
    retry: (failureCount, error) => {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return false;
      }
      return failureCount < 2;
    },
  });
}
