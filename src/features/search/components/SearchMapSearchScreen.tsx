import { useEffect, useRef, useState } from "react";

import { isUnauthorizedApiError } from "../../../shared/api/api";
import { getStoredAuthSession } from "../../../shared/auth/auth-storage";
import { TopBar } from "../../../shared/components/TopBar";
import { Button } from "../../../shared/ui/Button";
import { Typography } from "../../../shared/ui/Typography";
import {
  useDeleteSavedSearchMutation,
  useSavedSearchesQuery,
  useSaveSearchMutation,
} from "../api/saved-search.hooks";
import type { SavedSearchItem, SaveSearchInput } from "../api/saved-search.service";
import { useDeleteSearchHistoryMutation, useSearchHistoryQuery } from "../api/search-history.hooks";
import { SearchMapField } from "./SearchMapField";
import { SearchMapSearchBody } from "./SearchMapSearchBody";

type SearchMapSearchScreenProps = {
  initialQuery?: string;
  initialView?: "search" | "saved";
  isOpen: boolean;
  minSearchQueryLength?: number;
  onBack: () => void;
  onClose: () => void;
  onQueryChange: (query: string) => void;
  onRequireLogin?: (action: string) => void;
  onSavedSelect: (item: SavedSearchItem) => void;
  onSubmit: (query: string) => void;
  saveInput?: SaveSearchInput | null;
};

function normalizeQuery(query: string) {
  return query.trim();
}

