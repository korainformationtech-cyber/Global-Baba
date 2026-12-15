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
    <main className="flex-1 bg-[#F8FAFC] transition-colors duration-200 motion-reduce:transition-none dark:bg-[#0B1120]">
      {/* Breadcrumb & Category Header */}
      <section
        aria-labelledby="category-page-heading"
        className="mx-auto max-w-7xl px-4 pb-5 pt-4 sm:px-6 sm:pt-6 lg:px-8"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8]"
          >
            <Link
              href="/"
              className="transition-colors hover:text-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] dark:hover:text-[#F87171]"
            >
              Globalbaba
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <Link
              href="/#categories-showcase"
              className="transition-colors hover:text-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] dark:hover:text-[#F87171]"
            >
              Source by category
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {category.name}
            </span>
          </nav>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#475569] transition-colors hover:text-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] dark:text-[#CBD5E1] dark:hover:text-[#F87171]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to all categories</span>
          </Link>
        </div>

        <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 transition-colors duration-200 motion-reduce:transition-none dark:border-[#1E293B] dark:bg-[#0F172A] sm:p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]">
                <CategoryIcon name={category.icon} className="h-5 w-5" />
              </span>

              <div>
                <div className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Managed Sourcing by Globalbaba</span>
                </div>

                <h1
                  id="category-page-heading"
                  className="mt-2 font-display text-[24px] font-bold leading-tight tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC] sm:text-[28px]"
                >
                  {category.b2bLabel}
                </h1>

                <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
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
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#B91C1C] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
              >
                <span>Request for Quotation</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {submittedQuery && (
            <p
              className="mt-4 border-t border-[#E2E8F0] pt-3 text-[13px] text-[#475569] dark:border-[#1E293B] dark:text-[#94A3B8]"
              role="status"
            >
              Filtering subcategories for{" "}
              <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                &ldquo;{submittedQuery}&rdquo;
              </strong>
              .{" "}
              <button
                type="button"
                onClick={() => {
                  onQueryChange("");
                  onSubmitSearch("");
                }}
                className="font-semibold text-[#B91C1C] hover:text-[#991B1B] hover:underline dark:text-[#F87171]"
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
              className="font-display text-[17px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Subcategories in {category.name}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
              Select an equipment line to request managed sourcing and pricing
              from Globalbaba.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {selectedSubcategory && (
              <button
                type="button"
                onClick={() => setSelectedSubcategory(null)}
                className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F87171]"
              >
                <span>Focused: {selectedSubcategory}</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
            <span className="tabular-nums rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#475569] dark:border-[#1E293B] dark:bg-[#0F172A] dark:text-[#CBD5E1]">
              {filteredSubcategories.length}{" "}
              {filteredSubcategories.length === 1 ? "line" : "lines"}
            </span>
          </div>
        </div>

        {filteredSubcategories.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-white px-6 py-10 text-center dark:border-[#334155] dark:bg-[#0F172A]">
            <p className="text-[14px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              No subcategories match &ldquo;{query.trim()}&rdquo; in{" "}
              {category.name}
            </p>
            <p className="mt-1 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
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
              className="mt-4 inline-flex h-9 items-center justify-center rounded-md bg-[#B91C1C] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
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
                  className={`group flex flex-col justify-between rounded-lg border p-4 transition-colors duration-150 motion-reduce:transition-none ${
                    isSelected
                      ? "border-[#B91C1C]/60 bg-[#FEF2F2]/60 ring-1 ring-[#B91C1C]/25 dark:border-[#B91C1C]/60 dark:bg-red-500/10"
                      : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] dark:border-[#1E293B] dark:bg-[#0F172A] dark:hover:border-[#334155]"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          isSelected
                            ? "border-[#B91C1C] bg-[#B91C1C] text-white"
                            : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] group-hover:border-[#B91C1C]/40 group-hover:text-[#B91C1C] dark:border-[#1E293B] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
                        }`}
                      >
                        <SubcategoryIcon name={sub} className="h-5 w-5" />
                      </span>

                      {isSelected && (
                        <CheckCircle2
                          className="h-5 w-5 shrink-0 text-[#B91C1C] dark:text-[#F87171]"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <h3 className="mt-3 font-display text-[14px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {sub}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                      Commercial-grade {sub.toLowerCase()} with Globalbaba
                      managed sourcing, quality checks, and volume quotation
                      support.
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#E2E8F0] pt-3 dark:border-[#1E293B]">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedSubcategory(isSelected ? null : sub)
                      }
                      aria-pressed={isSelected}
                      className={`inline-flex h-8 items-center justify-center rounded-md border px-3 text-[12px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] ${
                        isSelected
                          ? "border-[#B91C1C]/40 bg-white text-[#B91C1C] dark:bg-[#1E293B] dark:text-[#F87171]"
                          : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]"
                      }`}
                    >
                      {isSelected ? "Focused" : "Focus line"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onQuickAction?.(`Request for Quotation · ${sub}`)
                      }
                      className="ml-auto inline-flex h-8 items-center gap-1 rounded-md bg-[#B91C1C] px-3 text-[12px] font-semibold text-white transition-colors hover:bg-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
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
        className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8"
      >
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 transition-colors duration-200 motion-reduce:transition-none dark:border-[#1E293B] dark:bg-[#0F172A]">
          <h2 className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Explore other categories
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {otherCategories.map((other) => (
              <Link
                key={other.id}
                href={`/categories/${other.id}`}
                className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-[13px] font-medium text-[#0F172A] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#E2E8F0] dark:hover:border-[#B91C1C]"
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
