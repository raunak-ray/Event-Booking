"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  events,
  type ListEventsParams,
  type PaginatedEventsResult,
} from "@/api/events.api";

export const adminEventsQueryKey = (params: ListEventsParams) =>
  ["admin", "events", "list", params] as const;

export function useAdminEvents(params: ListEventsParams) {
  return useQuery<PaginatedEventsResult>({
    queryKey: adminEventsQueryKey(params),
    queryFn: async () => {
      const res = await events.getAdminEvents(params);
      return res.data;
    },
    placeholderData: keepPreviousData,
  });
}
