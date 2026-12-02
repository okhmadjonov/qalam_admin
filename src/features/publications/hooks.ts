import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { publicationsApi } from "@/api/publications.api";
import { queryKeys } from "@/api/queryKeys";
import type { PublicationPayload, QueryParams } from "@/types/api";

export function usePublications(params: QueryParams) {
  return useQuery({
    queryKey: queryKeys.publications.list(params),
    queryFn: () => publicationsApi.list(params),
    placeholderData: keepPreviousData, // yangi sahifa yuklanguncha eskisi ko'rinib turadi
  });
}

export function usePublication(id: number | null) {
  return useQuery({
    queryKey: queryKeys.publications.detail(id ?? 0),
    queryFn: () => publicationsApi.get(id as number),
    enabled: id !== null,
  });
}

function useInvalidatePublications() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.publications.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    void queryClient.invalidateQueries({ queryKey: queryKeys.authors.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
  };
}

export function useCreatePublication() {
  const invalidate = useInvalidatePublications();
  return useMutation({
    mutationFn: (payload: PublicationPayload) => publicationsApi.create(payload),
    onSuccess: invalidate,
  });
}

export function useUpdatePublication(id: number) {
  const invalidate = useInvalidatePublications();
  return useMutation({
    mutationFn: (payload: Partial<PublicationPayload>) => publicationsApi.update(id, payload),
    onSuccess: invalidate,
  });
}

export function useTogglePublished() {
  const invalidate = useInvalidatePublications();
  return useMutation({
    mutationFn: ({ id, isPublished }: { id: number; isPublished: boolean }) =>
      publicationsApi.setPublished(id, isPublished),
    onSuccess: invalidate,
  });
}

export function useDeletePublication() {
  const invalidate = useInvalidatePublications();
  return useMutation({
    mutationFn: (id: number) => publicationsApi.remove(id),
    onSuccess: invalidate,
  });
}

export function useDownloadPublication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => publicationsApi.download(id, name),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.publications.all });
    },
  });
}
