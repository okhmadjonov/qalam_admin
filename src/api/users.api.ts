import type { AdminUser, AdminUserPayload, Paginated, QueryParams } from "@/types/api";

import { api } from "./client";
import { cleanParams } from "./params";

function withoutEmptyPassword(payload: Partial<AdminUserPayload>): Partial<AdminUserPayload> {
  const { password, ...rest } = payload;
  return password ? { ...rest, password } : rest;
}

export const usersApi = {
  list: (params: QueryParams = {}) =>
    api.get<Paginated<AdminUser>>("/users/", { params: cleanParams(params) }).then((r) => r.data),

  create: (payload: AdminUserPayload) =>
    api.post<AdminUser>("/users/", withoutEmptyPassword(payload)).then((r) => r.data),

  update: (id: number, payload: Partial<AdminUserPayload>) =>
    api.patch<AdminUser>(`/users/${id}/`, withoutEmptyPassword(payload)).then((r) => r.data),

  remove: (id: number) => api.delete(`/users/${id}/`).then(() => undefined),
};
