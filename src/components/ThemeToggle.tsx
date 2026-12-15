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
        className="flex w-full items-center justify-between rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[13px] font-semibold text-[#0F172A] transition-colors hover:border-[#B91C1C]/40 dark:border-[#1E293B] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
      >
        <span className="flex items-center gap-2.5">
          <Moon
            className="h-4 w-4 text-[#475569] dark:hidden"
            aria-hidden="true"
          />
          <Sun
            className="hidden h-4 w-4 text-[#B91C1C] dark:block"
            aria-hidden="true"
          />
          <span>Appearance</span>
        </span>
        <span className="rounded-md border border-[#E2E8F0] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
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
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-transparent text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] dark:text-[#CBD5E1] dark:hover:bg-white/10 dark:hover:text-[#F8FAFC]"
    >
      <Moon className="h-[18px] w-[18px] text-[#475569] dark:hidden" aria-hidden="true" />
      <Sun
        className="hidden h-[18px] w-[18px] text-[#F87171] dark:block"
        aria-hidden="true"
      />
    </button>
  );
}