export function SearchMapSearchScreen({
  initialQuery = "",
  initialView = "search",
  isOpen,
  minSearchQueryLength = 1,
  onBack,
  onClose,
  onQueryChange,
  onRequireLogin,
  onSavedSelect,
  onSubmit,
  saveInput,
}: SearchMapSearchScreenProps) {
  const [query, setQuery] = useState(initialQuery);
  const [view, setView] = useState<"search" | "saved">(initialView);
  const wasOpenRef = useRef(false);
  const lastPublishedQueryRef = useRef(normalizeQuery(initialQuery));
  const normalizedInitialQuery = normalizeQuery(initialQuery);
  const normalizedQuery = normalizeQuery(query);
  const isAuthenticated = Boolean(getStoredAuthSession());

  const { data: recentSearches = [], isError: isRecentSearchError, isLoading: isRecentSearchLoading, refetch: refetchRecentSearches } =
    useSearchHistoryQuery({ enabled: isOpen && view === "search" && isAuthenticated && !normalizedQuery });
  const { data: savedSearches = [], isError: isSavedSearchError, isLoading: isSavedSearchLoading, refetch: refetchSavedSearches } =
    useSavedSearchesQuery(isOpen && isAuthenticated);

  const saveMutation = useSaveSearchMutation();
  const deleteMutation = useDeleteSavedSearchMutation();
  const deleteHistoryMutation = useDeleteSearchHistoryMutation();

  const matchedSavedSearch = saveInput
    ? (savedSearches.find((item) => item.url === saveInput.url) ?? null)
    : null;
  const isCurrentSearchSaved = Boolean(matchedSavedSearch);

  const saveCurrentSearch = () => {
    if (!isAuthenticated) {
      onRequireLogin?.("ذخیره جستجو");
      return;
    }
    if (!saveInput || saveMutation.isPending || deleteMutation.isPending) return;

    if (matchedSavedSearch) {
      deleteMutation.mutate(String(matchedSavedSearch.id), {
        onError: (error) => {
          if (isUnauthorizedApiError(error)) onRequireLogin?.("حذف جستجوی ذخیره‌شده");
        },
      });
      return;
    }
    saveMutation.mutate(saveInput, {
      onError: (error) => {
        if (isUnauthorizedApiError(error)) onRequireLogin?.("ذخیره جستجو");
      },
    });
  };

  useEffect(() => {
    if (!isOpen) { wasOpenRef.current = false; return; }
    if (wasOpenRef.current) return;
    setQuery(initialQuery);
    lastPublishedQueryRef.current = normalizeQuery(initialQuery);
    setView(initialView);
    wasOpenRef.current = true;
  }, [initialQuery, initialView, isOpen]);

  useEffect(() => {
    if (!isOpen || !wasOpenRef.current) return;
    setQuery(initialQuery);
    lastPublishedQueryRef.current = normalizedInitialQuery;
  }, [initialQuery, isOpen, normalizedInitialQuery]);

  const publishQuery = (nextQuery: string, closeAfter = false) => {
    const trimmed = normalizeQuery(nextQuery);
    if (!trimmed) {
      if (lastPublishedQueryRef.current !== "") {
        lastPublishedQueryRef.current = "";
        onQueryChange("");
      }
      return;
    }
    if (trimmed.length < minSearchQueryLength) return;
    if (trimmed !== lastPublishedQueryRef.current) {
      lastPublishedQueryRef.current = trimmed;
      onQueryChange(trimmed);
    }
    if (closeAfter) {
      onSubmit(trimmed);
      onClose();
    }
  };

  return (
    <section
      className={`bg-surface text-on-surface absolute inset-0 z-[700] flex min-h-0 flex-col overflow-hidden [direction:rtl] ${
        isOpen ? "visible" : "invisible pointer-events-none"
      }`}
      aria-hidden={!isOpen}
    >
      <div className="bg-surface-container shrink-0">
        <TopBar
          centerClassName="pr-1"
          centerSlot={
            <SearchMapField
              isSaveDisabled={!saveInput}
              isSaved={isCurrentSearchSaved}
              isSaving={false}
              isOpen={isOpen}
              onDebouncedQueryChange={(next) => publishQuery(next, false)}
              onQueryChange={setQuery}
              onSavedClick={saveCurrentSearch}
              onSubmit={() => publishQuery(query, true)}
              query={query}
            />
          }
          contentClassName="pl-4 pr-1"
          onBack={view === "saved" ? () => setView("search") : () => { onClose(); onBack(); }}
          placement="inline"
        />
        <div className="flex h-11 items-center justify-between gap-4 px-4">
          <Typography as="p" variant="title" size="medium" weight="semibold" className="text-on-surface">
            {view === "saved" ? "جستجوهای ذخیره شده" : normalizedQuery ? "جستجوی متنی" : "جستجوهای اخیر"}
          </Typography>
          <Button
            unstyled
            className="text-primary flex shrink-0 items-center gap-1 text-sm leading-5 font-medium"
            onClick={() => setView(view === "saved" ? "search" : "saved")}
            type="button"
          >
            {view === "saved" ? "جستجو" : "ذخیره شده‌ها"}
          </Button>
        </div>
      </div>

      <main className="bg-surface min-h-0 flex-1 overflow-x-hidden overflow-y-auto pt-4">
        <SearchMapSearchBody
          view={view}
          normalizedQuery={normalizedQuery}
          saveInput={saveInput}
          isCurrentSearchSaved={isCurrentSearchSaved}
          isSavedSearchLoading={isSavedSearchLoading}
          isSavedSearchError={isSavedSearchError}
          savedSearches={savedSearches}
          deletingSavedId={deleteMutation.isPending ? deleteMutation.variables : undefined}
          isRecentSearchLoading={isRecentSearchLoading}
          isRecentSearchError={isRecentSearchError}
          recentSearches={recentSearches}
          deletingHistoryId={deleteHistoryMutation.isPending ? deleteHistoryMutation.variables : undefined}
          onSaveCurrentSearch={saveCurrentSearch}
          onRefetchSaved={() => void refetchSavedSearches()}
          onDeleteSaved={(id) => deleteMutation.mutate(id)}
          onRefetchRecent={() => void refetchRecentSearches()}
          onDeleteRecent={(id) => deleteHistoryMutation.mutate(id)}
          onSelectSaved={(item) => { onSavedSelect(item); onClose(); }}
          onPublishQuery={() => publishQuery(query, true)}
        />
      </main>
    </section>
  );
}
