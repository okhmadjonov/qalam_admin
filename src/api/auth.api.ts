import type { ChangePasswordPayload, LoginPayload, LoginResponse, User } from "@/types/api";

import { api } from "./client";

export type ProfilePayload = Partial<Pick<User, "username" | "first_name" | "last_name" | "phone">>;

export const authApi = {
  login: (payload: LoginPayload) =>
    api.post<LoginResponse>("/auth/login/", payload).then((r) => r.data),

  logout: () => api.post<void>("/auth/logout/").then(() => undefined),

  me: () => api.get<User>("/auth/me/").then((r) => r.data),

  updateMe: (payload: ProfilePayload) => api.patch<User>("/auth/me/", payload).then((r) => r.data),

  changePassword: (payload: ChangePasswordPayload) =>
    api.post<{ detail: string }>("/auth/change-password/", payload).then((r) => r.data),
};
