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
import { queryKeys } from "@/lib/query-keys";

type CachedEvent = {
  event: EventItem;
  updatedAt: number;
};

function findCachedPublicEvent(
  queryClient: ReturnType<typeof useQueryClient>,
  eventCode: string,
): CachedEvent | undefined {
  const normalized = eventCode.toUpperCase();
  const cachedLists = queryClient.getQueryCache().findAll({
    queryKey: queryKeys.publicEvents.lists,
  });

  let latest: CachedEvent | undefined;

  for (const query of cachedLists) {
    const data = query.state.data as
      | InfiniteData<PaginatedEventsResult>
      | undefined;
    if (!data) continue;

    for (const page of data.pages) {
      const match = page.events.find(
        (item) => item.eventCode.toUpperCase() === normalized,
      );
      if (match && (!latest || query.state.dataUpdatedAt > latest.updatedAt)) {
        latest = { event: match, updatedAt: query.state.dataUpdatedAt };
      }
    }
  }

  return latest;
}

export function usePublicEventByCode(eventCode: string) {
  const queryClient = useQueryClient();
  const cachedEvent = findCachedPublicEvent(queryClient, eventCode);

  return useQuery<EventItem>({
    queryKey: queryKeys.publicEvents.detail(eventCode),
    queryFn: async () => {
      const res = await events.getByCode(eventCode);
      return res.data.event;
    },
    initialData: cachedEvent?.event,
    initialDataUpdatedAt: cachedEvent?.updatedAt,
    staleTime: 60_000,
    retry: (failureCount, error) => {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return false;
      }
      return failureCount < 2;
    },
  });
}
