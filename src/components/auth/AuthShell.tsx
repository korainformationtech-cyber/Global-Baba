import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AuthShellProps {
  title: string;
  subtitle: string;
  badgeLabel: string;
  children: ReactNode;
}

const SOURCING_HIGHLIGHTS = [
  "One RFQ for Material Handling, Lighting, Industrial Machinery, Sports & Gym equipment",
  "Curated Globalbaba Quote Options reviewed by our Managed QC team",
  "Dedicated Globalbaba Sourcing Desk updates from inquiry to delivery",
] as const;

/**
 * Shared light/dark B2B layout for /login and /signup screens.
 */
export function AuthShell({
  title,
  subtitle,
  badgeLabel,
  children,
}: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <header className="border-b border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#0F172A]">
        <div className="mx-auto flex min-h-[64px] max-w-6xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <BrandLogo size="compact" />
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-[13px] font-medium text-[#0F172A] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to marketplace</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-[#ECFDF5] px-2.5 py-1 text-[11.5px] font-semibold text-[#047857] dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{badgeLabel}</span>
          </div>

          <h1 className="mt-3.5 font-display text-[26px] font-bold leading-tight tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC] sm:text-[28px]">
            {title}
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
            {subtitle}
          </p>

          <ul className="mt-5 space-y-2.5">
            {SOURCING_HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-[13px] text-[#475569] dark:text-[#CBD5E1]"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#047857] dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid grid-cols-2 gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#0F172A]">
            <div>
              <p className="font-display text-lg font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                &lt; 4h
              </p>
              <p className="text-[12px] font-medium text-[#475569] dark:text-[#94A3B8]">
                Sourcing Desk Response
              </p>
            </div>
            <div className="border-l border-[#E2E8F0] pl-3 dark:border-[#1E293B]">
              <p className="font-display text-lg font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                100%
              </p>
              <p className="text-[12px] font-medium text-[#475569] dark:text-[#94A3B8]">
                Managed QC Assurance
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 dark:border-[#1E293B] dark:bg-[#0F172A] sm:p-7">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
