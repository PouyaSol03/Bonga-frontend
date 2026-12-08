import { useEffect, useRef } from "react";

import BoldBookmarkSolid from "../../../shared/icons/BoldBookmarkSolid";
import LinearBookmarkSolid from "../../../shared/icons/LinearBookmarkSolid";
import LinearCancelCircle from "../../../shared/icons/LinearCancelCircle";
import { Button } from "../../../shared/ui/Button";

export function SearchMapField({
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
  const inputRef = useRef<HTMLInputElement>(null);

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
        aria-label={isSaved ? "حذف جستجوی ذخیره شده" : "ذخیره جستجوی فعلی"}
        aria-pressed={isSaved}
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-transparent transition-colors disabled:cursor-not-allowed ${
          isSaved || isSaving
            ? "text-on-surface"
            : "text-on-surface-variant active:bg-primary-container"
        }`}
        disabled={isSaveDisabled || isSaving}
        onClick={onSavedClick}
        tabIndex={isOpen ? 0 : -1}
        type="button"
      >
        {isSaved ? <BoldBookmarkSolid className="h-6 w-6" /> : <LinearBookmarkSolid className="h-6 w-6" />}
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
