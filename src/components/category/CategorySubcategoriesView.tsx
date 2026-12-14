"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CategoryIcon } from "@/components/icons/CategoryIcon";
import { SubcategoryIcon } from "@/components/icons/SubcategoryIcon";
import { CATEGORIES, getAllCategorySubcategories } from "@/data/shell-data";
import type { CategoryItem } from "@/types/shell";

interface CategorySubcategoriesViewProps {
  category: CategoryItem;
  initialSubcategory?: string;
  query: string;
  submittedQuery: string;
  onQueryChange: (value: string) => void;
  onSubmitSearch: (value: string) => void;
  onQuickAction?: (label: string) => void;
}

/**
 * Dedicated Globalbaba subcategories page displaying all equipment lines inside a category
 * with managed B2B sourcing actions and Light/Dark theme support.
 */
export function CategorySubcategoriesView({
  category,
  initialSubcategory,
  query,
  submittedQuery,
  onQueryChange,
  onSubmitSearch,
  onQuickAction,
}: CategorySubcategoriesViewProps) {
  const allSubcategories = getAllCategorySubcategories(category);
  const matchedInitialSub = initialSubcategory
    ? allSubcategories.find(
        (sub) => sub.toLowerCase() === initialSubcategory.toLowerCase(),
      ) ?? null
    : null;

  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    matchedInitialSub,
  );
  const [prevCategoryId, setPrevCategoryId] = useState(category.id);
  const [prevInitialSub, setPrevInitialSub] = useState(initialSubcategory);

  if (category.id !== prevCategoryId || initialSubcategory !== prevInitialSub) {
    setPrevCategoryId(category.id);
    setPrevInitialSub(initialSubcategory);
    setSelectedSubcategory(matchedInitialSub);
  }

  const normalizedFilter = query.trim().toLowerCase();
  const matchingSubcategories = allSubcategories.filter((sub) => {
    if (!normalizedFilter) {
      return true;
    }
    return (
      sub.toLowerCase().includes(normalizedFilter) ||
      category.name.toLowerCase().includes(normalizedFilter) ||
      category.b2bLabel.toLowerCase().includes(normalizedFilter)
    );
  });

  const filteredSubcategories =
    selectedSubcategory &&
    matchedInitialSub === selectedSubcategory &&
    matchingSubcategories.includes(selectedSubcategory)
      ? [
          selectedSubcategory,
          ...matchingSubcategories.filter((sub) => sub !== selectedSubcategory),
        ]
      : matchingSubcategories;

  const otherCategories = CATEGORIES.filter((item) => item.id !== category.id);

  return (
    <main className="flex-1 bg-gradient-to-b from-[#EFF6FF] via-[#F8FAFC] to-[#F4F5F7] transition-colors duration-200 motion-reduce:transition-none dark:from-[#161B26] dark:via-[#111827] dark:to-[#0B1120]">
      {/* Breadcrumb & Category Header */}
      <section
        aria-labelledby="category-page-heading"
        className="mx-auto max-w-7xl px-4 pb-6 pt-5 sm:px-6 sm:pt-7 lg:px-8"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#64748B] dark:text-[#94A3B8]"
          >
            <Link
              href="/"
              className="transition-colors hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:hover:text-[#60A5FA]"
            >
              Globalbaba
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <Link
              href="/#categories-showcase"
              className="transition-colors hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:hover:text-[#60A5FA]"
            >
              Source by category
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
              {category.name}
            </span>
          </nav>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#334155] transition-colors hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:text-[#CBD5E1] dark:hover:text-[#60A5FA]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to all categories</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#111827] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)] sm:p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span
                className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${category.accentClass}`}
              >
                <CategoryIcon name={category.icon} className="h-6 w-6" />
              </span>

              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Managed Sourcing by Globalbaba</span>
                </div>

                <h1
                  id="category-page-heading"
                  className="mt-2 font-display text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-[#111827] dark:text-[#F8FAFC] sm:text-[30px]"
                >
                  {category.b2bLabel}
                </h1>

                <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                  {category.description}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onQuickAction?.(
                    selectedSubcategory
                      ? `Request for Quotation · ${selectedSubcategory}`
                      : `Request for Quotation · ${category.name}`,
                  )
                }
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#DC2626] px-5 text-[13px] font-semibold tracking-[-0.01em] text-white shadow-xs transition-all hover:bg-[#B91C1C] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
              >
                <span>Request for Quotation</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {submittedQuery && (
            <p
              className="mt-4 border-t border-[#E5E7EB] pt-3 text-[13px] text-[#475569] dark:border-[#1F2937] dark:text-[#94A3B8]"
              role="status"
            >
              Filtering subcategories for{" "}
              <strong className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                &ldquo;{submittedQuery}&rdquo;
              </strong>
              .{" "}
              <button
                type="button"
                onClick={() => {
                  onQueryChange("");
                  onSubmitSearch("");
                }}
                className="font-semibold text-[#DC2626] hover:text-[#B91C1C] hover:underline dark:text-[#F87171]"
              >
                Clear search
              </button>
            </p>
          )}
        </div>
      </section>

      {/* Subcategories Grid */}
      <section
        id="categories-showcase"
        aria-labelledby="subcategories-heading"
        className="mx-auto max-w-7xl scroll-mt-36 px-4 pb-10 sm:px-6 md:scroll-mt-40 lg:px-8"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="subcategories-heading"
              className="font-display text-[18px] font-bold tracking-[-0.015em] text-[#111827] dark:text-[#F8FAFC]"
            >
              Subcategories in {category.name}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
              Select an equipment line to request managed sourcing and pricing
              from Globalbaba.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {selectedSubcategory && (
              <button
                type="button"
                onClick={() => setSelectedSubcategory(null)}
                className="inline-flex items-center gap-1 rounded-full border border-[#2563EB]/25 bg-[#EFF6FF] px-3 py-1 text-[12px] font-semibold text-[#1D4ED8] transition-colors hover:bg-[#DBEAFE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:border-[#3B82F6]/35 dark:bg-blue-500/15 dark:text-[#60A5FA]"
              >
                <span>Focused: {selectedSubcategory}</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
            <span className="tabular-nums rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-[12px] font-semibold text-[#334155] dark:border-[#1F2937] dark:bg-[#111827] dark:text-[#CBD5E1]">
              {filteredSubcategories.length}{" "}
              {filteredSubcategories.length === 1 ? "line" : "lines"}
            </span>
          </div>
        </div>

        {filteredSubcategories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center dark:border-[#334155] dark:bg-[#111827]">
            <p className="text-[14px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
              No subcategories match &ldquo;{query.trim()}&rdquo; in{" "}
              {category.name}
            </p>
            <p className="mt-1 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
              Clear the search query to view all{" "}
              <span className="tabular-nums">{allSubcategories.length}</span>{" "}
              equipment lines in this category.
            </p>
            <button
              type="button"
              onClick={() => {
                onQueryChange("");
                onSubmitSearch("");
              }}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-[#DC2626] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
            >
              Show all subcategories
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSubcategories.map((sub) => {
              const isSelected = selectedSubcategory === sub;
              return (
                <div
                  key={sub}
                  className={`group flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 motion-reduce:transition-none ${
                    isSelected
                      ? "border-[#DC2626]/60 bg-[#FEF2F2]/70 shadow-[0_6px_20px_rgba(220,38,38,0.08)] ring-1 ring-[#DC2626]/30 dark:border-[#EF4444]/60 dark:bg-red-500/10"
                      : "border-[#E5E7EB] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-[#2563EB]/45 hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)] dark:border-[#1F2937] dark:bg-[#111827] dark:hover:border-[#60A5FA]/50"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                          isSelected
                            ? "border-[#DC2626]/40 bg-[#DC2626] text-white dark:border-[#EF4444]/50 dark:bg-[#EF4444]"
                            : "border-[#E5E7EB] bg-[#F8FAFC] text-[#334155] group-hover:border-[#2563EB]/40 group-hover:bg-[#EFF6FF] group-hover:text-[#1D4ED8] dark:border-[#1F2937] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:group-hover:border-[#60A5FA]/50 dark:group-hover:bg-blue-500/15 dark:group-hover:text-[#60A5FA]"
                        }`}
                      >
                        <SubcategoryIcon name={sub} className="h-5 w-5" />
                      </span>

                      {isSelected && (
                        <CheckCircle2
                          className="h-5 w-5 shrink-0 text-[#DC2626] dark:text-[#EF4444]"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <h3 className="mt-4 font-display text-[16px] font-bold tracking-[-0.015em] text-[#111827] dark:text-[#F8FAFC]">
                      {sub}
                    </h3>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                      Commercial-grade {sub.toLowerCase()} with Globalbaba
                      managed sourcing, quality checks, and volume quotation
                      support.
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2.5 border-t border-[#E5E7EB]/80 pt-3.5 dark:border-[#1F2937]">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedSubcategory(isSelected ? null : sub)
                      }
                      aria-pressed={isSelected}
                      className={`inline-flex h-8 items-center justify-center rounded-full border px-3 text-[12px] font-semibold transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
                        isSelected
                          ? "border-[#DC2626]/40 bg-white text-[#B91C1C] dark:bg-[#1E293B] dark:text-[#F87171]"
                          : "border-[#E5E7EB] bg-[#F8FAFC] text-[#334155] hover:border-[#2563EB]/45 hover:text-[#111827] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
                      }`}
                    >
                      {isSelected ? "Focused" : "Focus line"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onQuickAction?.(`Request for Quotation · ${sub}`)
                      }
                      className="ml-auto inline-flex h-8 items-center gap-1 rounded-full bg-[#DC2626] px-3.5 text-[12px] font-semibold text-white transition-all hover:bg-[#B91C1C] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                    >
                      <span>Request quote</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Sibling Category Switcher */}
      <section
        aria-label="Explore other categories"
        className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8"
      >
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#111827]">
          <h2 className="font-display text-[15px] font-bold tracking-[-0.015em] text-[#111827] dark:text-[#F8FAFC]">
            Explore other categories
          </h2>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {otherCategories.map((other) => (
              <Link
                key={other.id}
                href={`/categories/${other.id}`}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2 text-[13px] font-medium text-[#1E293B] transition-all hover:border-[#2563EB]/45 hover:bg-white hover:text-[#1D4ED8] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#E2E8F0] dark:hover:border-[#60A5FA]/50 dark:hover:bg-[#1E293B] dark:hover:text-[#60A5FA]"
              >
                <CategoryIcon name={other.icon} className="h-4 w-4 shrink-0" />
                <span>{other.b2bLabel}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
