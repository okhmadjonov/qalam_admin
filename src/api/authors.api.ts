import type { Author, AuthorPayload, Paginated, QueryParams } from "@/types/api";

import { api } from "./client";
import { cleanParams, toFormData } from "./params";

function toBody(payload: Partial<AuthorPayload>) {
  const { photo, ...rest } = payload;
  // rasm tanlangan bo'lsa multipart, aks holda oddiy JSON
  return photo instanceof File ? toFormData({ ...rest, photo }) : rest;
}

export const authorsApi = {
  list: (params: QueryParams = {}) =>
    api.get<Paginated<Author>>("/authors/", { params: cleanParams(params) }).then((r) => r.data),

  get: (id: number) => api.get<Author>(`/authors/${id}/`).then((r) => r.data),

  create: (payload: AuthorPayload) => api.post<Author>("/authors/", toBody(payload)).then((r) => r.data),

  update: (id: number, payload: Partial<AuthorPayload>) =>
    api.patch<Author>(`/authors/${id}/`, toBody(payload)).then((r) => r.data),

  remove: (id: number) => api.delete(`/authors/${id}/`).then(() => undefined),
};
