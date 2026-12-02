import type {
  Paginated,
  PublicationDetail,
  PublicationListItem,
  PublicationPayload,
  QueryParams,
} from "@/types/api";
import { parseContentDispositionFilename, saveBlob } from "@/utils/file";

import { api } from "./client";
import { normalizeBlobError } from "./errors";
import { cleanParams, toFormData } from "./params";

function hasNewFiles(payload: Partial<PublicationPayload>): boolean {
  return payload.cover instanceof File || payload.file instanceof File;
}

/** Faqat yangi tanlangan fayllarni yuboramiz (null/undefined bo'lsa eski fayl qoladi) */
function withoutEmptyFiles(payload: Partial<PublicationPayload>): Record<string, unknown> {
  const { cover, file, ...rest } = payload;
  return {
    ...rest,
    ...(cover instanceof File ? { cover } : {}),
    ...(file instanceof File ? { file } : {}),
  };
}

export const publicationsApi = {
  list: (params: QueryParams = {}) =>
    api
      .get<Paginated<PublicationListItem>>("/publications/", { params: cleanParams(params) })
      .then((r) => r.data),

  get: (id: number) => api.get<PublicationDetail>(`/publications/${id}/`).then((r) => r.data),

  create: (payload: PublicationPayload) =>
    api
      .post<PublicationDetail>("/publications/", toFormData(withoutEmptyFiles(payload)), {
        timeout: 0, // katta fayllar uchun vaqt cheklovi yo'q
      })
      .then((r) => r.data),

  update: async (id: number, payload: Partial<PublicationPayload>) => {
    // Fayl bo'lmasa JSON yuboramiz: multipart'da bo'sh ro'yxatni (authors: []) yuborib bo'lmaydi
    if (!hasNewFiles(payload)) {
      const { data } = await api.patch<PublicationDetail>(`/publications/${id}/`, withoutEmptyFiles(payload));
      return data;
    }

    const { data } = await api.patch<PublicationDetail>(
      `/publications/${id}/`,
      toFormData(withoutEmptyFiles(payload)),
      { timeout: 0 },
    );

    // multipart'da mualliflarni tozalab bo'lmaydi, shuning uchun alohida JSON so'rov
    if (payload.authors && payload.authors.length === 0 && data.authors.length > 0) {
      const { data: cleared } = await api.patch<PublicationDetail>(`/publications/${id}/`, { authors: [] });
      return cleared;
    }
    return data;
  },

  setPublished: (id: number, isPublished: boolean) =>
    api.patch<PublicationDetail>(`/publications/${id}/`, { is_published: isPublished }).then((r) => r.data),

  remove: (id: number) => api.delete(`/publications/${id}/`).then(() => undefined),

  /** Faylni himoyalangan endpoint orqali yuklab oladi (Authorization sarlavhasi bilan) */
  download: async (id: number, fallbackName: string) => {
    try {
      const response = await api.get<Blob>(`/publications/${id}/download/`, {
        responseType: "blob",
        timeout: 0,
      });
      const header = response.headers["content-disposition"] as string | undefined;
      saveBlob(response.data, parseContentDispositionFilename(header) ?? fallbackName);
    } catch (error) {
      throw await normalizeBlobError(error);
    }
  },
};
