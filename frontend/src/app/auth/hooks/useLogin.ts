"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import {
  type ApiErrorResponse,
  type ApiResponse,
  type AuthResult,
  auth,
  type LoginInput,
} from "@/api/auth.api";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<AuthResult>,
    AxiosError<ApiErrorResponse>,
    LoginInput
  >({
    mutationFn: auth.login,
    onSuccess: (res) => {
      queryClient.setQueryData(["auth", "me"], res.data.user);
    },
  });
}
