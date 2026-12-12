import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";

import { queryClient } from "../../../shared/api/query-client";
import { queryKeys } from "../../../shared/api/query-keys";
import {
  createPropertyRequest,
  deletePropertyRequest,
  getPropertyRequestMatches,
  getPropertyRequestMatchesList,
  getPropertyRequests,
  getReceivedPropertyRequests,
  getPropertyRequestScope,
  renamePropertyRequest,
  type PropertyRequestCreateInput,
  type PropertyRequestMatchesListPage,
} from "./property-request.service";

export function usePropertyRequestsQuery(page = 1, perPage = 20, options?: { enabled?: boolean }) {
  const scope = getPropertyRequestScope();

  return useQuery({
    enabled: options?.enabled ?? true,
    queryFn: () => getPropertyRequests(page, perPage),
    queryKey: queryKeys.propertyRequests.list(scope.ownerType, page, perPage),
  });
}

export function useReceivedPropertyRequestsQuery(
  page = 1,
  perPage = 20,
  options?: { enabled?: boolean },
) {
  const scope = getPropertyRequestScope();

  return useQuery({
    enabled: options?.enabled ?? true,
    queryFn: () => getReceivedPropertyRequests(page, perPage),
    queryKey: [...queryKeys.propertyRequests.list(scope.ownerType, page, perPage), "received"],
  });
}

export function usePropertyRequestMatchesListQuery(
  page = 1,
  perPage = 20,
  enabled = true,
) {
  const scope = getPropertyRequestScope();

  return useQuery({
    enabled,
    queryFn: () => getPropertyRequestMatchesList(page, perPage),
    queryKey: queryKeys.propertyRequests.matchesList(scope.ownerType, page, perPage),
  });
}

export function usePropertyRequestMatchesListInfiniteQuery(perPage = 20, enabled = true) {
  const scope = getPropertyRequestScope();

  return useInfiniteQuery<
    PropertyRequestMatchesListPage,
    Error,
    { pages: PropertyRequestMatchesListPage[]; pageParams: number[] },
    ReturnType<typeof queryKeys.propertyRequests.matchesListInfinite>,
    number
  >({
    enabled,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getPropertyRequestMatchesList(pageParam, perPage),
    queryKey: queryKeys.propertyRequests.matchesListInfinite(scope.ownerType, perPage),
  });
}

export function useCreatePropertyRequestMutation() {
  return useMutation({
    mutationFn: (input: PropertyRequestCreateInput) => createPropertyRequest(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.propertyRequests.all,
      });
    },
  });
}

export function useRenamePropertyRequestMutation() {
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => renamePropertyRequest(id, name),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.propertyRequests.all,
      });
    },
  });
}

export function useDeletePropertyRequestMutation() {
  return useMutation({
    mutationFn: (id: string) => deletePropertyRequest(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.propertyRequests.all,
      });
    },
  });
}

export function usePropertyRequestMatchesQuery(
  requestId: string | null,
  page = 1,
  perPage = 20,
  enabled = true,
) {
  const scope = getPropertyRequestScope();

  return useQuery({
    enabled: enabled && Boolean(requestId),
    queryFn: () => getPropertyRequestMatches(requestId ?? "", page, perPage),
    queryKey: queryKeys.propertyRequests.matches(scope.ownerType, requestId ?? "", page, perPage),
  });
}
