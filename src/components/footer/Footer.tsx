import Link from "next/link";
import { Globe } from "lucide-react";
import { IndiaFlag } from "@/components/icons/IndiaFlag";
import { FOOTER_COLUMNS } from "@/data/shell-data";
import { getTranslations } from "@/data/translations";

interface SocialItem {
  label: string;
  href: string;
  path: string;
}

const SOCIAL_ITEMS: readonly SocialItem[] = [
  {
    label: "LinkedIn",
    href: "#linkedin",
    path: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  },
  {
    label: "X (Twitter)",
    href: "#x",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    label: "Instagram",
    href: "#instagram",
    path: "M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z",
  },
  {
    label: "YouTube",
    href: "#youtube",
    path: "M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33zM9.75 15.02V8.48l5.75 3.27-5.75 3.27z",
  },
] as const;

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms of Use", href: "#terms" },
  { label: "Cookie Preferences", href: "#cookies" },
  { label: "Accessibility", href: "#accessibility" },
] as const;

interface FooterProps {
  language?: string;
  currency?: string;
}

/**
 * Responsive multi-column Globalbaba footer with balanced link hierarchy,
 * social links, region summary, and legal bar.
 */
export function Footer({ language = "en", currency = "INR" }: FooterProps = {}) {
  const t = getTranslations(language).footer;
  const legalLabels: Record<string, string> = {
    "Privacy Policy": t.privacyPolicy,
    "Terms of Use": t.termsOfUse,
    "Cookie Preferences": t.cookiePreferences,
    Accessibility: t.accessibility,
  };

  return (
    <footer className="border-t border-[#E5E7EB] bg-white text-[#475569] transition-colors duration-200 motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#111827] dark:text-[#94A3B8]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#111827] dark:text-[#F8FAFC]">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[13px] text-[#475569] transition-colors hover:text-[#DC2626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:text-[#94A3B8] dark:hover:text-[#F87171]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* 5th Column: Stay Connected */}
          <div className="col-span-2 sm:col-span-1">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#111827] dark:text-[#F8FAFC]">
              {t.stayConnected}
            </h2>
            <p className="mt-4 text-[13px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
              {t.stayConnectedDescription}
            </p>

            <div className="mt-4 flex items-center gap-2.5">
              {SOCIAL_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F4F5F7] text-[#334155] transition-colors hover:border-[#2563EB]/35 hover:bg-[#EFF6FF] hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:border-[#1F2937] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:border-[#60A5FA]/45 dark:hover:bg-blue-500/15 dark:hover:text-[#60A5FA]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 fill-current"
                    aria-hidden="true"
                  >
                    <path d={item.path} />
                  </svg>
                </Link>
              ))}
            </div>

            <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F4F5F7] px-3 py-1.5 text-[12px] font-medium text-[#334155] dark:border-[#1F2937] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
              <Globe
                className="h-3.5 w-3.5 text-[#64748B] dark:text-[#94A3B8]"
                aria-hidden="true"
              />
              <span>{t.regionLabel}</span>
              <IndiaFlag />
              <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                India (IN) · {currency}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-[#E5E7EB] bg-[#F4F5F7]/70 transition-colors duration-200 motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#0B1120]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 text-[12px] text-[#64748B] dark:text-[#94A3B8] sm:flex-row sm:px-6 lg:px-8">
          <p className="text-center sm:text-left">
            &copy; <span className="tabular-nums">2026</span> {t.rightsReserved}
          </p>

          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:hover:text-[#F8FAFC]"
                >
                  {legalLabels[link.label] ?? link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
