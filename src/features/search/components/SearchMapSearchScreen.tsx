import { useEffect, useRef, useState } from "react";

import BoldBookmarkSolid from "../../../shared/icons/BoldBookmarkSolid";
import LinearBookmarkSolid from "../../../shared/icons/LinearBookmarkSolid";
import LinearCancelCircle from "../../../shared/icons/LinearCancelCircle";
import { TopBar } from "../../../shared/components/TopBar";
import { AdCardSkeleton } from "../../advertisements/components/AdCardSkeleton";
import SearchErrors from "../../home/components/SearchErrors";
import { getStoredAuthSession } from "../../../shared/auth/auth-storage";
import { useDeleteSearchHistoryMutation, useSearchHistoryQuery } from "../api/search-history.hooks";
import {
  useDeleteSavedSearchMutation,
  useSavedSearchesQuery,
  useSaveSearchMutation,
} from "../api/saved-search.hooks";
import type { SearchHistoryItem } from "../api/search-history.service";
import type { SavedSearchItem, SaveSearchInput } from "../api/saved-search.service";
import { Typography } from "../../../shared/ui/Typography";
import { Button } from "../../../shared/ui/Button";

type SearchMapSearchScreenProps = {
  initialQuery?: string;
  initialView?: "search" | "saved";
  isOpen: boolean;
  minSearchQueryLength?: number;
  onBack: () => void;
  onClose: () => void;
  onQueryChange: (query: string) => void;
  onSavedSelect: (item: SavedSearchItem) => void;
  onSubmit: (query: string) => void;
  saveInput?: SaveSearchInput | null;
};

const SWIPE_DELETE_THRESHOLD = 64;

function normalizeQuery(query: string) {
  return query.trim();
}

function toSavedSearchItem(item: SearchHistoryItem): SavedSearchItem {
  return {
    content: item.content,
    filters: item.filters,
    id: item.id,
    title: item.title,
    url: item.url,
  };
}

