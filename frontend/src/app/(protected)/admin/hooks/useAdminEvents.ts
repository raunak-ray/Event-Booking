"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  events,
  type ListEventsParams,
  type PaginatedEventsResult,
} from "@/api/events.api";
import { queryKeys } from "@/lib/query-keys";

export function useAdminEvents(params: ListEventsParams) {
  return useQuery<PaginatedEventsResult>({
    queryKey: queryKeys.admin.events.list(params),
    queryFn: async () => {
      const res = await events.getAdminEvents(params);
      return res.data;
    },
    placeholderData: keepPreviousData,
  });
}
