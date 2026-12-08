import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { getStoredAuthSession } from "../../../shared/auth/auth-storage";
import { RequestErrorState } from "../../../shared/components/ErrorState";
import { TopBar } from "../../../shared/components/TopBar";
import { useDebouncedValue } from "../../../shared/hooks/useDebouncedValue";
import LinearArrowLeft1 from "../../../shared/icons/LinearArrowLeft1";
import { Button } from "../../../shared/ui/Button";
import { Typography } from "../../../shared/ui/Typography";
import {
  useDeleteSavedSearchMutation,
  useSavedSearchesQuery,
} from "../../search/api/saved-search.hooks";
import {
  useDeleteSearchHistoryMutation,
  useSearchHistoryQuery,
} from "../../search/api/search-history.hooks";
import { useDelayedSearchDelete } from "../../search/hooks/useDelayedSearchDelete";
import { useQuickAdvertisementSearchQuery } from "../api/quick-advertisement-search.hooks";
import { HomeSearchField } from "./HomeSearchField";
import { HomeSearchMainContent } from "./HomeSearchMainContent";
import { SavedSearchesView } from "./SavedSearchesView";

type HomeSearchScreenProps = {
  initialQuery?: string;
  initialView?: "search" | "saved";
  isOpen: boolean;
  minSearchQueryLength?: number;
  onClose: () => void;
  onQuerySearchChange?: (query: string) => void;
  onSelectResult?: (item: { formCode?: string; title: string }) => void;
};

const DEFAULT_MIN_SEARCH_QUERY_LENGTH = 1;

