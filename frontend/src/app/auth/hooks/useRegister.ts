"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import {
  type ApiErrorResponse,
  type ApiResponse,
  type AuthResult,
  auth,
  type RegisterInput,
} from "@/api/auth.api";
import { queryKeys } from "@/lib/query-keys";

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<AuthResult>,
    AxiosError<ApiErrorResponse>,
    RegisterInput
  >({
    mutationFn: auth.register,
    onSuccess: async (res) => {
      // Cancel any in-flight /auth/me call so it cannot overwrite the new user.
      await queryClient.cancelQueries({ queryKey: queryKeys.auth.me });

      // Drop cached data from any previous session before showing the new user.
      queryClient.removeQueries({ queryKey: queryKeys.myBookings.all });
      queryClient.removeQueries({ queryKey: queryKeys.admin.all });
      queryClient.setQueryData(queryKeys.auth.me, res.data.user);
    },
  });
}
