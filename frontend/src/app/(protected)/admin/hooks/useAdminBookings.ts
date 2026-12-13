"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  type AdminPaginatedBookingsResult,
  bookings,
  type ListAdminBookingsParams,
} from "@/api/bookings.api";
import { queryKeys } from "@/lib/query-keys";

export function useAdminBookings(params: ListAdminBookingsParams) {
  return useQuery<AdminPaginatedBookingsResult>({
    queryKey: queryKeys.admin.bookings.list(params),
    queryFn: async () => {
      const res = await bookings.getAdminBookings(params);
      return res.data;
    },
    placeholderData: keepPreviousData,
  });
}
