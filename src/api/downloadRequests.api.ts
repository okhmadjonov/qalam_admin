import type { DownloadRequest, Paginated, QueryParams } from "@/types/api";

import { api } from "./client";
import { cleanParams } from "./params";

export const downloadRequestsApi = {
  list: (params: QueryParams = {}) =>
    api
      .get<Paginated<DownloadRequest>>("/download-requests/", { params: cleanParams(params) })
      .then((r) => r.data),

  approve: (id: number) =>
    api.post<DownloadRequest>(`/download-requests/${id}/approve/`).then((r) => r.data),

  reject: (id: number, adminComment: string) =>
    api
      .post<DownloadRequest>(`/download-requests/${id}/reject/`, { admin_comment: adminComment })
      .then((r) => r.data),

  remove: (id: number) => api.delete(`/download-requests/${id}/`).then(() => undefined),
};