export function SearchMapSearchScreen({
  initialQuery = "",
  initialView = "search",
  isOpen,
  minSearchQueryLength = 1,
  onBack,
  onClose,
  onQueryChange,
  onSavedSelect,
  onSubmit,
  saveInput,
}: SearchMapSearchScreenProps) {
  const [query, setQuery] = useState(initialQuery);
  const [view, setView] = useState<"search" | "saved">(initialView);
  const [savedSearchUrl, setSavedSearchUrl] = useState<string | null>(null);
  const wasOpenRef = useRef(false);
  const lastPublishedQueryRef = useRef(normalizeQuery(initialQuery));
  const normalizedInitialQuery = normalizeQuery(initialQuery);
  const normalizedQuery = normalizeQuery(query);
  const isAuthenticated = Boolean(getStoredAuthSession());
  const {
    data: recentSearches = [],
    isError: isRecentSearchError,
    isLoading: isRecentSearchLoading,
    refetch: refetchRecentSearches,
  } = useSearchHistoryQuery({
    enabled: isOpen && view === "search" && isAuthenticated && !normalizedQuery,
  });
  const {
    data: savedSearches = [],
    isError: isSavedSearchError,
    isLoading: isSavedSearchLoading,
    refetch: refetchSavedSearches,
  } = useSavedSearchesQuery(isOpen && view === "saved" && isAuthenticated);
  const saveMutation = useSaveSearchMutation();
  const deleteMutation = useDeleteSavedSearchMutation();
  const deleteHistoryMutation = useDeleteSearchHistoryMutation();
  const isCurrentSearchSaved = Boolean(
    saveInput &&
    (savedSearchUrl === saveInput.url || savedSearches.some((item) => item.url === saveInput.url)),
  );

  const saveCurrentSearch = () => {
    if (!saveInput || saveMutation.isPending || isCurrentSearchSaved) return;

    saveMutation.mutate(saveInput, {
      onSuccess: () => setSavedSearchUrl(saveInput.url),
    });
  };

  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      return;
    }

    if (wasOpenRef.current) return;

    const nextInitialQuery = normalizeQuery(initialQuery);
    setQuery(initialQuery);
    setView(initialView);
    lastPublishedQueryRef.current = nextInitialQuery;
    wasOpenRef.current = true;
  }, [initialQuery, initialView, isOpen]);

  useEffect(() => {
    if (!isOpen || !wasOpenRef.current) return;
    if (normalizedInitialQuery === lastPublishedQueryRef.current) return;

    setQuery(initialQuery);
    lastPublishedQueryRef.current = normalizedInitialQuery;
  }, [initialQuery, isOpen, normalizedInitialQuery]);

  const publishQuery = (nextQuery: string, closeAfterPublish = false) => {
    const normalized = normalizeQuery(nextQuery);

    if (normalized.length < minSearchQueryLength) return;

    lastPublishedQueryRef.current = normalized;
    onSubmit(normalized);

    if (closeAfterPublish) onClose();
  };

  const handleDebouncedQueryChange = (nextQuery: string) => {
    const normalized = normalizeQuery(nextQuery);

    if (normalized === lastPublishedQueryRef.current) return;

    lastPublishedQueryRef.current = normalized;
    onQueryChange(normalized);
  };

  const handleBack = () => {
    const normalized = normalizeQuery(query);

    if (
      view === "search" &&
      normalized.length >= minSearchQueryLength &&
      normalized !== lastPublishedQueryRef.current
    ) {
      lastPublishedQueryRef.current = normalized;
      onQueryChange(normalized);
    }

    onBack();
  };

  return (
    <section
      aria-hidden={!isOpen}
      className={`bg-surface text-on-surface absolute inset-0 z-[600] flex min-h-0 flex-col overflow-hidden [direction:rtl] ${
        isOpen ? "visible" : "pointer-events-none invisible"
      }`}
    >
      <div className="bg-surface-container shrink-0 py-2.5">
        <TopBar
          centerClassName="px-2"
          centerSlot={
            <SearchMapField
              isSaveDisabled={!saveInput}
              isSaved={isCurrentSearchSaved}
              isSaving={saveMutation.isPending}
              isOpen={isOpen}
              onDebouncedQueryChange={handleDebouncedQueryChange}
              onQueryChange={setQuery}
              onSavedClick={saveCurrentSearch}
              onSubmit={() => publishQuery(query, true)}
              query={query}
            />
          }
          contentClassName="px-2"
          onBack={view === "saved" ? () => setView("search") : handleBack}
        />
        <div className="flex h-11 items-center justify-start px-4">
          <Typography
            as="h2"
            variant="title"
            size="medium"
            weight="medium"
            className="text-on-surface m-0 text-right text-base leading-6 font-medium"
          >
            {view === "saved"
              ? "جستجوهای ذخیره شده"
              : normalizedQuery
                ? "جستجو در آگهی‌های نقشه"
                : "جستجوهای اخیر"}
          </Typography>
        </div>
      </div>

      <main className="bg-surface min-h-0 flex-1 overflow-x-hidden overflow-y-auto pt-4">
        {view === "saved" ? (
          <div className="flex flex-col">
            {saveInput ? (
              <div className="border-outline border-b px-4 pb-4">
                <Button
                  unstyled
                  className="bg-primary text-on-primary flex h-11 w-full items-center justify-center rounded-xl px-4 text-sm font-bold disabled:opacity-50"
                  disabled={saveMutation.isPending || isCurrentSearchSaved}
                  onClick={() => saveMutation.mutate(saveInput)}
                  type="button"
                >
                  {saveMutation.isPending
                    ? "در حال ذخیره..."
                    : isCurrentSearchSaved
                      ? "این جستجو ذخیره شده است"
                      : "ذخیره جستجوی فعلی"}
                </Button>
                {saveMutation.isError ? (
                  <Typography
                    as="p"
                    variant="body"
                    size="small"
                    weight="regular"
                    className="text-error m-0 pt-2 text-center text-xs"
                  >
                    ذخیره جستجو انجام نشد. دوباره تلاش کنید.
                  </Typography>
                ) : null}
              </div>
            ) : null}

            {isSavedSearchLoading ? (
              <div className="flex flex-col gap-4 px-4 py-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div className="bg-surface-container h-20 rounded-xl" key={index} />
                ))}
              </div>
            ) : isSavedSearchError ? (
              <Button
                unstyled
                className="border-primary text-primary mx-4 my-8 rounded-xl border px-4 py-3 text-sm font-medium"
                onClick={() => void refetchSavedSearches()}
                type="button"
              >
                دریافت جستجوهای ذخیره‌شده ناموفق بود؛ تلاش دوباره
              </Button>
            ) : savedSearches.length > 0 ? (
              savedSearches.map((item) => (
                <SavedSearchRow
                  isDeleting={deleteMutation.isPending && deleteMutation.variables === item.id}
                  item={item}
                  key={item.id}
                  onDelete={() => deleteMutation.mutate(item.id)}
                  onSelect={() => {
                    onSavedSelect(item);
                    onClose();
                  }}
                />
              ))
            ) : (
              <SearchErrors className="min-h-[360px]" variant="no-saved-search" />
            )}
          </div>
        ) : normalizedQuery ? (
          <div className="flex flex-col">
            <Button
              unstyled
              className="border-outline bg-surface flex min-h-[72px] w-full items-center justify-between gap-4 border-b px-4 py-3 text-right [direction:ltr]"
              onClick={() => publishQuery(query, true)}
              type="button"
            >
              <Typography
                as="span"
                variant="label"
                size="small"
                weight="medium"
                className="bg-primary-container text-primary shrink-0 rounded-full px-2.5 py-1 text-xs leading-4 font-medium [direction:rtl]"
              >
                جستجو
              </Typography>
              <Typography
                as="span"
                variant="body"
                size="medium"
                weight="regular"
                className="flex min-w-0 flex-1 flex-col items-start [direction:rtl]"
              >
                <strong className="text-on-surface text-base leading-6 font-normal">
                  جستجوی «{normalizedQuery}»
                </strong>
                <Typography
                  as="span"
                  variant="body"
                  size="medium"
                  weight="regular"
                  className="text-on-surface-variant-low text-sm leading-5 font-normal"
                >
                  عبارت مستقیماً به جستجوی آگهی‌های نقشه ارسال می‌شود
                </Typography>
              </Typography>
            </Button>
          </div>
        ) : isRecentSearchLoading ? (
          <div className="bg-surface-container flex flex-col" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, index) => (
              <AdCardSkeleton key={index} />
            ))}
          </div>
        ) : isRecentSearchError ? (
          <Button
            unstyled
            className="border-primary text-primary mx-4 my-8 rounded-xl border px-4 py-3 text-sm font-medium"
            onClick={() => void refetchRecentSearches()}
            type="button"
          >
            دریافت جستجوهای اخیر ناموفق بود؛ تلاش دوباره
          </Button>
        ) : recentSearches.length > 0 ? (
          <div className="flex flex-col">
            {recentSearches.map((item) => (
              <SavedSearchRow
                isDeleting={
                  deleteHistoryMutation.isPending && deleteHistoryMutation.variables === item.id
                }
                item={toSavedSearchItem(item)}
                key={item.id}
                onDelete={() => deleteHistoryMutation.mutate(item.id)}
                onSelect={() => {
                  onSavedSelect(toSavedSearchItem(item));
                  onClose();
                }}
              />
            ))}
          </div>
        ) : (
          <SearchErrors className="min-h-[360px]" variant="no-search" />
        )}
      </main>
    </section>
  );
}

