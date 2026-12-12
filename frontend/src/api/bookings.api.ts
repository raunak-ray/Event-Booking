import type { ApiResponse } from "@/api/auth.api";
import type { PaginationMeta } from "@/api/events.api";
import { apiClient } from "@/lib/axios";

export type BookingStatus = "confirmed" | "cancelled";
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
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  event: BookingEventSummary;
};

export type PaginatedBookingsResult = {
  bookings: BookingItem[];
  pagination: PaginationMeta;
};

export type ListMyBookingsParams = {
  page?: number;
  limit?: number;
  status?: BookingStatus | "all";
  timeframe?: BookingTimeframe;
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

  cancelBooking: async (bookingId: number) => {
    const res = await apiClient.post<ApiResponse<{ booking: BookingItem }>>(
      `/bookings/${bookingId}/cancel`,
    );
    return res.data;
  },
};
