"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { type ApiErrorResponse, type ApiResponse, auth } from "@/api/auth.api";

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<null>, AxiosError<ApiErrorResponse>, void>({
    mutationFn: auth.logout,
    onSuccess: () => {
      queryClient.setQueryData(["auth", "me"], null);
    },
  });
}