function SavedSearchRow({
  isDeleting,
  item,
  onDelete,
  onSelect,
}: {
  isDeleting: boolean;
  item: SavedSearchItem;
  onDelete: () => void;
  onSelect: () => void;
}) {
  const pointerStartXRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);
  const [dragOffset, setDragOffset] = useState(0);

  const finishSwipe = (event?: React.PointerEvent<HTMLElement>) => {
    if (event && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (dragOffset >= SWIPE_DELETE_THRESHOLD && !isDeleting) onDelete();
    const shouldSuppressClick = didSwipeRef.current;
    setDragOffset(0);
    pointerStartXRef.current = null;
    if (shouldSuppressClick) {
      window.setTimeout(() => {
        didSwipeRef.current = false;
      }, 0);
    }
  };

  return (
    <article
      className={`border-outline bg-error-container relative min-h-[92px] overflow-hidden border-b select-none last:border-b-0 ${isDeleting ? "opacity-60" : ""}`}
      onPointerCancel={finishSwipe}
      onPointerDown={(event) => {
        if (isDeleting) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        if ((event.target as HTMLElement).closest("[data-delete-action='true']")) return;
        pointerStartXRef.current = event.clientX;
        didSwipeRef.current = false;
      }}
      onPointerMove={(event) => {
        if (pointerStartXRef.current === null || isDeleting) return;
        const offset = Math.min(80, Math.max(0, event.clientX - pointerStartXRef.current));
        if (offset > 5) {
          if (!didSwipeRef.current) {
            didSwipeRef.current = true;
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.setPointerCapture(event.pointerId);
            }
          }
          setDragOffset(offset);
        } else if (didSwipeRef.current) {
          setDragOffset(offset);
        }
      }}
      onPointerUp={finishSwipe}
      style={{ touchAction: "pan-y" }}
    >
      <Button
        unstyled
        aria-label={`حذف ${item.title}`}
        className="bg-error-container text-error absolute inset-y-0 left-0 flex w-20 items-center justify-center text-sm font-medium"
        data-delete-action="true"
        disabled={isDeleting}
        onClick={onDelete}
        type="button"
      >
        حذف
      </Button>
      <Button
        unstyled
        className="bg-surface relative flex min-h-[92px] w-full flex-col justify-center px-4 py-4 text-right transition-transform duration-150 ease-out"
        disabled={isDeleting}
        onClick={() => {
          if (!didSwipeRef.current) onSelect();
        }}
        style={{ transform: `translateX(${dragOffset}px)` }}
        type="button"
      >
        <strong className="text-on-surface block text-base leading-6 font-medium">
          {item.title}
        </strong>
        {item.content.length > 0 ? (
          <Typography
            as="span"
            variant="body"
            size="medium"
            weight="regular"
            className="mt-2 flex flex-wrap gap-2"
          >
            {item.content.map((tag) => (
              <Typography
                as="span"
                variant="label"
                size="small"
                weight="medium"
                className="bg-surface-container-high text-on-surface-variant rounded-md px-2 py-1 text-xs leading-4 font-medium"
                key={tag}
              >
                {tag}
              </Typography>
            ))}
          </Typography>
        ) : null}
      </Button>
    </article>
  );
}

