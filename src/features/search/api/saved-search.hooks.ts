import { useMutation, useQuery } from "@tanstack/react-query";

import { queryClient } from "../../../shared/api/query-client";
import { queryKeys } from "../../../shared/api/query-keys";
import {
  deleteSavedSearch,
  getSavedSearches,
  saveSearch,
  type SavedSearchItem,
} from "./saved-search.service";

export function useSavedSearchesQuery(enabled = true) {
  return useQuery({
    enabled,
    queryFn: getSavedSearches,
    queryKey: queryKeys.savedSearches.list(),
  });
}

export function useSaveSearchMutation() {
  return useMutation({
    mutationFn: saveSearch,
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.savedSearches.all });
      const previous = queryClient.getQueryData<SavedSearchItem[]>(queryKeys.savedSearches.list());
      const optimisticId = `optimistic-${Date.now()}`;
      const optimisticItem: SavedSearchItem = {
        ...input,
        id: optimisticId,
      };

      queryClient.setQueryData<SavedSearchItem[]>(queryKeys.savedSearches.list(), (items) => {
        const currentItems = items ?? [];
        if (currentItems.some((item) => item.url === input.url)) return currentItems;
        return [optimisticItem, ...currentItems];
      });

      return { optimisticId, previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKeys.savedSearches.list(), context.previous);
      }
    },
    onSuccess: (savedSearch, _input, context) => {
      queryClient.setQueryData<SavedSearchItem[]>(queryKeys.savedSearches.list(), (items) => {
        const currentItems = items ?? [];
        const matchIndex = currentItems.findIndex(
          (item) =>
            item.id === context?.optimisticId ||
            item.id === savedSearch.id ||
            item.url === savedSearch.url,
        );

        if (matchIndex < 0) return [savedSearch, ...currentItems];

        return currentItems.map((item, index) => (index === matchIndex ? savedSearch : item));
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.savedSearches.all });
    },
  });
}

export function useDeleteSavedSearchMutation() {
  return useMutation({
    mutationFn: deleteSavedSearch,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.savedSearches.all });
      const previous = queryClient.getQueryData<SavedSearchItem[]>(queryKeys.savedSearches.list());

      queryClient.setQueryData<SavedSearchItem[]>(
        queryKeys.savedSearches.list(),
        (items) => items?.filter((item) => item.id !== id) ?? [],
      );

      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKeys.savedSearches.list(), context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.savedSearches.all });
    },
  });
}
