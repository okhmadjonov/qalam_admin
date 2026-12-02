import type { QueryParams } from "@/types/api";

/**
 * React Query kalitlari bitta joyda. Masalan, nashr o'zgarsa
 * queryKeys.publications.all ni yangilash barcha nashr ro'yxatlarini yangilaydi.
 */
export const queryKeys = {
  dashboard: ["dashboard"] as const,
  publications: {
    all: ["publications"] as const,
    list: (params: QueryParams) => ["publications", "list", params] as const,
    detail: (id: number) => ["publications", "detail", id] as const,
  },
  authors: {
    all: ["authors"] as const,
    list: (params: QueryParams) => ["authors", "list", params] as const,
  },
  categories: {
    all: ["categories"] as const,
    list: (params: QueryParams) => ["categories", "list", params] as const,
  },
  downloadRequests: {
    all: ["download-requests"] as const,
    list: (params: QueryParams) => ["download-requests", "list", params] as const,
    pendingCount: ["download-requests", "pending-count"] as const,
  },
  users: {
    all: ["users"] as const,
    list: (params: QueryParams) => ["users", "list", params] as const,
  },
};
