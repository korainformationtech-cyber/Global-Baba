"use client";

import { CheckCircle2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Footer } from "@/components/footer/Footer";
import { CategorySubcategoriesView } from "@/components/category/CategorySubcategoriesView";
import { Header } from "@/components/header/Header";
import { CategoryShowcase } from "@/components/main/CategoryShowcase";
import { DEFAULT_PREFERENCES } from "@/data/shell-data";
import { getTranslations } from "@/data/translations";
import type { BuyerSession } from "@/types/auth";
import type {
  CartItem,
  CategoryId,
  CategoryItem,
  RegionPreferences,
} from "@/types/shell";

const INITIAL_CART_ITEMS: readonly CartItem[] = [];

interface GlobalAppShellProps {
  routeCategory?: CategoryItem;
  initialSubcategory?: string;
  initialBuyer?: BuyerSession | null;
}

/**
 * Top-level client shell coordinating Globalbaba header, search, category discovery, and footer.
 */
export function GlobalAppShell({
  routeCategory,
  initialSubcategory,
  initialBuyer = null,
}: GlobalAppShellProps = {}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(
    routeCategory?.id ?? null,
  );
  const [prevRouteCategoryId, setPrevRouteCategoryId] = useState<
    CategoryId | null
  >(routeCategory?.id ?? null);
  const [preferences, setPreferences] = useState<RegionPreferences>({
    ...DEFAULT_PREFERENCES,
    language: initialBuyer?.preferredLanguage ?? DEFAULT_PREFERENCES.language,
    currency: initialBuyer?.preferredCurrency ?? DEFAULT_PREFERENCES.currency,
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isToastVisible, setIsToastVisible] = useState(false);
  const categoriesRef = useRef<HTMLElement>(null);
  const dismissTimerRef = useRef<number | null>(null);

  const currentRouteCategoryId = routeCategory?.id ?? null;
  if (currentRouteCategoryId !== prevRouteCategoryId) {
    setPrevRouteCategoryId(currentRouteCategoryId);
    setActiveCategory(currentRouteCategoryId);
    setQuery("");
    setSubmittedQuery("");
  }

  const clearDismissTimer = useCallback(() => {
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
  }, []);

  const showStatusMessage = useCallback(
    (message: string) => {
      clearDismissTimer();
      setStatusMessage(message);
      setIsToastVisible(true);
    },
    [clearDismissTimer],
  );

  const dismissStatusMessage = useCallback(() => {
    clearDismissTimer();
    setIsToastVisible(false);
    dismissTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
    }, 220);
  }, [clearDismissTimer]);

  useEffect(() => {
    return () => clearDismissTimer();
  }, [clearDismissTimer]);

  useEffect(() => {
    if (!statusMessage) {
      return;
    }

    const fadeTimer = window.setTimeout(() => {
      setIsToastVisible(false);
    }, 2950);

    const removeTimer = window.setTimeout(() => {
      setStatusMessage(null);
    }, 3200);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, [statusMessage]);

  const handleSavePreferences = useCallback(
    async (language: string, currency: string) => {
      const previous = preferences;
      const nextTranslations = getTranslations(language);

      setPreferences((prev) => ({
        ...prev,
        language,
        currency,
      }));

      if (!initialBuyer) {
        showStatusMessage(
          `${nextTranslations.languagePopover.guestSavedToast}: ${language.toUpperCase()} · ${currency}`,
        );
        return;
      }

      try {
        const response = await fetch("/api/buyer/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            preferredLanguage: language,
            preferredCurrency: currency,
          }),
        });

        if (!response.ok) {
          setPreferences(previous);
          showStatusMessage(nextTranslations.languagePopover.saveErrorToast);
          return;
        }

        showStatusMessage(
          `${nextTranslations.languagePopover.savedToast}: ${language.toUpperCase()} · ${currency}`,
        );
        router.refresh();
      } catch {
        setPreferences(previous);
        showStatusMessage(nextTranslations.languagePopover.saveErrorToast);
      }
    },
    [initialBuyer, preferences, router, showStatusMessage],
  );

  useEffect(() => {
    document.documentElement.lang = preferences.language;
  }, [preferences.language]);

  const handleAuthAction = useCallback(
    (mode: "login" | "signup") => {
      router.push(mode === "login" ? "/login" : "/signup");
    },
    [router],
  );

  const handleExploreCategories = useCallback(() => {
    const target =
      categoriesRef.current ?? document.getElementById("categories-showcase");
    target?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);
    if (value.trim() === "") {
      setSubmittedQuery("");
    }
  }, []);

  const handleSubmitSearch = useCallback((value: string) => {
    setSubmittedQuery(value);
  }, []);

  const handleQuickAction = useCallback(
    (label: string) => {
      showStatusMessage(`${label} workspace will open here soon.`);
    },
    [showStatusMessage],
  );

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#F4F5F7] text-[#111827] transition-colors duration-200 motion-reduce:transition-none dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <Header
        query={query}
        onQueryChange={handleQueryChange}
        onSubmitSearch={handleSubmitSearch}
        activeCategory={routeCategory ? routeCategory.id : activeCategory}
        onSelectCategory={setActiveCategory}
        preferences={preferences}
        onSavePreferences={handleSavePreferences}
        cartItems={INITIAL_CART_ITEMS}
        buyer={initialBuyer}
        onAuthAction={handleAuthAction}
        onQuickAction={handleQuickAction}
        onExploreCategories={handleExploreCategories}
      />

      {routeCategory ? (
        <CategorySubcategoriesView
          category={routeCategory}
          initialSubcategory={initialSubcategory}
          query={query}
          submittedQuery={submittedQuery}
          onQueryChange={handleQueryChange}
          onSubmitSearch={handleSubmitSearch}
          onQuickAction={handleQuickAction}
        />
      ) : (
        <CategoryShowcase
          query={query}
          submittedQuery={submittedQuery}
          onQueryChange={handleQueryChange}
          onSubmitSearch={handleSubmitSearch}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          buyer={initialBuyer}
          language={preferences.language}
          onAuthAction={handleAuthAction}
          onQuickAction={handleQuickAction}
          sectionRef={categoriesRef}
        />
      )}

      <Footer
        language={preferences.language}
        currency={preferences.currency}
      />

      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-4 right-4 z-50 flex items-center gap-2.5 rounded-xl border border-[#1E293B] bg-[#111827] px-4 py-3 text-[13px] font-medium text-white shadow-[0_12px_32px_rgba(15,23,42,0.22)] transition-all duration-200 ease-out motion-reduce:transition-none dark:border-[#334155] dark:bg-[#1E293B] sm:left-auto sm:right-5 sm:max-w-sm ${
            isToastVisible
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-[#EF4444]"
            aria-hidden="true"
          />
          <span className="flex-1">{statusMessage}</span>
          <button
            type="button"
            onClick={dismissStatusMessage}
            aria-label="Dismiss notification"
            className="rounded-md p-0.5 text-[#94A3B8] transition-colors hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
