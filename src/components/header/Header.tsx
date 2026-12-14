"use client";

import { Menu, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AllCategoriesMenu } from "@/components/header/AllCategoriesMenu";
import { BuyerAccountMenu } from "@/components/header/BuyerAccountMenu";
import { CartPopover } from "@/components/header/CartPopover";
import { LanguageCurrencyPopover } from "@/components/header/LanguageCurrencyPopover";
import { MobileDrawer } from "@/components/header/MobileDrawer";
import { RegionBadge } from "@/components/header/RegionBadge";
import { SearchBar } from "@/components/header/SearchBar";
import { CATEGORIES } from "@/data/shell-data";
import { getTranslations } from "@/data/translations";
import type { BuyerSession } from "@/types/auth";
import type { CartItem, CategoryId, RegionPreferences } from "@/types/shell";

interface HeaderProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSubmitSearch: (value: string) => void;
  activeCategory: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId | null) => void;
  preferences: RegionPreferences;
  onSavePreferences: (language: string, currency: string) => void;
  cartItems: readonly CartItem[];
  buyer?: BuyerSession | null;
  onAuthAction: (mode: "login" | "signup") => void;
  onQuickAction?: (label: string) => void;
  onExploreCategories: () => void;
}

const SCROLL_THRESHOLD_PX = 20;

/**
 * Sticky responsive Globalbaba header featuring logo, global search, utility popovers,
 * account actions, and the 5-category navigation bar.
 */
