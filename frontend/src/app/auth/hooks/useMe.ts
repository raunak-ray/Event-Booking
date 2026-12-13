"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { type AuthUser, auth } from "@/api/auth.api";
import { queryKeys } from "@/lib/query-keys";

export function useMe() {
  return useQuery<AuthUser | null>({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      try {
        const res = await auth.me();
        return res.data.user;
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          return null;
        }
        throw error;
      }
    },
    staleTime: 5 * 60_000,
  });
}
