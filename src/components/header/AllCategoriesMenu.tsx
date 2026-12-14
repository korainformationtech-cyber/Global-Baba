"use client";

import { ArrowRight, ChevronRight, Menu } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CategoryIcon } from "@/components/icons/CategoryIcon";
import { SubcategoryIcon } from "@/components/icons/SubcategoryIcon";
import { CATEGORIES } from "@/data/shell-data";
import type { CategoryId, CategoryItem } from "@/types/shell";

interface AllCategoriesMenuProps {
  activeCategory: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId | null) => void;
}

const CLOSE_DELAY_MS = 120;
const HOVER_CLICK_GUARD_MS = 250;

/**
 * Alibaba-style hover-activated "All categories" trigger and contained two-pane mega popover.
 */
export function AllCategoriesMenu({
  activeCategory,
  onSelectCategory,
}: AllCategoriesMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredCategoryId, setHoveredCategoryId] = useState<CategoryId>(
    activeCategory ?? CATEGORIES[0].id,
  );
  const closeTimerRef = useRef<number | null>(null);
  const lastHoverOpenAtRef = useRef<number>(0);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenu = useCallback(
    (fromHover = false) => {
      clearCloseTimer();
      if (!isOpen) {
        setHoveredCategoryId(activeCategory ?? CATEGORIES[0].id);
        if (fromHover) {
          lastHoverOpenAtRef.current = Date.now();
        }
        setIsOpen(true);
      }
    },
    [isOpen, activeCategory, clearCloseTimer],
  );

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, CLOSE_DELAY_MS);
  }, [clearCloseTimer]);

  const closeImmediately = useCallback(() => {
    clearCloseTimer();
    setIsOpen(false);
  }, [clearCloseTimer]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeImmediately();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeImmediately]);

  const activeHoveredCategory: CategoryItem =
    CATEGORIES.find((category) => category.id === hoveredCategoryId) ??
    CATEGORIES[0];
  const selectedCategory = activeCategory
    ? CATEGORIES.find((category) => category.id === activeCategory)
    : undefined;

  return (
    <div
      className="flex items-center gap-3"
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          closeImmediately();
        }
      }}
    >
      {/* Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onMouseEnter={() => openMenu(true)}
        onMouseLeave={scheduleClose}
        onFocus={() => openMenu(false)}
        onClick={() => {
          if (isOpen) {
            if (Date.now() - lastHoverOpenAtRef.current < HOVER_CLICK_GUARD_MS) {
              return;
            }
            closeImmediately();
          } else {
            openMenu(false);
          }
        }}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className={`relative inline-flex h-11 items-center gap-2 text-[13px] font-medium tracking-[-0.005em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
          isOpen
            ? "text-[#111827] dark:text-[#F8FAFC]"
            : "text-[#334155] hover:text-[#111827] dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
        }`}
      >
        <Menu className="h-4 w-4 shrink-0 stroke-[1.75]" aria-hidden="true" />
        <span>All categories</span>
        <span
          aria-hidden="true"
          className={`absolute -bottom-[1px] left-0 right-0 h-[2px] bg-[#DC2626] transition-all duration-200 dark:bg-[#EF4444] ${
            isOpen ? "scale-x-100 opacity-100" : "scale-x-90 opacity-0"
          }`}
        />
      </button>

      {selectedCategory && (
        <button
          type="button"
          onClick={() => onSelectCategory(null)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/25 bg-[#EFF6FF] px-3 py-1 text-[12px] font-medium text-[#1D4ED8] transition-colors hover:bg-[#DBEAFE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:border-[#3B82F6]/35 dark:bg-blue-500/15 dark:text-[#60A5FA] dark:hover:bg-blue-500/25"
        >
          <span>{selectedCategory.name}</span>
          <span aria-hidden="true" className="text-[#2563EB] dark:text-[#60A5FA]">
            ×
          </span>
        </button>
      )}

      {/* Backdrop Dimming Overlay */}
      <div
        aria-hidden="true"
        onClick={closeImmediately}
        className={`absolute left-0 right-0 top-full z-40 h-screen bg-slate-900/25 transition-opacity duration-200 motion-reduce:transition-none dark:bg-black/55 ${
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Contained Two-Pane Mega Popover */}
      <div
        role="region"
        aria-label="All categories menu"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`pointer-events-none absolute left-0 right-0 top-full z-50 transition-all duration-200 ease-out motion-reduce:transition-none ${
          isOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-1.5 opacity-0"
        }`}
      >
        <div className="mx-auto w-full max-w-7xl px-4">
          <div
            onMouseEnter={() => openMenu(false)}
            onMouseLeave={scheduleClose}
            className={`flex max-h-[calc(100dvh-9.5rem)] w-[920px] max-w-full overflow-hidden rounded-b-2xl border-x border-b border-t border-[#E5E7EB] bg-white shadow-[0_20px_48px_rgba(15,23,42,0.12)] dark:border-[#1F2937] dark:bg-[#111827] dark:shadow-[0_20px_48px_rgba(0,0,0,0.6)] lg:max-h-[min(640px,calc(100dvh-10.25rem))] ${
              isOpen ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            {/* Left Category Rail */}
            <div className="w-64 shrink-0 overflow-y-auto overscroll-contain border-r border-[#E5E7EB] py-2.5 [scrollbar-width:thin] [scrollbar-color:#CBD5E1_transparent] dark:border-[#1F2937] dark:[scrollbar-color:#334155_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/80 [&::-webkit-scrollbar-track]:bg-transparent dark:[&::-webkit-scrollbar-thumb]:bg-slate-700/80">
              <ul>
                {CATEGORIES.map((category) => {
                  const isHovered = category.id === activeHoveredCategory.id;
                  const isSelected = category.id === activeCategory;
                  return (
                    <li key={category.id}>
                      <Link
                        href={`/categories/${category.id}`}
                        tabIndex={isOpen ? 0 : -1}
                        onMouseEnter={() => setHoveredCategoryId(category.id)}
                        onFocus={() => setHoveredCategoryId(category.id)}
                        onClick={closeImmediately}
                        className={`flex w-full items-center justify-between gap-3 border-l-[3px] px-4 py-2.5 text-left text-[13.5px] leading-5 transition-colors ${
                          isHovered
                            ? "border-[#DC2626] bg-[#F4F5F7] font-semibold text-[#111827] dark:border-[#EF4444] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                            : "border-transparent bg-white font-medium text-[#334155] hover:bg-[#F4F5F7] hover:text-[#111827] dark:bg-[#111827] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]/70 dark:hover:text-[#F8FAFC]"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <CategoryIcon
                            name={category.icon}
                            className="h-[18px] w-[18px] shrink-0 stroke-[1.6]"
                          />
                          <span className="truncate">{category.name}</span>
                        </span>

                        <span className="flex shrink-0 items-center gap-1.5">
                          {isSelected && (
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-[#DC2626] dark:bg-[#EF4444]"
                              aria-label="Active filter"
                            />
                          )}
                          <ChevronRight
                            className={`h-4 w-4 transition-colors ${
                              isHovered
                                ? "text-[#111827] dark:text-[#F8FAFC]"
                                : "text-[#94A3B8]"
                            }`}
                            aria-hidden="true"
                          />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Right Subcategory / Fields Panel */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E5E7EB]/80 px-5 pb-3 pt-5 dark:border-[#1F2937]">
                <h3 className="font-display text-[16px] font-bold tracking-[-0.015em] text-[#111827] dark:text-[#F8FAFC]">
                  {activeHoveredCategory.name}
                </h3>

                <Link
                  href={`/categories/${activeHoveredCategory.id}`}
                  tabIndex={isOpen ? 0 : -1}
                  onClick={closeImmediately}
                  className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:text-[#60A5FA] dark:hover:text-[#93C5FD]"
                >
                  <span>View all {activeHoveredCategory.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div
                key={activeHoveredCategory.id}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-4 [scrollbar-width:thin] [scrollbar-color:#CBD5E1_transparent] dark:[scrollbar-color:#334155_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/80 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-track]:bg-transparent dark:[&::-webkit-scrollbar-thumb]:bg-slate-700/80 dark:hover:[&::-webkit-scrollbar-thumb]:bg-slate-600"
              >
                <div className="grid grid-cols-1 gap-x-6 gap-y-5 animate-[gb-fade-in_150ms_ease-out] motion-reduce:animate-none sm:grid-cols-2 lg:grid-cols-3">
                  {activeHoveredCategory.subcategoryGroups.map((group) => (
                    <div key={group.title} className="min-w-0">
                      <h4 className="mb-2 text-[13px] font-bold leading-snug text-[#111827] dark:text-[#F8FAFC]">
                        {group.title}
                      </h4>
                      <ul className="space-y-1.5">
                        {group.items.map((field) => (
                          <li key={field}>
                            <Link
                              href={`/categories/${activeHoveredCategory.id}?sub=${encodeURIComponent(field)}`}
                              tabIndex={isOpen ? 0 : -1}
                              onClick={closeImmediately}
                              className="group flex items-center gap-2 rounded-lg py-0.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
                            >
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F8FAFC] text-[#475569] transition-colors group-hover:border-[#DC2626]/45 group-hover:bg-[#FEF2F2] group-hover:text-[#DC2626] dark:border-[#1F2937] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:group-hover:border-[#EF4444]/50 dark:group-hover:bg-red-500/15 dark:group-hover:text-[#F87171]">
                                <SubcategoryIcon
                                  name={field}
                                  className="h-3.5 w-3.5 stroke-[1.7]"
                                />
                              </span>
                              <span className="min-w-0 flex-1 text-[12.5px] font-medium leading-snug text-[#475569] transition-colors group-hover:text-[#DC2626] dark:text-[#94A3B8] dark:group-hover:text-[#F87171]">
                                {field}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
