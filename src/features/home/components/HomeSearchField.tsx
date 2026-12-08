import { useEffect, useRef } from "react";
import { SearchInputBar } from "../../../shared/ui/SearchBar";

export function HomeSearchField({
  isOpen,
  query,
  onQueryChange,
}: {
  isOpen: boolean;
  query: string;
  onQueryChange: (query: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const animationFrame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(animationFrame);
  }, [isOpen]);

  return (
    <SearchInputBar
      aria-label="جستجو"
      containerClassName="[direction:rtl]"
      inputClassName="home-search-input"
      onClear={() => onQueryChange("")}
      onValueChange={onQueryChange}
      placeholder="جستجو"
      ref={inputRef}
      showSearchIcon={false}
      size="compact"
      tabIndex={isOpen ? 0 : -1}
      type="search"
      value={query}
    />
  );
}
