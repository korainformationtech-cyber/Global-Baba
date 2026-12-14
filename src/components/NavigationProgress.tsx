"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Slim top progress bar providing instant visual feedback during client-side route transitions.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

  const [pendingFromUrl, setPendingFromUrl] = useState<string | null>(null);

  const isNavigating = pendingFromUrl !== null && pendingFromUrl === currentUrl;

  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      try {
        const dest = new URL(anchor.href, window.location.origin);
        if (dest.origin !== window.location.origin) return;
        const destUrl = `${dest.pathname}${dest.search}`;
        if (destUrl === currentUrl) return;
        setPendingFromUrl(currentUrl);
      } catch {
        // Ignore malformed URLs
      }
    }

    document.addEventListener("click", handleDocumentClick, true);
    return () => document.removeEventListener("click", handleDocumentClick, true);
  }, [currentUrl]);

  useEffect(() => {
    if (!isNavigating) return;
    const timer = window.setTimeout(() => {
      setPendingFromUrl(null);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [isNavigating]);

  if (!isNavigating) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2.5px] overflow-hidden bg-[#1D4ED8]/15 dark:bg-[#60A5FA]/20"
    >
      <div className="h-full w-1/2 animate-[gb-progress-bar_900ms_ease-in-out_infinite] bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#DC2626]" />
    </div>
  );
}
