import { TopBar } from "../../../shared/components/TopBar";
import { Button } from "../../../shared/ui/Button";
import type { SavedSearchItem } from "../../search/api/saved-search.service";
import { SwipeableSearchRecordRow } from "../../search/components/SwipeableSearchRecordRow";
import { useDelayedSearchDelete } from "../../search/hooks/useDelayedSearchDelete";
import SearchErrors from "./SearchErrors";
import { SearchRowsSkeleton } from "./SearchRowsSkeleton";

export function SavedSearchesView({
  isOpen,
  isError,
  isLoading,
  savedSearches,
  onBack,
  onDelete,
  onRetry,
  onSelect,
}: {
  isOpen: boolean;
  isError: boolean;
  isLoading: boolean;
  savedSearches: SavedSearchItem[];
  onBack: () => void;
  onDelete: (id: string | number) => void;
  onRetry: () => void;
  onSelect: (item: SavedSearchItem) => void;
}) {
  const { deleteItem: deleteSavedSearch, removingId: removingSavedSearchId } =
    useDelayedSearchDelete(onDelete);

  return (
    <section
      className={`bg-surface text-on-surface absolute inset-0 z-[600] flex min-h-0 flex-col overflow-hidden [direction:rtl] ${
        isOpen ? "visible" : "invisible"
      }`}
      aria-hidden={!isOpen}
    >
      <TopBar onBack={onBack} title="جستجوی ذخیره شده" />

      <main className="bg-surface min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        {isLoading ? (
          <SearchRowsSkeleton variant="records" />
        ) : isError ? (
          <Button
            unstyled
            className="border-primary text-primary mx-4 my-8 rounded-xl border px-4 py-3 text-sm font-medium"
            onClick={onRetry}
            type="button"
          >
            دریافت جستجوهای ذخیره‌شده ناموفق بود؛ تلاش دوباره
          </Button>
        ) : savedSearches.length > 0 ? (
          <div className="bg-surface flex flex-col">
            {savedSearches.map((item) => (
              <SwipeableSearchRecordRow
                variant="home"
                item={item}
                isDeleting={removingSavedSearchId === item.id}
                key={item.id}
                onDelete={() => deleteSavedSearch(item.id)}
                onSelect={() => onSelect(item)}
              />
            ))}
          </div>
        ) : (
          <SearchErrors variant="no-saved-search" />
        )}
      </main>
    </section>
  );
}
