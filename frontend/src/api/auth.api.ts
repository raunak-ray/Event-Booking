import { apiClient } from "@/lib/axios";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  createdAt?: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type ApiFieldError = {
  field: string;
  message: string;
};

export type ApiErrorResponse = {
  success: false;
  message: string;
  code?: string;
  fields?: ApiFieldError[];
};

export type ApiResponse<T> = {
  success: true;
  message: string;
  data: T;
};

export type AuthResult = {
  user: AuthUser;
  token: string;
};

export const auth = {
  login: async (data: LoginInput) => {
    const res = await apiClient.post<ApiResponse<AuthResult>>(
      "/auth/login",
      data,
    );
    return res.data;
  },

  register: async (data: RegisterInput) => {
    const res = await apiClient.post<ApiResponse<AuthResult>>(
      "/auth/register",
      data,
    );
    return res.data;
  },

  logout: async () => {
    const res = await apiClient.post<ApiResponse<null>>("/auth/logout");
    return res.data;
  },

  me: async () => {
    const res =
      await apiClient.get<ApiResponse<{ user: AuthUser }>>("/auth/me");
    return res.data;
  },
};
