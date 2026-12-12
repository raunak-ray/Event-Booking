import type { ApiResponse } from "@/api/auth.api";
import { apiClient } from "@/lib/axios";

export type BookingStatus = "confirmed" | "cancelled";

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
};
