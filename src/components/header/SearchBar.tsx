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
      className={`group flex h-10 w-full items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] pl-3.5 pr-1 transition-colors focus-within:border-[#B91C1C] focus-within:bg-white hover:border-[#CBD5E1] dark:border-[#334155] dark:bg-[#0F172A] dark:hover:border-[#475569] dark:focus-within:border-[#B91C1C] ${className}`}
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
        className="min-w-0 flex-1 bg-transparent text-[13px] font-normal text-[#0F172A] placeholder:text-[#64748B] focus:outline-none dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8] [&::-webkit-search-cancel-button]:hidden"
      />

      {query.length > 0 && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search query"
          className="mr-1.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#E2E8F0]/60 hover:text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      <button
        type="submit"
        aria-label="Search"
        className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#B91C1C] px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] sm:px-4"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        <span className="hidden lg:inline">Search</span>
      </button>
    </form>
  );
}