export function HomeSearchScreen({
  initialQuery = "",
  initialView = "search",
  isOpen,
  minSearchQueryLength = DEFAULT_MIN_SEARCH_QUERY_LENGTH,
  onClose,
  onQuerySearchChange,
  onSelectResult,
}: HomeSearchScreenProps) {
  const navigate = useNavigate();
  const lastPublishedQueryRef = useRef("");
  const wasOpenRef = useRef(false);
  const [query, setQuery] = useState("");
  const [isSavedView, setIsSavedView] = useState(false);

  const trimmedQuery = query.trim();
  const debouncedQuery = useDebouncedValue(trimmedQuery, 300);
  const isResultsView = trimmedQuery.length > 0;
  const isAuthenticated = Boolean(getStoredAuthSession());
  const hasEnoughSearchQueryLength = trimmedQuery.length >= minSearchQueryLength;
  const hasEnoughDebouncedQueryLength = debouncedQuery.length >= minSearchQueryLength;
  const isWaitingForDebounce = hasEnoughSearchQueryLength && trimmedQuery !== debouncedQuery;

  const savedSearchesQuery = useSavedSearchesQuery(isOpen && isSavedView && isAuthenticated);
  const deleteSavedSearchMutation = useDeleteSavedSearchMutation();
  const searchHistoryQuery = useSearchHistoryQuery({ enabled: isOpen && !isSavedView && isAuthenticated });
  const deleteSearchHistoryMutation = useDeleteSearchHistoryMutation();

  const {
    data: quickSearchResults = [],
    error: quickSearchError,
    isError: isQuickSearchError,
    isFetching: isQuickSearchFetching,
    refetch: refetchQuickSearch,
  } = useQuickAdvertisementSearchQuery({
    enabled: isOpen && hasEnoughDebouncedQueryLength,
    query: debouncedQuery,
  });

  const { deleteItem: deleteRecentSearch, removingId: removingRecentSearchId } =
    useDelayedSearchDelete((id) => deleteSearchHistoryMutation.mutate(String(id)));
  const visibleRecentSearches = isAuthenticated ? (searchHistoryQuery.data ?? []) : [];
  const activeError = isResultsView
    ? hasEnoughSearchQueryLength && !isWaitingForDebounce && isQuickSearchError
      ? quickSearchError
      : null
    : searchHistoryQuery.isError
      ? searchHistoryQuery.error
      : null;

  useEffect(() => {
    if (!isOpen) { wasOpenRef.current = false; return; }
    if (!wasOpenRef.current) {
      setQuery(initialQuery);
      lastPublishedQueryRef.current = initialQuery.trim();
      setIsSavedView(initialView === "saved");
      wasOpenRef.current = true;
    }
  }, [initialQuery, initialView, isOpen]);

  useEffect(() => {
    if (!isOpen || !onQuerySearchChange || isSavedView) return;
    const nextQuery = hasEnoughSearchQueryLength ? trimmedQuery : "";
    if (nextQuery === lastPublishedQueryRef.current) return;
    lastPublishedQueryRef.current = nextQuery;
    onQuerySearchChange(nextQuery);
  }, [hasEnoughSearchQueryLength, isOpen, isSavedView, onQuerySearchChange, trimmedQuery]);

  const updateQuery = (nextQuery: string) => {
    setQuery(nextQuery);
    if (!nextQuery.trim() && !isSavedView && onQuerySearchChange && lastPublishedQueryRef.current !== "") {
      lastPublishedQueryRef.current = "";
      onQuerySearchChange("");
    }
  };

  const closeSearch = () => { setIsSavedView(false); setQuery(""); onClose(); };

  if (isSavedView) {
    return (
      <SavedSearchesView
        isOpen={isOpen}
        isError={savedSearchesQuery.isError}
        isLoading={savedSearchesQuery.isLoading}
        savedSearches={savedSearchesQuery.data ?? []}
        onBack={() => setIsSavedView(false)}
        onDelete={(id) => deleteSavedSearchMutation.mutate(String(id))}
        onRetry={() => void savedSearchesQuery.refetch()}
        onSelect={(item) => {
          closeSearch();
          if (item.url.startsWith("/")) navigate(item.url);
          else onSelectResult?.({ title: item.title });
        }}
      />
    );
  }

  if (!isResultsView && activeError) {
    return (
      <section className={`bg-surface absolute inset-0 z-[600] overflow-hidden ${isOpen ? "visible" : "invisible"}`} aria-hidden={!isOpen}>
        <RequestErrorState error={activeError} className="h-full" onRetry={() => void searchHistoryQuery.refetch()} />
      </section>
    );
  }

  return (
    <section
      className={`bg-surface text-on-surface absolute inset-0 z-[600] flex min-h-0 flex-col overflow-hidden [direction:rtl] ${isOpen ? "visible" : "invisible"}`}
      aria-hidden={!isOpen}
    >
      <div className="bg-surface-container shrink-0">
        <TopBar centerClassName="pr-1" centerSlot={<HomeSearchField isOpen={isOpen} query={query} onQueryChange={updateQuery} />} contentClassName="pl-4 pr-1" onBack={closeSearch} />
        <div className="flex h-11 items-center justify-between gap-4 px-4">
          <Typography as="p" variant="title" size="medium" weight="semibold" className="text-on-surface">
            {isResultsView ? "نتایج جستجو" : "جستجوهای اخیر"}
          </Typography>
          <Button unstyled className="text-primary flex shrink-0 items-center gap-1 text-sm leading-5 font-medium [direction:ltr]" onClick={() => setIsSavedView(true)} type="button">
            <LinearArrowLeft1 className="h-4 w-4" />
            <Typography as="span" variant="label" size="small" weight="medium" className="[direction:rtl]">ذخیره شده‌ها</Typography>
          </Button>
        </div>
      </div>

      <main className="bg-surface min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <HomeSearchMainContent
          isResultsView={isResultsView}
          hasEnoughSearchQueryLength={hasEnoughSearchQueryLength}
          minSearchQueryLength={minSearchQueryLength}
          isWaitingForDebounce={isWaitingForDebounce}
          isQuickSearchFetching={isQuickSearchFetching}
          isQuickSearchError={isQuickSearchError}
          quickSearchError={quickSearchError}
          quickSearchResults={quickSearchResults}
          isHistoryLoading={searchHistoryQuery.isLoading}
          isHistoryError={searchHistoryQuery.isError}
          historyError={searchHistoryQuery.error}
          visibleRecentSearches={visibleRecentSearches}
          removingRecentSearchId={removingRecentSearchId}
          onRetryQuickSearch={() => void refetchQuickSearch()}
          onRetryHistory={() => void searchHistoryQuery.refetch()}
          onDeleteRecent={deleteRecentSearch}
          onSelectResult={onSelectResult}
          onSelectRecent={(item) => {
            if (item.url) { setQuery(""); onClose(); navigate(item.url); return; }
            onSelectResult?.({ title: item.title });
          }}
        />
      </main>
    </section>
  );
}
