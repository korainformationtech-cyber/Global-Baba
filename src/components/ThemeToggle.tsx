"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

const THEME_STORAGE_KEY = "globalbaba-theme";
const THEME_CHANGE_EVENT = "globalbaba-theme-change";

type ThemeMode = "light" | "dark";

interface ThemeToggleProps {
  variant?: "icon" | "row";
}

function subscribeTheme(callback: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) {
      const nextDark = event.newValue === "dark";
      document.documentElement.classList.toggle("dark", nextDark);
      callback();
    }
  };

  window.addEventListener(THEME_CHANGE_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getThemeSnapshot(): ThemeMode {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot(): ThemeMode {
  return "light";
}

/**
 * Accessible persistent Light/Dark theme switcher synchronized across tabs and components.
 */
export function ThemeToggle({ variant = "icon" }: ThemeToggleProps) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  const isDark = theme === "dark";

  const handleToggle = () => {
    const nextTheme: ThemeMode = isDark ? "light" : "dark";
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage write errors in restricted browsing contexts.
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  };

  if (variant === "row") {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={isDark}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className="flex w-full items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F4F5F7] px-3 py-2.5 text-[13px] font-semibold text-[#111827] transition-all active:scale-95 motion-reduce:transition-none hover:border-[#DC2626]/50 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:border-[#EF4444]/50"
      >
        <span className="flex items-center gap-2.5">
          <Moon
            className="h-4 w-4 text-[#1D4ED8] dark:hidden"
            aria-hidden="true"
          />
          <Sun
            className="hidden h-4 w-4 text-[#EF4444] dark:block"
            aria-hidden="true"
          />
          <span>Appearance</span>
        </span>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#475569] ring-1 ring-[#E5E7EB] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:ring-[#334155]">
          <span className="dark:hidden">Light</span>
          <span className="hidden dark:inline">Dark</span>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-transparent text-[#334155] transition-all active:scale-95 motion-reduce:transition-none hover:bg-slate-900/5 hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:text-[#CBD5E1] dark:hover:bg-white/10 dark:hover:text-[#F8FAFC]"
    >
      <Moon className="h-[18px] w-[18px] text-[#1D4ED8] dark:hidden" aria-hidden="true" />
      <Sun
        className="hidden h-[18px] w-[18px] text-[#EF4444] dark:block"
        aria-hidden="true"
      />
    </button>
  );
}

