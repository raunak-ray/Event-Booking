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

export type UpdateEventPayload = Partial<CreateEventPayload> & {
  imageUrl?: string | null;
};

function buildEventRequestBody(
  payload: CreateEventPayload | UpdateEventPayload,
): { body: FormData | Record<string, unknown>; isMultipart: boolean } {
  if (payload.image) {
    const formData = new FormData();
    if (payload.eventCode !== undefined) {
      formData.append("eventCode", payload.eventCode);
    }
    if (payload.name !== undefined) {
      formData.append("name", payload.name);
    }
    if (payload.description?.trim()) {
      formData.append("description", payload.description.trim());
    }
    if (payload.venue !== undefined) {
      formData.append("venue", payload.venue);
    }
    if (payload.category !== undefined) {
      formData.append("category", payload.category);
    }
    if (payload.dateTime !== undefined) {
      formData.append("dateTime", payload.dateTime);
    }
    if (payload.ticketPrice !== undefined) {
      formData.append("ticketPrice", String(payload.ticketPrice));
    }
    if (payload.seatsAvailable !== undefined) {
      formData.append("seatsAvailable", String(payload.seatsAvailable));
    }
    formData.append("image", payload.image);

    return { body: formData, isMultipart: true };
  }

  const jsonBody: Record<string, unknown> = {};
  if (payload.eventCode !== undefined) jsonBody.eventCode = payload.eventCode;
  if (payload.name !== undefined) jsonBody.name = payload.name;
  if (payload.description !== undefined) {
    jsonBody.description = payload.description.trim() || null;
  }
  if ("imageUrl" in payload && payload.imageUrl !== undefined) {
    jsonBody.imageUrl = payload.imageUrl;
  }
  if (payload.venue !== undefined) jsonBody.venue = payload.venue;
  if (payload.category !== undefined) jsonBody.category = payload.category;
  if (payload.dateTime !== undefined) jsonBody.dateTime = payload.dateTime;
  if (payload.ticketPrice !== undefined) {
    jsonBody.ticketPrice = payload.ticketPrice;
  }
  if (payload.seatsAvailable !== undefined) {
    jsonBody.seatsAvailable = payload.seatsAvailable;
  }

  return { body: jsonBody, isMultipart: false };
}

export const events = {
  getPublicEvents: async (params?: ListEventsParams) => {
    const res = await apiClient.get<ApiResponse<PaginatedEventsResult>>(
      "/events",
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

  getByCode: async (eventCode: string) => {
    const res = await apiClient.get<ApiResponse<{ event: EventItem }>>(
      `/events/${encodeURIComponent(eventCode)}`,
    );
    return res.data;
  },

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
    const { body, isMultipart } = buildEventRequestBody(payload);
    const res = await apiClient.post<ApiResponse<{ event: EventItem }>>(
      "/events",
      body,
      isMultipart
        ? { headers: { "Content-Type": "multipart/form-data" } }
        : undefined,
    );
    return res.data;
  },

  updateEvent: async (id: number, payload: UpdateEventPayload) => {
    const { body, isMultipart } = buildEventRequestBody(payload);
    const res = await apiClient.put<ApiResponse<{ event: EventItem }>>(
      `/events/${id}`,
      body,
      isMultipart
        ? { headers: { "Content-Type": "multipart/form-data" } }
        : undefined,
    );
    return res.data;
  },

  deleteEvent: async (id: number) => {
    const res = await apiClient.delete<ApiResponse<{ event: EventItem }>>(
      `/events/${id}`,
    );
    return res.data;
  },

  addSeats: async (id: number, seats: number) => {
    const res = await apiClient.post<ApiResponse<{ event: EventItem }>>(
      `/events/${id}/add-seats`,
      { seats },
    );
    return res.data;
  },
};
