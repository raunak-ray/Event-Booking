import type { ApiResponse } from "@/api/auth.api";
import type { PaginationMeta } from "@/api/events.api";
import { apiClient } from "@/lib/axios";

export type BookingStatus =
  | "confirmed"
  | "cancelled"
  | "payment_initiated"
  | "payment_success"
  | "payment_failed"
  | "expired";

export type BookingFilterStatus = BookingStatus | "payment_pending";
export type BookingTimeframe = "all" | "upcoming" | "past";

export type BookingEventSummary = {
  id: number;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  imageUrl: string | null;
  ticketPrice: number;
  seatsAvailable: number;
};

export type BookingUserSummary = {
  id: string;
  name: string;
  email: string;
};

export type BookingItem = {
  id: number;
  bookingCode: string;
  eventId: number;
  userId: string;
  attendeeName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  holdExpiresAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  event: BookingEventSummary;
};

export type AdminBookingItem = BookingItem & {
  user: BookingUserSummary;
};

export type PaginatedBookingsResult = {
  bookings: BookingItem[];
  pagination: PaginationMeta;
};

export type AdminPaginatedBookingsResult = {
  bookings: AdminBookingItem[];
  pagination: PaginationMeta;
};

export type ListMyBookingsParams = {
  page?: number;
  limit?: number;
  status?: BookingFilterStatus | "all";
  timeframe?: BookingTimeframe;
};

export type ListAdminBookingsParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: BookingFilterStatus | "all";
  eventId?: number;
  eventCode?: string;
};

export type CreateBookingPayload = {
  eventId: number;
  quantity: number;
  attendeeName?: string;
};

export const bookings = {
  createBooking: async (payload: CreateBookingPayload) => {
    const res = await apiClient.post<ApiResponse<{ booking: BookingItem }>>(
      "/bookings",
      payload,
    );
    return res.data;
  },

  getMyBookings: async (params?: ListMyBookingsParams) => {
    const res = await apiClient.get<ApiResponse<PaginatedBookingsResult>>(
      "/bookings/me",
      {
        params: {
          page: params?.page,
          limit: params?.limit,
          status: params?.status,
          timeframe: params?.timeframe,
        },
      },
    );
    return res.data;
  },

  getAdminBookings: async (params?: ListAdminBookingsParams) => {
    const res = await apiClient.get<ApiResponse<AdminPaginatedBookingsResult>>(
      "/bookings/admin",
      {
        params: {
          page: params?.page,
          limit: params?.limit,
          search: params?.search?.trim() || undefined,
          status:
            params?.status && params.status !== "all"
              ? params.status
              : undefined,
          eventId: params?.eventId,
          eventCode: params?.eventCode?.trim() || undefined,
        },
      },
    );
    return res.data;
  },

  getBookingById: async (bookingId: number) => {
    const res = await apiClient.get<
      ApiResponse<{ booking: BookingItem & { user?: BookingUserSummary } }>
    >(`/bookings/${bookingId}`);
    return res.data;
  },

  cancelBooking: async (bookingId: number) => {
    const res = await apiClient.post<
      ApiResponse<{ booking: BookingItem & { user?: BookingUserSummary } }>
    >(`/bookings/${bookingId}/cancel`);
    return res.data;
  },
};
