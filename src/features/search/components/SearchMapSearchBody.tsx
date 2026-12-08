import { Button } from "../../../shared/ui/Button";
import { Typography } from "../../../shared/ui/Typography";
import { AdCardSkeleton } from "../../advertisements/components/AdCardSkeleton";
import SearchErrors from "../../home/components/SearchErrors";
import type { SavedSearchItem, SaveSearchInput } from "../api/saved-search.service";
import type { SearchHistoryItem } from "../api/search-history.service";
import { SwipeableSearchRecordRow } from "./SwipeableSearchRecordRow";

function toSavedSearchItem(item: SearchHistoryItem): SavedSearchItem {
  return { content: item.content, filters: item.filters, id: item.id, title: item.title, url: item.url };
}

export function SearchMapSearchBody({
  view,
  normalizedQuery,
  saveInput,
  isCurrentSearchSaved,
  isSavedSearchLoading,
  isSavedSearchError,
  savedSearches,
  deletingSavedId,
  isRecentSearchLoading,
  isRecentSearchError,
  recentSearches,
  deletingHistoryId,
  onSaveCurrentSearch,
  onRefetchSaved,
  onDeleteSaved,
  onRefetchRecent,
  onDeleteRecent,
  onSelectSaved,
  onPublishQuery,
}: {
  view: "search" | "saved";
  normalizedQuery: string;
  saveInput?: SaveSearchInput | null;
  isCurrentSearchSaved: boolean;
  isSavedSearchLoading: boolean;
  isSavedSearchError: boolean;
  savedSearches: SavedSearchItem[];
  deletingSavedId?: string;
  isRecentSearchLoading: boolean;
  isRecentSearchError: boolean;
  recentSearches: SearchHistoryItem[];
  deletingHistoryId?: string;
  onSaveCurrentSearch: () => void;
  onRefetchSaved: () => void;
  onDeleteSaved: (id: string) => void;
  onRefetchRecent: () => void;
  onDeleteRecent: (id: string) => void;
  onSelectSaved: (item: SavedSearchItem) => void;
  onPublishQuery: () => void;
}) {
  if (view === "saved") {
    return (
      <div className="flex flex-col">
        {saveInput ? (
          <div className="border-outline border-b px-4 pb-4">
            <Button
              unstyled
              className="bg-primary text-on-primary flex h-11 w-full items-center justify-center rounded-xl px-4 text-sm font-bold disabled:opacity-50"
              onClick={onSaveCurrentSearch}
              type="button"
            >
              {isCurrentSearchSaved ? "حذف از جستجوهای ذخیره شده" : "ذخیره جستجوی فعلی"}
            </Button>
          </div>
        ) : null}
        {isSavedSearchLoading ? (
          <div className="flex flex-col gap-4 px-4 py-4">
            {[0, 1, 2].map((idx) => <div className="bg-surface-container h-20 rounded-xl" key={idx} />)}
          </div>
        ) : isSavedSearchError ? (
          <Button unstyled className="border-primary text-primary mx-4 my-8 rounded-xl border px-4 py-3 text-sm font-medium" onClick={onRefetchSaved} type="button">
            دریافت جستجوهای ذخیره‌شده ناموفق بود؛ تلاش دوباره
          </Button>
        ) : savedSearches.length > 0 ? (
          savedSearches.map((item) => (
            <SwipeableSearchRecordRow
              variant="map"
              isDeleting={deletingSavedId === item.id}
              item={item}
              key={item.id}
              onDelete={() => onDeleteSaved(item.id)}
              onSelect={() => onSelectSaved(item)}
            />
          ))
        ) : (
          <SearchErrors className="min-h-[360px]" variant="no-saved-search" />
        )}
      </div>
    );
  }

  if (normalizedQuery) {
    return (
      <div className="flex flex-col">
        <Button
          unstyled
          className="border-outline bg-surface flex min-h-[72px] w-full items-center justify-between gap-4 border-b px-4 py-3 text-right [direction:ltr]"
          onClick={onPublishQuery}
          type="button"
        >
          <Typography as="span" variant="label" size="small" weight="medium" className="bg-primary-container text-primary shrink-0 rounded-full px-2.5 py-1 [direction:rtl]">
            جستجو
          </Typography>
          <span className="flex min-w-0 flex-1 flex-col items-start [direction:rtl]">
            <strong className="text-on-surface text-base leading-6 font-normal">جستجوی «{normalizedQuery}»</strong>
            <Typography as="span" variant="body" size="medium" weight="regular" className="text-on-surface-variant-low">
              عبارت مستقیماً به جستجوی آگهی‌های نقشه ارسال می‌شود
            </Typography>
          </span>
        </Button>
      </div>
    );
  }

  if (isRecentSearchLoading) {
    return (
      <div className="bg-surface-container flex flex-col" aria-hidden="true">
        {[0, 1, 2, 3].map((idx) => <AdCardSkeleton key={idx} />)}
      </div>
    );
  }

  if (isRecentSearchError) {
    return (
      <Button unstyled className="border-primary text-primary mx-4 my-8 rounded-xl border px-4 py-3 text-sm font-medium" onClick={onRefetchRecent} type="button">
        دریافت جستجوهای اخیر ناموفق بود؛ تلاش دوباره
      </Button>
    );
  }

  if (recentSearches.length > 0) {
    return (
      <div className="flex flex-col">
        {recentSearches.map((item) => (
          <SwipeableSearchRecordRow
            variant="map"
            isDeleting={deletingHistoryId === item.id}
            item={toSavedSearchItem(item)}
            key={item.id}
            onDelete={() => onDeleteRecent(item.id)}
            onSelect={() => onSelectSaved(toSavedSearchItem(item))}
          />
        ))}
      </div>
    );
  }

  return <SearchErrors className="min-h-[360px]" variant="no-search" />;
}
