"use client";

import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import {
  type BookingFilterStatus,
  type BookingTimeframe,
  bookings,
  type PaginatedBookingsResult,
} from "@/api/bookings.api";
import { isActiveHoldStatus } from "@/lib/booking-format";
import { queryKeys } from "@/lib/query-keys";

const MY_BOOKINGS_PAGE_SIZE = 6;

export type MyBookingsFilters = {
  status?: BookingFilterStatus | "all";
  timeframe?: BookingTimeframe;
  limit?: number;
};

export function useMyBookings(filters: MyBookingsFilters) {
  const limit = filters.limit ?? MY_BOOKINGS_PAGE_SIZE;

  return useInfiniteQuery<PaginatedBookingsResult>({
    queryKey: queryKeys.myBookings.list({ ...filters, limit }),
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
    refetchInterval: (query) => {
      if (filters.status !== "payment_pending") {
        return false;
      }

      const bookings = query.state.data?.pages.flatMap((page) => page.bookings);
      return bookings?.some((booking) => isActiveHoldStatus(booking.status))
        ? 5000
        : false;
    },
  });
}
