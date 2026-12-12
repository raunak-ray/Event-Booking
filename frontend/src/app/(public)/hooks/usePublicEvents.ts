"use client";

import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import {
  events,
  type ListEventsParams,
  type PaginatedEventsResult,
} from "@/api/events.api";

const PUBLIC_PAGE_SIZE = 6;

export type PublicEventsFilters = Omit<ListEventsParams, "page">;

export const publicEventsQueryKey = (filters: PublicEventsFilters) =>
  ["public", "events", "infinite", filters] as const;

export function usePublicEvents(filters: PublicEventsFilters) {
  const limit = filters.limit ?? PUBLIC_PAGE_SIZE;

  return useInfiniteQuery<PaginatedEventsResult>({
    queryKey: publicEventsQueryKey({ ...filters, limit }),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const res = await events.getPublicEvents({
        page: Number(pageParam),
        limit,
        search: filters.search,
        category: filters.category,
      });
      return res.data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.pagination.page < lastPage.pagination.totalPages
        ? lastPage.pagination.page + 1
        : undefined,
    placeholderData: keepPreviousData,
  });
}
