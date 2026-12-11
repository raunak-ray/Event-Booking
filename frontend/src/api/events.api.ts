import type { ApiResponse } from "@/api/auth.api";
import { apiClient } from "@/lib/axios";

export type AdminEventStats = {
  totalEvents: number;
  totalCategories: number;
  upcomingEvents: number;
  nextEventDate: string | null;
  totalBookings: number;
  totalTicketsSold: number;
};

export type EventItem = {
  id: number;
  eventCode: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
  seatsAvailable: number;
  createdAt: string;
  updatedAt: string;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PaginatedEventsResult = {
  events: EventItem[];
  categories: string[];
  pagination: PaginationMeta;
};

export type ListEventsParams = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
};

export type CreateEventPayload = {
  eventCode: string;
  name: string;
  description?: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  image?: File | null;
};

export const events = {
  getAdminStats: async () => {
    const res = await apiClient.get<ApiResponse<{ stats: AdminEventStats }>>(
      "/events/admin/stats",
    );
    return res.data;
  },

  getAdminEvents: async (params?: ListEventsParams) => {
    const res = await apiClient.get<ApiResponse<PaginatedEventsResult>>(
      "/events/admin",
      {
        params: {
          page: params?.page,
          limit: params?.limit,
          search: params?.search?.trim() || undefined,
          category:
            params?.category && params.category !== "all"
              ? params.category
              : undefined,
        },
      },
    );
    return res.data;
  },

  createEvent: async (payload: CreateEventPayload) => {
    if (payload.image) {
      const formData = new FormData();
      formData.append("eventCode", payload.eventCode);
      formData.append("name", payload.name);
      if (payload.description?.trim()) {
        formData.append("description", payload.description.trim());
      }
      formData.append("venue", payload.venue);
      formData.append("category", payload.category);
      formData.append("dateTime", payload.dateTime);
      formData.append("ticketPrice", String(payload.ticketPrice));
      formData.append("seatsAvailable", String(payload.seatsAvailable));
      formData.append("image", payload.image);

      const res = await apiClient.post<ApiResponse<{ event: EventItem }>>(
        "/events",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      return res.data;
    }

    const res = await apiClient.post<ApiResponse<{ event: EventItem }>>(
      "/events",
      {
        eventCode: payload.eventCode,
        name: payload.name,
        description: payload.description?.trim() || undefined,
        venue: payload.venue,
        category: payload.category,
        dateTime: payload.dateTime,
        ticketPrice: payload.ticketPrice,
        seatsAvailable: payload.seatsAvailable,
      },
    );
    return res.data;
  },
};
