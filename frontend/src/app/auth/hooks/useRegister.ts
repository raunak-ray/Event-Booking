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

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<AuthResult>,
    AxiosError<ApiErrorResponse>,
    RegisterInput
  >({
    mutationFn: auth.register,
    onSuccess: (res) => {
      queryClient.setQueryData(["auth", "me"], res.data.user);
    },
  });
}
