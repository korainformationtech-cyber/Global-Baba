"use client";

import { Search, X } from "lucide-react";
import { useId, useRef, type FormEvent, type KeyboardEvent } from "react";

interface SearchBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSubmitSearch: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/**
 * Prominent pill-shaped global search bar with clear and submit controls.
 */
export function SearchBar({
  query,
  onQueryChange,
  onSubmitSearch,
  placeholder = "Search across Material Handling, Lighting, Industrial Machines...",
  className = "",
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmitSearch(query.trim());
  };

  const handleClear = () => {
    onQueryChange("");
    onSubmitSearch("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && query.length > 0) {
      event.preventDefault();
      handleClear();
    }
  };

  return (
    <form
      role="search"
      aria-label="Global product and category search"
      onSubmit={handleSubmit}
      className={`group flex h-11 w-full items-center rounded-full border-2 border-[#DC2626] bg-white pl-4 pr-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all focus-within:border-[#B91C1C] focus-within:ring-4 focus-within:ring-[#DC2626]/15 hover:border-[#B91C1C] dark:border-[#EF4444] dark:bg-[#0F172A] dark:hover:border-[#F87171] dark:focus-within:border-[#F87171] dark:focus-within:ring-[#EF4444]/20 ${className}`}
    >
      <label htmlFor={inputId} className="sr-only">
        Search Globalbaba categories and equipment
      </label>
      <input
        id={inputId}
        ref={inputRef}
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent text-[13.5px] font-normal text-[#111827] placeholder:text-[#64748B] focus:outline-none dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8] [&::-webkit-search-cancel-button]:hidden"
      />

      {query.length > 0 && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search query"
          className="mr-1.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#F4F5F7] hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      <button
        type="submit"
        aria-label="Search"
        className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-4 text-[13px] font-semibold tracking-[-0.01em] text-white shadow-xs transition-all hover:from-[#B91C1C] hover:to-[#991B1B] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] sm:px-5"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        <span className="hidden lg:inline">Search</span>
      </button>
    </form>
  );
}
