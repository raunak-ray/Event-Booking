"use client";

import { useQuery } from "@tanstack/react-query";
import { type AdminEventStats, events } from "@/api/events.api";

export const adminStatsQueryKey = ["admin", "events", "stats"] as const;

export function useAdminStats() {
  return useQuery<AdminEventStats>({
    queryKey: adminStatsQueryKey,
    queryFn: async () => {
      const res = await events.getAdminStats();
      return res.data.stats;
    },
  });
}
