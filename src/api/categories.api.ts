import type { Category, CategoryPayload, QueryParams } from "@/types/api";

import { api } from "./client";
import { cleanParams } from "./params";

export const categoriesApi = {
  // kategoriyalar sahifalanmaydi, hammasi birdan qaytadi
  list: (params: QueryParams = {}) =>
    api.get<Category[]>("/categories/", { params: cleanParams(params) }).then((r) => r.data),

  create: (payload: CategoryPayload) => api.post<Category>("/categories/", payload).then((r) => r.data),

  update: (id: number, payload: Partial<CategoryPayload>) =>
    api.patch<Category>(`/categories/${id}/`, payload).then((r) => r.data),

  remove: (id: number) => api.delete(`/categories/${id}/`).then(() => undefined),
};
