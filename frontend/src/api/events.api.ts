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

export const events = {
  getAdminStats: async () => {
    const res = await apiClient.get<ApiResponse<{ stats: AdminEventStats }>>(
      "/events/admin/stats",
    );
    return res.data;
  },
};
