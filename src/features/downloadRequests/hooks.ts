import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { downloadRequestsApi } from "@/api/downloadRequests.api";
import { queryKeys } from "@/api/queryKeys";
import type { QueryParams } from "@/types/api";

export function useDownloadRequests(params: QueryParams) {
  return useQuery({
    queryKey: queryKeys.downloadRequests.list(params),
    queryFn: () => downloadRequestsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

/** Sidebar'dagi badge uchun: kutilayotgan so'rovlar soni (har daqiqada yangilanadi) */
export function usePendingRequestsCount(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.downloadRequests.pendingCount,
    queryFn: () => downloadRequestsApi.list({ status: "pending", page_size: 1 }).then((data) => data.count),
    enabled,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
}

function useInvalidateRequests() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.downloadRequests.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
  };
}

export function useApproveRequest() {
  const invalidate = useInvalidateRequests();
  return useMutation({
    mutationFn: (id: number) => downloadRequestsApi.approve(id),
    onSuccess: invalidate,
  });
}

export function useRejectRequest() {
  const invalidate = useInvalidateRequests();
  return useMutation({
    mutationFn: ({ id, comment }: { id: number; comment: string }) => downloadRequestsApi.reject(id, comment),
    onSuccess: invalidate,
  });
}

export function useDeleteRequest() {
  const invalidate = useInvalidateRequests();
  return useMutation({
    mutationFn: (id: number) => downloadRequestsApi.remove(id),
    onSuccess: invalidate,
  });
}
