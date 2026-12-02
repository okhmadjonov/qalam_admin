import type { DashboardStats } from "@/types/api";

import { api } from "./client";

export const dashboardApi = {
  stats: () => api.get<DashboardStats>("/dashboard/stats/").then((r) => r.data),
};
