"use client";

import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import {
  events,
  type ListEventsParams,
  type PaginatedEventsResult,
} from "@/api/events.api";
import { queryKeys } from "@/lib/query-keys";

const PUBLIC_PAGE_SIZE = 6;

export type PublicEventsFilters = Omit<ListEventsParams, "page">;

export function usePublicEvents(filters: PublicEventsFilters) {
  const limit = filters.limit ?? PUBLIC_PAGE_SIZE;

  return useInfiniteQuery<PaginatedEventsResult>({
    queryKey: queryKeys.publicEvents.list({ ...filters, limit }),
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
