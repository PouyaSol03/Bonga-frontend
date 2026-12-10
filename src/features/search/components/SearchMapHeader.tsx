import { memo, useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import type { SearchFilterChip } from "../searchMapData";

import BoldBookmarkSolid from "../../../shared/icons/BoldBookmarkSolid";
import LinearArrowRight2 from "../../../shared/icons/LinearArrowRight2";
import LinearBookmarkSolid from "../../../shared/icons/LinearBookmarkSolid";
import LinearCancelCircle from "../../../shared/icons/LinearCancelCircle";
import { useDebouncedValue } from "../../../shared/hooks/useDebouncedValue";
import { Button } from "../../../shared/ui/Button";
import { TopBar } from "../../../shared/components/TopBar";
import { SearchMapFilterChips } from "./SearchMapFilterChips";

type SearchMapHeaderProps = {
  queryLabel?: string;
  currentQuery?: string;
  savedCount?: number;
  isCurrentSearchSaved?: boolean;
  isSavingSearch?: boolean;
  isSaveSearchDisabled?: boolean;
  chips: SearchFilterChip[];
  onChipClick?: (chip: SearchFilterChip) => void;
  onChipRemove?: (chip: SearchFilterChip) => void;
  onQueryChange?: (query: string) => void;
  onSearchSubmit?: (query: string) => void;
  onSearchClick?: () => void;
  onSavedClick?: () => void;
  onBack?: () => void;
};

function SearchMapHeaderComponent({
  currentQuery = "",
  isCurrentSearchSaved = false,
  isSavingSearch = false,
  isSaveSearchDisabled = false,
  chips,
  onChipClick,
  onChipRemove,
  onQueryChange,
  onSearchSubmit,
  onSavedClick,
  onBack,
}: SearchMapHeaderProps) {
  const navigate = useNavigate();
  const [inputValue, setInputValue] = useState(currentQuery);
  const prevCurrentQueryRef = useRef(currentQuery);
  const shouldPublishRef = useRef(false);
  const debouncedQuery = useDebouncedValue(inputValue, 350);

  useEffect(() => {
    if (prevCurrentQueryRef.current === currentQuery) return;
    prevCurrentQueryRef.current = currentQuery;
    shouldPublishRef.current = false;
    setInputValue(currentQuery);
  }, [currentQuery]);

  useEffect(() => {
    if (!shouldPublishRef.current) return;
    if (debouncedQuery.trim() === currentQuery.trim()) return;
    shouldPublishRef.current = false;
    onQueryChange?.(debouncedQuery);
  }, [debouncedQuery, currentQuery, onQueryChange]);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    navigate("/home", { replace: true });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    shouldPublishRef.current = false;
    onSearchSubmit?.(inputValue);
  };

  const handleClear = () => {
    shouldPublishRef.current = false;
    setInputValue("");
    onQueryChange?.("");
  };

  return (
    <>
      <TopBar
        centerClassName="px-0"
        centerSlot={
          <form
            className="border-outline bg-surface flex h-12 w-full items-center gap-2 rounded-xl border px-3"
            onSubmit={handleSubmit}
          >
            <Button
              unstyled
              aria-label="بازگشت"
              className="text-on-surface grid h-8 w-8 shrink-0 place-items-center rounded-full"
              onClick={handleBack}
              type="button"
            >
              <LinearArrowRight2 className="h-5 w-5" />
            </Button>

            <span className="bg-outline h-6 w-px shrink-0" aria-hidden="true" />

            <input
              aria-label="جستجو در آگهی‌های نقشه"
              className="home-search-input text-on-surface caret-primary placeholder:text-on-surface-variant-low min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-right text-sm leading-5 font-normal outline-none"
              enterKeyHint="search"
              onChange={(event) => {
                shouldPublishRef.current = true;
                setInputValue(event.target.value);
              }}
              placeholder="جستجو در آگهی‌ها"
              type="search"
              value={inputValue}
            />

            {inputValue ? (
              <Button
                unstyled
                aria-label="پاک کردن جستجو"
                className="text-on-surface-variant-low grid h-7 w-7 shrink-0 place-items-center rounded-full"
                onClick={handleClear}
                type="button"
              >
                <LinearCancelCircle className="h-5 w-5" />
              </Button>
            ) : null}

            {onSavedClick ? (
              <Button
                unstyled
                aria-label={isCurrentSearchSaved ? "نمایش جستجوهای ذخیره شده" : "ذخیره جستجوی فعلی"}
                className="text-on-surface-variant grid h-8 w-8 shrink-0 place-items-center rounded-full disabled:opacity-40"
                disabled={isSavingSearch || isSaveSearchDisabled}
                onClick={onSavedClick}
                type="button"
              >
                {isCurrentSearchSaved ? (
                  <BoldBookmarkSolid className="text-primary h-5 w-5" />
                ) : (
                  <LinearBookmarkSolid className="h-5 w-5" />
                )}
              </Button>
            ) : null}
          </form>
        }
        className="bg-surface-container relative z-[700]"
        contentClassName="px-4"
        heightClassName="h-16"
        showBack={false}
      />

      <div className="bg-surface border-outline absolute inset-x-0 top-0 z-[500] border-b">
        <SearchMapFilterChips chips={chips} onChipClick={onChipClick} onChipRemove={onChipRemove} />
      </div>
    </>
  );
}

export const SearchMapHeader = memo(SearchMapHeaderComponent);
