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
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-[#EFF6FF] via-[#F8FAFC] to-[#F4F5F7] text-[#111827] dark:from-[#161B26] dark:via-[#111827] dark:to-[#0B1120] dark:text-[#F8FAFC]">
      <header className="border-b border-blue-200/70 bg-white/80 backdrop-blur-sm dark:border-[#1F2937] dark:bg-[#111827]/85">
        <div className="mx-auto flex min-h-[68px] max-w-6xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <BrandLogo size="compact" />
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#1D4ED8] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to marketplace</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-12">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-[#ECFDF5] px-3 py-1 text-[11.5px] font-semibold text-[#047857] dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{badgeLabel}</span>
          </div>

          <h1 className="mt-4 font-display text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-[#111827] dark:text-[#F8FAFC] sm:text-[34px]">
            {title}
          </h1>
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
            {subtitle}
          </p>

          <ul className="mt-6 space-y-3">
            {SOURCING_HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-[13.5px] text-[#334155] dark:text-[#CBD5E1]"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 grid grid-cols-2 gap-3 rounded-2xl border border-[#E5E7EB] bg-white/90 p-4 shadow-2xs dark:border-[#1F2937] dark:bg-[#111827]">
            <div>
              <p className="font-display text-lg font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
                &lt; 4h
              </p>
              <p className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                Sourcing Desk Response
              </p>
            </div>
            <div className="border-l border-[#E5E7EB] pl-3 dark:border-[#1F2937]">
              <p className="font-display text-lg font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
                100%
              </p>
              <p className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                Managed QC Assurance
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-[0_14px_34px_rgba(15,23,42,0.06)] dark:border-[#1F2937] dark:bg-[#111827] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)] sm:p-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
