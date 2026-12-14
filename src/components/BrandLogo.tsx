"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

interface BrandLogoProps {
  onNavigateHome?: () => void;
  size?: "default" | "compact";
}

/**
 * Renders the Globalbaba logo: /assets/GlobalApp.jpg in Light Mode and /assets/GlobalApp_Dard.png
 * in Dark Mode, with an accessible fallback if the image file cannot be loaded.
 */
export function BrandLogo({
  onNavigateHome,
  size = "default",
}: BrandLogoProps) {
  const [hasError, setHasError] = useState(false);
  const sizeClass =
    size === "compact"
      ? "h-11 sm:h-12 md:h-14"
      : "h-14 sm:h-16 md:h-[88px] lg:h-24";

  return (
    <Link
      href="/"
      onClick={onNavigateHome}
      aria-label="Globalbaba home"
      className="group inline-flex shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6A00]"
    >
      {!hasError ? (
        <>
          <Image
            src="/assets/GlobalApp.jpg"
            alt="Globalbaba"
            width={908}
            height={669}
            priority
            unoptimized
            onError={() => setHasError(true)}
            className={`${sizeClass} w-auto shrink-0 object-contain mix-blend-multiply dark:hidden`}
          />
          <Image
            src="/assets/GlobalApp_Dard.png"
            alt="Globalbaba"
            width={908}
            height={669}
            priority
            unoptimized
            onError={() => setHasError(true)}
            className={`hidden ${sizeClass} w-auto shrink-0 object-contain mix-blend-lighten dark:block`}
          />
        </>
      ) : (
        <span
          className={`inline-flex ${sizeClass} items-center gap-2 rounded-lg bg-[#111827] px-3.5 text-sm font-bold tracking-tight text-white shadow-xs transition-colors group-hover:bg-slate-800 dark:border dark:border-[#1F2937] dark:bg-[#1E293B]`}
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#FF6A00]" />
          Globalbaba
        </span>
      )}
    </Link>
  );
}
