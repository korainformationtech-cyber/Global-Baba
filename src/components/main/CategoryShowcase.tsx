"use client";

import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Package,
  ShieldCheck,
  User,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CategoryIcon } from "@/components/icons/CategoryIcon";
import {
  B2B_BUYER_SEGMENTS,
  CATEGORIES,
  FEATURED_B2B_LISTINGS,
  PROCUREMENT_STEPS,
} from "@/data/shell-data";
import { getTranslations } from "@/data/translations";
import type { BuyerSession } from "@/types/auth";
import type { CategoryId, CategoryItem } from "@/types/shell";

interface CategoryShowcaseProps {
  query: string;
  submittedQuery: string;
  onQueryChange: (value: string) => void;
  onSubmitSearch: (value: string) => void;
  activeCategory: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId | null) => void;
  buyer?: BuyerSession | null;
  language?: string;
  onAuthAction?: (mode: "login" | "signup") => void;
  onQuickAction?: (label: string) => void;
  sectionRef?: React.RefObject<HTMLElement | null>;
}

/**
 * Main B2B marketplace landing workspace: clear value proposition hero,
 * Alibaba-style category discovery rail with hover flyout, featured bulk MOQ catalog,
 * and 3-step B2B procurement workflow.
 */
export function CategoryShowcase({
  query,
  submittedQuery,
  onQueryChange,
  onSubmitSearch,
  activeCategory,
  onSelectCategory,
  buyer = null,
  language = "en",
  onAuthAction,
  sectionRef,
}: CategoryShowcaseProps) {
  const t = getTranslations(language).landing;
  const [hoveredCategoryId, setHoveredCategoryId] = useState<CategoryId | null>(
    null,
  );
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leftRailRef = useRef<HTMLDivElement | null>(null);
  const flyoutRef = useRef<HTMLDivElement | null>(null);

  const cancelCloseFlyout = () => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openFlyout = (categoryId: CategoryId) => {
    cancelCloseFlyout();
    setHoveredCategoryId(categoryId);
  };

  const scheduleCloseFlyout = () => {
    cancelCloseFlyout();
    closeTimerRef.current = setTimeout(() => {
      setHoveredCategoryId(null);
      closeTimerRef.current = null;
    }, 140);
  };

  const handleFlyoutZoneBlur = (event: React.FocusEvent<HTMLElement>) => {
    const nextFocused = event.relatedTarget as Node | null;
    if (
      nextFocused &&
      (leftRailRef.current?.contains(nextFocused) ||
        flyoutRef.current?.contains(nextFocused))
    ) {
      return;
    }
    setHoveredCategoryId(null);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!hoveredCategoryId) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setHoveredCategoryId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hoveredCategoryId]);

  const normalizedFilter = query.trim().toLowerCase();

  const matchingCategories = CATEGORIES.filter((category) => {
    if (!normalizedFilter) {
      return true;
    }
    return (
      category.name.toLowerCase().includes(normalizedFilter) ||
      category.b2bLabel.toLowerCase().includes(normalizedFilter) ||
      category.description.toLowerCase().includes(normalizedFilter) ||
      category.subcategoryGroups.some(
        (group) =>
          group.title.toLowerCase().includes(normalizedFilter) ||
          group.items.some((item) =>
            item.toLowerCase().includes(normalizedFilter),
          ),
      )
    );
  });

  const selectedCategory: CategoryItem | undefined = activeCategory
    ? CATEGORIES.find((item) => item.id === activeCategory)
    : undefined;

  const visibleSelectedCategory =
    selectedCategory &&
    matchingCategories.some((item) => item.id === selectedCategory.id)
      ? selectedCategory
      : undefined;

  const hoveredCategory = hoveredCategoryId
    ? matchingCategories.find((item) => item.id === hoveredCategoryId)
    : undefined;

  const matchingListings = FEATURED_B2B_LISTINGS.filter((item) => {
    if (visibleSelectedCategory && item.categoryId !== visibleSelectedCategory.id) {
      return false;
    }
    if (!normalizedFilter) {
      return true;
    }
    return (
      item.title.toLowerCase().includes(normalizedFilter) ||
      item.categoryLabel.toLowerCase().includes(normalizedFilter) ||
      item.subcategory.toLowerCase().includes(normalizedFilter) ||
      item.specs.toLowerCase().includes(normalizedFilter)
    );
  });

  const rfqHref = buyer ? "/buyer/rfqs" : "/signup?next=%2Fbuyer%2Frfqs";

  return (
    <main className="flex-1 bg-gradient-to-b from-[#EFF6FF] via-[#F8FAFC] to-[#F4F5F7] transition-colors duration-200 motion-reduce:transition-none dark:from-[#161B26] dark:via-[#111827] dark:to-[#0B1120]">
      {/* B2B Hero Section */}
      <section
        aria-labelledby="hero-heading"
        className="mx-auto max-w-7xl px-4 pb-3.5 pt-3.5 sm:px-6 sm:pb-4 sm:pt-5 lg:px-8"
      >
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DBEAFE] bg-white px-3 py-0.5 text-[11px] font-semibold text-[#1D4ED8] shadow-2xs dark:border-blue-500/30 dark:bg-[#111827] dark:text-[#60A5FA]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.heroBadge}</span>
          </div>

          <h1
            id="hero-heading"
            className="mt-2.5 font-display text-[26px] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#111827] dark:text-[#F8FAFC] sm:text-[34px] lg:text-[38px]"
          >
            {t.heroTitlePrefix}{" "}
            <span className="text-[#DC2626] dark:text-[#EF4444]">
              {t.heroTitleHighlight}
            </span>
          </h1>

          <p className="mx-auto mt-2 max-w-2xl text-[14px] font-normal leading-relaxed text-[#475569] dark:text-[#94A3B8] sm:text-[15px]">
            {t.heroSubtitle}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href={rfqHref}
              className="inline-flex h-9.5 items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-4.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              <span>{t.heroCtaRfq}</span>
            </Link>

            <a
              href="#featured-equipment"
              className="inline-flex h-9.5 items-center justify-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-white px-4.5 text-[13px] font-semibold text-[#111827] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
            >
              <span>{t.heroCtaExplore}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <ul className="mt-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11.5px] font-medium text-[#475569] dark:text-[#94A3B8]">
            {t.trustHighlights.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#047857] dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {submittedQuery && (
            <p
              className="mt-3 text-[13px] text-[#475569] dark:text-[#94A3B8]"
              role="status"
            >
              {t.showingMatchesFor}{" "}
              <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                &ldquo;{submittedQuery}&rdquo;
              </span>
              .{" "}
              <button
                type="button"
                onClick={() => {
                  onQueryChange("");
                  onSubmitSearch("");
                }}
                className="font-semibold text-[#DC2626] underline-offset-2 hover:text-[#B91C1C] hover:underline dark:text-[#F87171]"
              >
                {t.clearSearch}
              </button>
            </p>
          )}
        </div>
      </section>

      {/* Source by Category & B2B Discovery Grid */}
      <section
        ref={sectionRef}
        id="categories-showcase"
        aria-labelledby="categories-heading"
        className="mx-auto max-w-7xl scroll-mt-36 px-4 pb-10 sm:px-6 md:scroll-mt-40 lg:px-8"
      >
        <div className="relative grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Card: Alibaba-style "Source by category" */}
          <div
            ref={leftRailRef}
            onMouseEnter={cancelCloseFlyout}
            onMouseLeave={scheduleCloseFlyout}
            onBlur={handleFlyoutZoneBlur}
            className={`border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#111827] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)] sm:p-5 lg:col-span-3 ${
              hoveredCategory
                ? "rounded-2xl lg:rounded-l-2xl lg:rounded-r-none lg:border-r-transparent dark:lg:border-r-transparent"
                : "rounded-2xl"
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2
                id="categories-heading"
                className="font-display text-[15.5px] font-bold tracking-[-0.015em] text-[#111827] dark:text-[#F8FAFC]"
              >
                {t.sourceByCategory}
              </h2>

              {selectedCategory && (
                <button
                  type="button"
                  onClick={() => onSelectCategory(null)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#2563EB]/25 bg-[#EFF6FF] px-2.5 py-0.5 text-[12px] font-semibold text-[#1D4ED8] transition-colors hover:bg-[#DBEAFE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:border-[#3B82F6]/35 dark:bg-blue-500/15 dark:text-[#60A5FA] dark:hover:bg-blue-500/25"
                >
                  <span>Clear</span>
                  <span aria-hidden="true">×</span>
                </button>
              )}
            </div>

            {matchingCategories.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F4F5F7] px-4 py-8 text-center dark:border-[#334155] dark:bg-[#0F172A]">
                <p className="text-[13.5px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
                  No categories match &ldquo;{query.trim()}&rdquo;
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                  Try Material Handling, Lighting, Industrial Machinery, Sports
                  &amp; Entertainment, or Gym &amp; Fitness Equipment.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onQueryChange("");
                    onSubmitSearch("");
                    onSelectCategory(null);
                  }}
                  className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-[#DC2626] px-4 text-[13px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                >
                  Show all <span className="tabular-nums mx-1">5</span>{" "}
                  categories
                </button>
              </div>
            ) : (
              <ul className="space-y-1">
                {matchingCategories.map((category) => {
                  const isHoveredRow = hoveredCategory?.id === category.id;
                  const isSelectedRow =
                    !hoveredCategory && activeCategory === category.id;
                  return (
                    <li key={category.id}>
                      <Link
                        id={`category-${category.id}`}
                        href={`/categories/${category.id}`}
                        onMouseEnter={() => openFlyout(category.id)}
                        onFocus={() => openFlyout(category.id)}
                        className={`group flex min-h-[48px] w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors active:scale-[0.99] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
                          isHoveredRow
                            ? "bg-[#F4F5F7] shadow-[inset_3px_0_0_#DC2626] dark:bg-[#1E293B] dark:shadow-[inset_3px_0_0_#EF4444]"
                            : isSelectedRow
                              ? "bg-[#FEF2F2] ring-1 ring-[#DC2626]/30 dark:bg-red-500/15 dark:ring-[#EF4444]/35"
                              : "hover:bg-[#F4F5F7] dark:hover:bg-[#1E293B]/70"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                            isHoveredRow
                              ? "bg-white text-[#111827] shadow-2xs dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                              : isSelectedRow
                                ? "bg-[#DC2626] text-white dark:bg-[#EF4444]"
                                : "bg-[#F4F5F7] text-[#334155] group-hover:bg-[#E5E7EB] group-hover:text-[#111827] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:group-hover:bg-[#334155] dark:group-hover:text-[#F8FAFC]"
                          }`}
                        >
                          <CategoryIcon
                            name={category.icon}
                            className="h-4 w-4"
                          />
                        </span>

                        <span
                          className={`min-w-0 flex-1 text-[13px] leading-[1.35] ${
                            isHoveredRow
                              ? "font-semibold text-[#111827] dark:text-[#F8FAFC]"
                              : isSelectedRow
                                ? "font-semibold text-[#B91C1C] dark:text-[#F87171]"
                                : "font-medium text-[#1E293B] group-hover:text-[#111827] dark:text-[#E2E8F0] dark:group-hover:text-[#F8FAFC]"
                          }`}
                        >
                          {category.b2bLabel}
                        </span>

                        <ChevronRight
                          className={`h-4 w-4 shrink-0 transition-all group-hover:translate-x-0.5 ${
                            isHoveredRow
                              ? "translate-x-0.5 text-[#111827] dark:text-[#F8FAFC]"
                              : isSelectedRow
                                ? "text-[#DC2626] dark:text-[#F87171]"
                                : "text-[#94A3B8] group-hover:text-[#334155] dark:group-hover:text-[#CBD5E1]"
                          }`}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Alibaba-Style Multi-Column Hover Flyout Panel */}
          {hoveredCategory && (
            <div
              ref={flyoutRef}
              role="region"
              aria-label={`${hoveredCategory.b2bLabel} subcategories`}
              onMouseEnter={cancelCloseFlyout}
              onMouseLeave={scheduleCloseFlyout}
              onBlur={handleFlyoutZoneBlur}
              className="hidden lg:block lg:absolute lg:top-0 lg:left-[calc((100%-3rem)/4)] lg:right-12 xl:right-24 lg:z-30 lg:min-h-full rounded-r-2xl rounded-bl-xl border border-[#E5E7EB] border-l-[#F1F5F9] bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.10)] animate-[gb-fade-in_140ms_ease-out] motion-reduce:animate-none dark:border-[#1F2937] dark:border-l-[#1E293B] dark:bg-[#111827] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
            >
              <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                {hoveredCategory.subcategoryGroups.map((group) => (
                  <div key={group.title} className="min-w-0">
                    <h3 className="mb-2.5 text-[13.5px] font-bold leading-snug text-[#111827] dark:text-[#F8FAFC]">
                      {group.title}
                    </h3>
                    <ul className="space-y-1.5">
                      {group.items.map((item) => (
                        <li key={item}>
                          <Link
                            href={`/categories/${hoveredCategory.id}?sub=${encodeURIComponent(item)}`}
                            onClick={() => setHoveredCategoryId(null)}
                            className="block text-[12.5px] leading-relaxed text-[#64748B] transition-colors hover:text-[#DC2626] focus-visible:text-[#DC2626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:text-[#94A3B8] dark:hover:text-[#F87171] dark:focus-visible:text-[#F87171]"
                          >
                            {item}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Center Card: B2B Procurement Spotlight (or Selected Category Subgroups) */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#111827] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)] sm:p-5 lg:col-span-6">
            {visibleSelectedCategory ? (
              <>
                <div>
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-[17.5px] font-bold tracking-[-0.015em] text-[#111827] dark:text-[#F8FAFC]">
                        {visibleSelectedCategory.b2bLabel}
                      </h3>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                        {visibleSelectedCategory.description}
                      </p>
                    </div>
                    <Link
                      href={`/categories/${visibleSelectedCategory.id}`}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[12.5px] font-semibold text-[#1D4ED8] transition-colors hover:underline dark:text-[#60A5FA]"
                    >
                      <span>View all</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {visibleSelectedCategory.subcategoryGroups
                      .slice(0, 4)
                      .map((group) => (
                        <Link
                          key={group.title}
                          href={`/categories/${visibleSelectedCategory.id}?sub=${encodeURIComponent(group.items[0] ?? "")}`}
                          className="group rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#1D4ED8]/45 hover:bg-white dark:border-[#1F2937] dark:bg-[#0F172A] dark:hover:border-[#60A5FA]/45"
                        >
                          <p className="text-[13px] font-semibold text-[#111827] group-hover:text-[#1D4ED8] dark:text-[#F8FAFC] dark:group-hover:text-[#60A5FA]">
                            {group.title}
                          </p>
                          <p className="mt-1 truncate text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                            {group.items.slice(0, 3).join(" · ")}
                          </p>
                        </Link>
                      ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] pt-3.5 dark:border-[#1F2937]">
                  <span className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                    Need custom specs or bulk pricing?
                  </span>
                  <Link
                    href={rfqHref}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                  >
                    <span>Request Quote</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#1D4ED8] dark:text-[#60A5FA]">
                        Bulk Wholesale Catalog
                      </span>
                      <h3 className="mt-0.5 font-display text-[17.5px] font-bold tracking-[-0.015em] text-[#111827] dark:text-[#F8FAFC]">
                        Ready-to-Quote Industrial Equipment
                      </h3>
                    </div>
                    <a
                      href="#featured-equipment"
                      className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
                    >
                      <span>View all</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  {matchingListings.length === 0 ? (
                    <div className="mt-4 flex h-44 items-center justify-center rounded-xl border border-dashed border-[#E5E7EB] bg-[#F4F5F7] px-4 text-center text-[13px] text-[#64748B] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#94A3B8]">
                      No equipment lines match &ldquo;{query.trim()}&rdquo;. Clear the search filter to browse all bulk listings.
                    </div>
                  ) : (
                    <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {matchingListings.slice(0, 4).map((item) => (
                        <Link
                          key={item.id}
                          href={`/categories/${item.categoryId}?sub=${encodeURIComponent(item.subcategory)}`}
                          className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition-all hover:border-[#1D4ED8]/45 hover:bg-white hover:shadow-[0_4px_14px_rgba(15,23,42,0.05)] dark:border-[#1F2937] dark:bg-[#0F172A] dark:hover:border-[#60A5FA]/45 dark:hover:bg-[#1E293B]"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                                {item.categoryLabel}
                              </span>
                              <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[10.5px] font-semibold text-[#1D4ED8] dark:bg-blue-500/15 dark:text-[#60A5FA]">
                                {item.moq}
                              </span>
                            </div>
                            <p className="mt-1.5 line-clamp-1 text-[13.5px] font-bold text-[#111827] group-hover:text-[#1D4ED8] dark:text-[#F8FAFC] dark:group-hover:text-[#60A5FA]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 line-clamp-1 text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                              {item.specs}
                            </p>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between border-t border-[#E2E8F0]/80 pt-2 text-[11.5px] dark:border-[#1F2937]">
                            <span className="font-semibold text-[#111827] dark:text-[#E2E8F0]">
                              {item.priceRange}
                            </span>
                            <span className="text-[#64748B] dark:text-[#94A3B8]">
                              {item.leadTime}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3.5 text-[12px] dark:border-[#1F2937]">
                  <span className="text-[#64748B] dark:text-[#94A3B8]">
                    {t.customSpecsPrompt}
                  </span>
                  <Link
                    href={rfqHref}
                    className="inline-flex items-center gap-1 font-semibold text-[#DC2626] hover:underline dark:text-[#F87171]"
                  >
                    <span>{t.submitRfq}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Right Rail: Account Welcome & RFQ Highlights */}
          <div className="flex flex-col gap-4 lg:col-span-3">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#111827] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)] sm:p-5">
              {buyer ? (
                <>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] font-display text-[14px] font-bold text-white dark:bg-[#2563EB]">
                      {(buyer.fullName || buyer.email).slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                        {t.welcomeBack}
                      </p>
                      <p className="truncate font-display text-[16px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                        {buyer.fullName || buyer.email.split("@")[0]}
                      </p>
                    </div>
                  </div>

                  {buyer.buyerProfile?.companyName && (
                    <div className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F4F5F7] px-2.5 py-1 text-[11.5px] font-semibold text-[#334155] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1]">
                      <Building2
                        className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {buyer.buyerProfile.companyName}
                      </span>
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <Link
                      href="/buyer"
                      className="inline-flex h-9 items-center justify-center rounded-full bg-[#1D4ED8] px-3 text-[12.5px] font-semibold tracking-[-0.01em] text-white shadow-xs transition-colors hover:bg-[#1E40AF]"
                    >
                      {t.dashboard}
                    </Link>
                    <Link
                      href="/buyer/rfqs"
                      className="inline-flex h-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-3 text-[12.5px] font-semibold tracking-[-0.01em] text-[#111827] transition-colors hover:border-[#DC2626] hover:text-[#DC2626] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                    >
                      {t.myRfqs}
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F4F5F7] text-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
                      <User className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                        {t.businessBuyerPrompt}
                      </p>
                      <p className="font-display text-[15.5px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                        {t.createB2bAccount}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onAuthAction?.("login")}
                      className="inline-flex h-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-3 text-[13px] font-semibold tracking-[-0.01em] text-[#111827] transition-colors hover:border-[#2563EB] hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
                    >
                      {t.signIn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onAuthAction?.("signup")}
                      className="inline-flex h-9 items-center justify-center rounded-full bg-[#DC2626] px-3 text-[13px] font-semibold tracking-[-0.01em] text-white shadow-xs transition-colors hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                    >
                      {t.joinFree}
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-200 motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#111827] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)] sm:p-5">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#047857] dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.directB2bSourcing}</span>
                </div>
                <h3 className="mt-3 font-display text-[15.5px] font-bold tracking-[-0.015em] text-[#111827] dark:text-[#F8FAFC]">
                  {t.oneRequestTitle}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                  {t.oneRequestDescription}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 border-y border-[#E5E7EB]/80 py-3 dark:border-[#1F2937]">
                  <div>
                    <p className="font-display text-[14px] font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
                      &lt; 4h
                    </p>
                    <p className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                      {t.quoteResponseLabel}
                    </p>
                  </div>
                  <div className="border-l border-[#E5E7EB]/80 pl-2.5 dark:border-[#1F2937]">
                    <p className="font-display text-[14px] font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
                      100%
                    </p>
                    <p className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                      {t.managedQcLabel}
                    </p>
                  </div>
                </div>
              </div>

              <Link
                href={rfqHref}
                className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#FEF2F2] px-4 text-[13px] font-semibold tracking-[-0.01em] text-[#B91C1C] transition-colors hover:bg-[#DC2626] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:border-[#EF4444]/50 dark:bg-red-500/15 dark:text-[#F87171] dark:hover:bg-[#DC2626] dark:hover:text-white"
              >
                <span>{t.requestForQuotation}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured B2B Equipment & MOQ Catalog */}
      <section
        id="featured-equipment"
        aria-labelledby="featured-equipment-heading"
        className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-12 sm:px-6 lg:px-8"
      >
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#1D4ED8] dark:text-[#60A5FA]">
              {t.featuredEyebrow}
            </p>
            <h2
              id="featured-equipment-heading"
              className="mt-1 font-display text-[21px] font-bold tracking-[-0.02em] text-[#111827] dark:text-[#F8FAFC] sm:text-[24px]"
            >
              {t.featuredHeading}
            </h2>
            <p className="mt-1 text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">
              {t.featuredSubtitle}
            </p>
          </div>
          <Link
            href={rfqHref}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-white px-4 text-[13px] font-semibold text-[#111827] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-[#334155] dark:bg-[#111827] dark:text-[#F8FAFC]"
          >
            <span>{t.requestCustomQuote}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {matchingListings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-10 text-center dark:border-[#334155] dark:bg-[#111827]">
            <p className="text-[14px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
              {t.noListingsMatch}
            </p>
            <button
              type="button"
              onClick={() => {
                onQueryChange("");
                onSubmitSearch("");
                onSelectCategory(null);
              }}
              className="mt-3 inline-flex h-9 items-center rounded-lg bg-[#1D4ED8] px-4 text-[13px] font-semibold text-white hover:bg-[#1E40AF]"
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {matchingListings.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D4ED8]/40 hover:shadow-[0_10px_24px_-12px_rgba(15,23,42,0.12)] dark:border-[#1F2937] dark:bg-[#111827] dark:hover:border-[#60A5FA]/40 dark:hover:shadow-[0_10px_24px_-12px_rgba(0,0,0,0.5)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                      <CategoryIcon name={item.icon} className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                      <span>{item.categoryLabel}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-[#DBEAFE] bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-[#60A5FA]">
                      <Package className="h-3 w-3" aria-hidden="true" />
                      <span>{item.moq}</span>
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-[16px] font-bold leading-snug text-[#111827] dark:text-[#F8FAFC]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                    {item.specs}
                  </p>
                </div>

                <div className="mt-4 border-t border-[#F1F5F9] pt-4 dark:border-[#1F2937]">
                  <div className="flex items-center justify-between gap-2 text-[12.5px]">
                    <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">
                      {item.priceRange}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#64748B] dark:text-[#94A3B8]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.leadTimePrefix} {item.leadTime}</span>
                    </span>
                  </div>

                  <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                    <Link
                      href={`/categories/${item.categoryId}?sub=${encodeURIComponent(item.subcategory)}`}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 text-[12.5px] font-semibold text-[#111827] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                    >
                      {t.viewSpecs}
                    </Link>
                    <Link
                      href={rfqHref}
                      className="inline-flex h-9 items-center justify-center rounded-lg bg-[#1D4ED8] px-3 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                    >
                      {t.requestQuote}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: How Globalbaba B2B Sourcing Works */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-12 sm:px-6 lg:px-8"
      >
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] dark:border-[#1F2937] dark:bg-[#111827] sm:p-8">
          <div className="max-w-2xl">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#1D4ED8] dark:text-[#60A5FA]">
              {t.howItWorksEyebrow}
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-1 font-display text-[21px] font-bold tracking-[-0.02em] text-[#111827] dark:text-[#F8FAFC] sm:text-[24px]"
            >
              {t.howItWorksHeading}
            </h2>
            <p className="mt-1.5 text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">
              {t.howItWorksSubtitle}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {PROCUREMENT_STEPS.map((step) => (
              <div
                key={step.step}
                className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]/80 p-5 dark:border-[#1F2937] dark:bg-[#0F172A]/70"
              >
                <span className="inline-flex h-7 items-center rounded-md bg-[#1D4ED8] px-2.5 font-mono text-[12px] font-bold text-white">
                  {t.stepPrefix} {step.step}
                </span>
                <h3 className="mt-3.5 font-display text-[16px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Who Buys on Globalbaba + Conversion CTA */}
      <section
        aria-labelledby="buyer-segments-heading"
        className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
      >
        <div className="mb-5">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#1D4ED8] dark:text-[#60A5FA]">
            {t.buyerSegmentsEyebrow}
          </p>
          <h2
            id="buyer-segments-heading"
            className="mt-1 font-display text-[21px] font-bold tracking-[-0.02em] text-[#111827] dark:text-[#F8FAFC] sm:text-[24px]"
          >
            {t.buyerSegmentsHeading}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {B2B_BUYER_SEGMENTS.map((segment) => (
            <div
              key={segment.title}
              className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_8px_20px_-12px_rgba(15,23,42,0.1)] dark:border-[#1F2937] dark:bg-[#111827] dark:hover:border-[#334155]"
            >
              <h3 className="font-display text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                {segment.title}
              </h3>
              <p className="mt-1.5 text-[12.5px] font-medium text-[#475569] dark:text-[#CBD5E1]">
                {segment.equipmentFocus}
              </p>
              <p className="mt-2.5 border-t border-[#F1F5F9] pt-2.5 text-[12px] text-[#047857] dark:border-[#1F2937] dark:text-emerald-400">
                {segment.benefit}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white px-6 py-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:flex-row sm:items-center dark:border-[#1F2937] dark:bg-[#111827]">
          <div>
            <h3 className="font-display text-[17px] font-bold text-[#111827] dark:text-[#F8FAFC]">
              {t.bottomCtaTitle}
            </h3>
            <p className="mt-0.5 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
              {buyer
                ? t.bottomCtaBuyerSubtitle
                : t.bottomCtaGuestSubtitle}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {buyer ? (
              <Link
                href="/buyer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1E40AF]"
              >
                <span>{t.openBuyerWorkspace}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#DC2626] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#B91C1C]"
                >
                  <span>{t.createBuyerAccount}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-[#D1D5DB] bg-white px-4 text-[13.5px] font-semibold text-[#111827] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                >
                  {t.signIn}
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
