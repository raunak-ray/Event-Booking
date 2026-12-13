"use client";

import { useQuery } from "@tanstack/react-query";
import { type AdminEventStats, events } from "@/api/events.api";
import { queryKeys } from "@/lib/query-keys";

export function useAdminStats() {
  return useQuery<AdminEventStats>({
    queryKey: queryKeys.admin.events.stats,
    queryFn: async () => {
      const res = await events.getAdminStats();
      return res.data.stats;
    },
  });
}
