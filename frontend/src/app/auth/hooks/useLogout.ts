"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { type ApiErrorResponse, type ApiResponse, auth } from "@/api/auth.api";
import { queryKeys } from "@/lib/query-keys";

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<null>, AxiosError<ApiErrorResponse>, void>({
    mutationFn: auth.logout,
    onSuccess: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.auth.me });
      queryClient.setQueryData(queryKeys.auth.me, null);
      // Never show a previous user's bookings/admin data to the next session.
      queryClient.removeQueries({ queryKey: queryKeys.myBookings.all });
      queryClient.removeQueries({ queryKey: queryKeys.admin.all });
    },
  });
}
