"use client";

import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import {
  type BookingStatus,
  type BookingTimeframe,
  bookings,
  type PaginatedBookingsResult,
} from "@/api/bookings.api";

const MY_BOOKINGS_PAGE_SIZE = 6;

export type MyBookingsFilters = {
  status?: BookingStatus | "all";
  timeframe?: BookingTimeframe;
  limit?: number;
};

export const myBookingsQueryKey = (filters: MyBookingsFilters) =>
  ["bookings", "me", "infinite", filters] as const;

export function useMyBookings(filters: MyBookingsFilters) {
  const limit = filters.limit ?? MY_BOOKINGS_PAGE_SIZE;

  return useInfiniteQuery<PaginatedBookingsResult>({
    queryKey: myBookingsQueryKey({ ...filters, limit }),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const res = await bookings.getMyBookings({
        page: Number(pageParam),
        limit,
        status: filters.status,
        timeframe: filters.timeframe,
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