function SearchMapField({
  isSaveDisabled,
  isSaved,
  isSaving,
  isOpen,
  onDebouncedQueryChange,
  onQueryChange,
  onSavedClick,
  onSubmit,
  query,
}: {
  isSaveDisabled: boolean;
  isSaved: boolean;
  isSaving: boolean;
  isOpen: boolean;
  onDebouncedQueryChange: (query: string) => void;
  onQueryChange: (query: string) => void;
  onSavedClick: () => void;
  onSubmit: () => void;
  query: string;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = (value: string) => {
    onQueryChange(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onDebouncedQueryChange(value);
    }, 300);
  };

  const handleClear = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    onQueryChange("");
    onDebouncedQueryChange("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    onDebouncedQueryChange(query);
    onSubmit();
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen || !inputRef.current) return;
    const screenEl = inputRef.current.closest("section");
    const activeEl = document.activeElement;
    if (activeEl !== inputRef.current && (!activeEl || !screenEl?.contains(activeEl))) {
      inputRef.current.focus();
    }
  });

  return (
    <form
      className={`bg-surface focus-within:outline-primary/25 flex h-12 w-full min-w-0 items-center rounded-[12px] border pl-3 text-right transition focus-within:outline-3 focus-within:outline-offset-[-3px] ${
        query ? "border-primary" : "border-outline"
      }`}
      dir="rtl"
      onSubmit={handleSubmit}
    >
      <Button
        unstyled
        aria-label={isSaved ? "جستجو ذخیره شده است" : "ذخیره جستجوی فعلی"}
        aria-pressed={isSaved}
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-transparent transition-colors disabled:cursor-not-allowed ${
          isSaved || isSaving
            ? "text-on-surface"
            : "text-on-surface-variant active:bg-primary-container"
        }`}
        disabled={isSaveDisabled || isSaving || isSaved}
        onClick={onSavedClick}
        tabIndex={isOpen ? 0 : -1}
        type="button"
      >
        {isSaved || isSaving ? (
          <BoldBookmarkSolid className="h-6 w-6" />
        ) : (
          <LinearBookmarkSolid className="h-6 w-6" />
        )}
      </Button>
      <div aria-hidden="true" className="bg-outline me-3 h-6 w-px shrink-0" />
      <input
        ref={inputRef}
        aria-label="جستجو در آگهی‌های نقشه"
        autoFocus={isOpen}
        enterKeyHint="search"
        className="home-search-input text-on-surface caret-primary placeholder:text-on-surface-variant-low min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-right text-base leading-6 font-normal outline-none"
        onChange={(event) => handleChange(event.target.value)}
        placeholder="جستجو در آگهی‌ها"
        tabIndex={isOpen ? 0 : -1}
        type="search"
        value={query}
      />
      {query ? (
        <Button
          unstyled
          aria-label="پاک کردن جستجو"
          className="text-on-surface-variant-low active:bg-surface-container grid h-8 w-8 shrink-0 place-items-center rounded-full transition"
          onClick={handleClear}
          tabIndex={isOpen ? 0 : -1}
          type="button"
        >
          <LinearCancelCircle aria-hidden="true" className="h-6 w-6" />
        </Button>
      ) : null}
    </form>
  );
}
