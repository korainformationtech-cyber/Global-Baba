import Link from "next/link";
import { ArrowUpRight, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { signOutAction } from "@/app/actions/auth";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

interface BuyerWorkspaceShellProps {
  activeSection: "overview" | "rfqs" | "profile";
  children: ReactNode;
}

const NAV_ITEMS = [
  { key: "overview", label: "Overview", href: "/buyer" },
  { key: "rfqs", label: "My RFQs & Quotes", href: "/buyer/rfqs" },
  { key: "profile", label: "Company Profile", href: "/buyer/profile" },
] as const;

/**
 * Shared light/dark enterprise shell for authenticated /buyer workspace pages.
 */
export function BuyerWorkspaceShell({
  activeSection,
  children,
}: BuyerWorkspaceShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md dark:border-[#1E293B] dark:bg-[#111827]/95">
        <div className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <BrandLogo size="compact" />

            <nav
              aria-label="Buyer workspace"
              className="hidden items-center gap-1 md:flex"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = item.key === activeSection;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`relative px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
                      isActive
                        ? "text-[#1D4ED8] dark:text-[#60A5FA]"
                        : "text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3.5 -bottom-[14px] h-[2px] rounded-full bg-[#1D4ED8] dark:bg-[#60A5FA]"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex h-8.5 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12.5px] font-semibold text-[#334155] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-[#CBD5E1] hover:text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:text-white"
            >
              <span>Marketplace</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
            </Link>
            <ThemeToggle />
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12.5px] font-semibold text-[#475569] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-[#F87171]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </div>

        {/* Mobile Sub-Navigation */}
        <nav
          aria-label="Buyer workspace mobile"
          className="flex items-center gap-1 overflow-x-auto border-t border-[#F1F5F9] px-4 md:hidden dark:border-[#1E293B]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.key === activeSection;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`shrink-0 border-b-2 px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                  isActive
                    ? "border-[#1D4ED8] text-[#1D4ED8] dark:border-[#60A5FA] dark:text-[#60A5FA]"
                    : "border-transparent text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 animate-[gb-slide-up_220ms_ease-out] motion-reduce:animate-none sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