export function Header({
  query,
  onQueryChange,
  onSubmitSearch,
  activeCategory,
  onSelectCategory,
  preferences,
  onSavePreferences,
  cartItems,
  buyer = null,
  onAuthAction,
  onQuickAction,
  onExploreCategories,
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const drawerTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const syncScroll = () => {
      setIsScrolled(window.scrollY > SCROLL_THRESHOLD_PX);
    };

    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    return () => window.removeEventListener("scroll", syncScroll);
  }, []);

  const t = getTranslations(preferences.language).header;

  const selectedCategoryName = activeCategory
    ? CATEGORIES.find((category) => category.id === activeCategory)?.name
    : undefined;

  const searchPlaceholder = selectedCategoryName
    ? `${selectedCategoryName}...`
    : t.searchPlaceholder;

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ease-out md:border-b-0 ${
          isScrolled
            ? "border-[#E5E7EB] bg-white shadow-[0_4px_16px_rgba(15,23,42,0.06)] dark:border-[#1F2937] dark:bg-[#111827] dark:shadow-[0_4px_20px_rgba(0,0,0,0.45)]"
            : "border-blue-200/70 bg-[#EFF6FF] shadow-none dark:border-[#1F2937] dark:bg-[#161B26]"
        }`}
      >
        {/* Primary Header Row */}
        <div className="mx-auto flex min-h-[68px] w-full max-w-7xl items-center justify-between gap-4 px-4 py-2.5 md:min-h-[96px] lg:min-h-[108px] lg:gap-6">
          {/* Left: Mobile Trigger + Logo */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={(event) => {
                drawerTriggerRef.current = event.currentTarget;
                setIsMobileMenuOpen(true);
              }}
              aria-label={t.openMenuAria}
              aria-expanded={isMobileMenuOpen}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#334155] transition-colors hover:bg-slate-900/5 hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:text-[#CBD5E1] dark:hover:bg-white/10 dark:hover:text-[#F8FAFC] md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <BrandLogo onNavigateHome={() => onSelectCategory(null)} />
          </div>

          {/* Center: Prominent Search Bar (Tablet + Desktop) */}
          <div className="hidden min-w-0 flex-1 items-center justify-start md:flex">
            <SearchBar
              query={query}
              onQueryChange={onQueryChange}
              onSubmitSearch={onSubmitSearch}
              placeholder={searchPlaceholder}
              className="max-w-xl lg:max-w-2xl"
            />
          </div>

          {/* Right: Deliver To, Globe, Cart, Account (Log in / Sign up) */}
          <div className="flex shrink-0 items-center gap-1 whitespace-nowrap sm:gap-1.5 lg:gap-2">
            <div className="hidden shrink-0 sm:flex">
              <RegionBadge
                countryCode={preferences.countryCode}
                countryName={preferences.countryName}
              />
            </div>

            <div className="hidden shrink-0 sm:block">
              <LanguageCurrencyPopover
                language={preferences.language}
                currency={preferences.currency}
                onSave={onSavePreferences}
              />
            </div>

            <div className="hidden shrink-0 sm:block">
              <ThemeToggle />
            </div>

            <div className="shrink-0">
              <CartPopover
                items={cartItems}
                onExploreCategories={onExploreCategories}
              />
            </div>

            {/* Account Icon + Sign in / Join free OR Authenticated Buyer Menu */}
            <div className="hidden shrink-0 items-center gap-1 whitespace-nowrap md:flex lg:gap-1.5">
              {buyer ? (
                <BuyerAccountMenu buyer={buyer} />
              ) : (
                <>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#334155] dark:text-[#CBD5E1] lg:h-9 lg:w-9"
                  >
                    <User className="h-5 w-5" />
                  </span>

                  <button
                    type="button"
                    onClick={() => onAuthAction("login")}
                    className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-2.5 text-[13px] font-medium tracking-[-0.005em] text-[#334155] transition-colors hover:bg-slate-900/5 hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:text-[#CBD5E1] dark:hover:bg-white/10 dark:hover:text-[#60A5FA] lg:px-3"
                  >
                    {t.signIn}
                  </button>

                  <button
                    type="button"
                    onClick={() => onAuthAction("signup")}
                    className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#DC2626] px-3.5 text-[13px] font-semibold tracking-[-0.01em] text-white shadow-xs transition-colors hover:bg-[#B91C1C] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] lg:px-4"
                  >
                    {t.joinFree}
                  </button>
                </>
              )}
            </div>

            {/* Compact mobile account button */}
            <button
              type="button"
              onClick={(event) => {
                drawerTriggerRef.current = event.currentTarget;
                setIsMobileMenuOpen(true);
              }}
              aria-label={t.accountOptionsAria}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#334155] transition-colors hover:bg-slate-900/5 hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:text-[#CBD5E1] dark:hover:bg-white/10 dark:hover:text-[#F8FAFC] md:hidden"
            >
              <User className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile Search Row */}
        <div
          className={`border-t px-4 py-2.5 transition-colors duration-300 ease-out md:hidden ${
            isScrolled
              ? "border-[#E5E7EB] dark:border-[#1F2937]"
              : "border-blue-200/50 dark:border-[#1F2937]"
          }`}
        >
          <SearchBar
            query={query}
            onQueryChange={onQueryChange}
            onSubmitSearch={onSubmitSearch}
            placeholder={searchPlaceholder}
          />
        </div>

        {/* Category Navigation Bar */}
        <nav
          aria-label="Primary categories"
          className={`relative hidden border-t border-b transition-all duration-300 ease-out md:block ${
            isScrolled
              ? "border-t-[#E5E7EB] border-b-[#EBEBEB] bg-white dark:border-t-[#1F2937] dark:border-b-[#1F2937] dark:bg-[#111827]"
              : "border-t-blue-200/50 border-b-transparent bg-transparent dark:border-t-[#1F2937] dark:border-b-transparent"
          }`}
        >
          <div className="mx-auto flex h-11 w-full max-w-7xl items-center px-4">
            <AllCategoriesMenu
              activeCategory={activeCategory}
              onSelectCategory={onSelectCategory}
            />
          </div>
        </nav>
      </header>

      <MobileDrawer
        key={`${preferences.language}-${preferences.currency}`}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        activeCategory={activeCategory}
        onSelectCategory={(id) =>
          onSelectCategory(activeCategory === id ? null : id)
        }
        preferences={preferences}
        onSavePreferences={onSavePreferences}
        buyer={buyer}
        onAuthAction={onAuthAction}
        onQuickAction={onQuickAction}
        triggerRef={drawerTriggerRef}
      />
    </>
  );
}
