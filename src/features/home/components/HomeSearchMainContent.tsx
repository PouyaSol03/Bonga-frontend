import { RequestErrorState } from "../../../shared/components/ErrorState";
import { toPersianDigits } from "../../../shared/lib/numberUtils";
import { Typography } from "../../../shared/ui/Typography";
import type { SearchHistoryItem } from "../../search/api/search-history.service";
import { SwipeableSearchRecordRow } from "../../search/components/SwipeableSearchRecordRow";
import type { QuickAdvertisementSearchItem } from "../api/quick-advertisement-search.service";
import { QuickSearchResultRow } from "./QuickSearchResultRow";
import SearchErrors from "./SearchErrors";
import { SearchRowsSkeleton } from "./SearchRowsSkeleton";

export function HomeSearchMainContent({
  isResultsView,
  hasEnoughSearchQueryLength,
  minSearchQueryLength,
  isWaitingForDebounce,
  isQuickSearchFetching,
  isQuickSearchError,
  quickSearchError,
  quickSearchResults,
  isHistoryLoading,
  isHistoryError,
  historyError,
  visibleRecentSearches,
  removingRecentSearchId,
  onRetryQuickSearch,
  onRetryHistory,
  onDeleteRecent,
  onSelectResult,
  onSelectRecent,
}: {
  isResultsView: boolean;
  hasEnoughSearchQueryLength: boolean;
  minSearchQueryLength: number;
  isWaitingForDebounce: boolean;
  isQuickSearchFetching: boolean;
  isQuickSearchError: boolean;
  quickSearchError: unknown;
  quickSearchResults: QuickAdvertisementSearchItem[];
  isHistoryLoading: boolean;
  isHistoryError: boolean;
  historyError: unknown;
  visibleRecentSearches: SearchHistoryItem[];
  removingRecentSearchId: string | number | null;
  onRetryQuickSearch: () => void;
  onRetryHistory: () => void;
  onDeleteRecent: (id: string | number) => void;
  onSelectResult?: (item: { formCode?: string; title: string }) => void;
  onSelectRecent: (item: SearchHistoryItem) => void;
}) {
  if (isResultsView) {
    if (!hasEnoughSearchQueryLength) {
      return (
        <Typography as="p" variant="body" size="small" weight="regular" className="text-on-surface-variant-low m-0 px-4 py-3 text-right">
          برای دریافت نتایج، حداقل {toPersianDigits(String(minSearchQueryLength))} کاراکتر وارد کنید.
        </Typography>
      );
    }
    if (isWaitingForDebounce || isQuickSearchFetching) return <SearchRowsSkeleton variant="results" />;
    if (isQuickSearchError) {
      return <RequestErrorState error={quickSearchError} className="min-h-full" onRetry={onRetryQuickSearch} />;
    }
    if (quickSearchResults.length > 0) {
      return (
        <div className="bg-surface flex flex-col pt-4">
          {quickSearchResults.map((item) => (
            <QuickSearchResultRow
              item={item}
              key={`${item.formCode}-${item.category}-${item.title}`}
              onSelect={() => onSelectResult?.({ formCode: item.formCode, title: item.title })}
            />
          ))}
        </div>
      );
    }
    return <SearchErrors variant="no-search" />;
  }

  if (isHistoryLoading) return <SearchRowsSkeleton variant="records" />;
  if (isHistoryError) {
    return <RequestErrorState error={historyError} className="min-h-full" onRetry={onRetryHistory} />;
  }
  if (visibleRecentSearches.length > 0) {
    return (
      <div className="bg-surface flex flex-col">
        {visibleRecentSearches.map((item) => (
          <SwipeableSearchRecordRow
            variant="home"
            item={item}
            isDeleting={removingRecentSearchId === item.id}
            key={item.id}
            onDelete={() => onDeleteRecent(item.id)}
            onSelect={() => onSelectRecent(item)}
          />
        ))}
      </div>
    );
  }
  return <SearchErrors variant="no-search" />;
}
