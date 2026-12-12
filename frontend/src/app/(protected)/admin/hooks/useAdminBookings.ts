"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  type AdminPaginatedBookingsResult,
  bookings,
  type ListAdminBookingsParams,
} from "@/api/bookings.api";

export const adminBookingsQueryKey = (params: ListAdminBookingsParams) =>
  ["admin", "bookings", "list", params] as const;

export function useAdminBookings(params: ListAdminBookingsParams) {
  return useQuery<AdminPaginatedBookingsResult>({
    queryKey: adminBookingsQueryKey(params),
    queryFn: async () => {
      const res = await bookings.getAdminBookings(params);
      return res.data;
    },
    placeholderData: keepPreviousData,
  });
}
