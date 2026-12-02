import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authorsApi } from "@/api/authors.api";
import { queryKeys } from "@/api/queryKeys";
import type { AuthorPayload, QueryParams } from "@/types/api";

export function useAuthors(params: QueryParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.authors.list(params),
    queryFn: () => authorsApi.list(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

function useInvalidateAuthors() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.authors.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.publications.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
  };
}

export function useSaveAuthor() {
  const invalidate = useInvalidateAuthors();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: AuthorPayload }) =>
      id ? authorsApi.update(id, payload) : authorsApi.create(payload),
    onSuccess: invalidate,
  });
}

export function useDeleteAuthor() {
  const invalidate = useInvalidateAuthors();
  return useMutation({
    mutationFn: (id: number) => authorsApi.remove(id),
    onSuccess: invalidate,
  });
}
