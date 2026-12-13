import type {
  ListAdminBookingsParams,
  ListMyBookingsParams,
} from "@/api/bookings.api";
import type { ListEventsParams } from "@/api/events.api";

/**
 * Single source of truth for React Query keys.
 * Prefixes are intentionally shared so mutations can invalidate related data
 * without refetching everything.
 */
export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  publicEvents: {
    all: ["public", "events"] as const,
    lists: ["public", "events", "infinite"] as const,
    list: (filters: ListEventsParams) =>
      ["public", "events", "infinite", filters] as const,
    detail: (eventCode: string) =>
      ["public", "events", "detail", eventCode.toUpperCase()] as const,
  },
  myBookings: {
    all: ["bookings"] as const,
    lists: ["bookings", "me", "infinite"] as const,
    list: (filters: ListMyBookingsParams) =>
      ["bookings", "me", "infinite", filters] as const,
  },
  admin: {
    all: ["admin"] as const,
    events: {
      all: ["admin", "events"] as const,
      stats: ["admin", "events", "stats"] as const,
      lists: ["admin", "events", "list"] as const,
      list: (params: ListEventsParams) =>
        ["admin", "events", "list", params] as const,
      detail: (eventCode: string) =>
        ["admin", "events", "detail", eventCode.toUpperCase()] as const,
    },
    bookings: {
      all: ["admin", "bookings"] as const,
      lists: ["admin", "bookings", "list"] as const,
      list: (params: ListAdminBookingsParams) =>
        ["admin", "bookings", "list", params] as const,
      detail: (bookingId: number | null) =>
        ["admin", "bookings", "detail", bookingId] as const,
    },
  },
};
