"use client";

import { ChevronDown, Globe } from "lucide-react";
import { useCallback, useId, useRef, useState } from "react";
import { CURRENCY_OPTIONS, LANGUAGE_OPTIONS } from "@/data/shell-data";
import { getTranslations } from "@/data/translations";
import { usePopoverDismiss } from "@/hooks/usePopoverDismiss";

interface LanguageCurrencyPopoverProps {
  language: string;
  currency: string;
  onSave: (language: string, currency: string) => void;
}

/**
 * Globe icon trigger and Language & Currency selector popover.
 */
export function LanguageCurrencyPopover({
  language,
  currency,
  onSave,
}: LanguageCurrencyPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftLanguage, setDraftLanguage] = useState(language);
  const [draftCurrency, setDraftCurrency] = useState(currency);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const languageSelectId = useId();
  const currencySelectId = useId();
  const dialogTitleId = useId();
  const t = getTranslations(language).languagePopover;

  const closePopover = useCallback(() => {
    setIsOpen(false);
  }, []);

  usePopoverDismiss({
    isOpen,
    containerRef,
    triggerRef,
    onClose: closePopover,
  });

  const handleToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setDraftLanguage(language);
        setDraftCurrency(currency);
      }
      return next;
    });
  };

  const handleSave = () => {
    onSave(draftLanguage, draftCurrency);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={`Set language and currency (${language.toUpperCase()} / ${currency})`}
        title={`Language: ${language.toUpperCase()} · Currency: ${currency}`}
        className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
          isOpen
            ? "border-[#2563EB]/25 bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#3B82F6]/40 dark:bg-blue-500/15 dark:text-[#60A5FA]"
            : "border-transparent text-[#334155] hover:bg-slate-900/5 hover:text-[#111827] dark:text-[#CBD5E1] dark:hover:bg-white/10 dark:hover:text-[#F8FAFC]"
        }`}
      >
        <Globe className="h-5 w-5" aria-hidden="true" />
      </button>

      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby={dialogTitleId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`absolute right-0 top-[calc(100%+12px)] z-50 w-80 origin-top-right rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_14px_34px_rgba(15,23,42,0.1)] transition-all duration-150 ease-out motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#111827] dark:shadow-[0_14px_34px_rgba(0,0,0,0.55)] ${
          isOpen
            ? "pointer-events-auto visible translate-y-0 scale-100 opacity-100"
            : "pointer-events-none invisible -translate-y-1 scale-95 opacity-0"
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute -top-2 right-3.5 h-3.5 w-3.5 rotate-45 border-l border-t border-[#E5E7EB] bg-white dark:border-[#1F2937] dark:bg-[#111827]"
        />

        <h2
          id={dialogTitleId}
          className="font-display text-[15px] font-bold tracking-[-0.015em] text-[#111827] dark:text-[#F8FAFC]"
        >
          {t.title}
        </h2>
        <p className="mt-1 text-[12px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
          {t.description}
        </p>

        <div className="mt-4 space-y-3.5">
          <div>
            <label
              htmlFor={languageSelectId}
              className="mb-1.5 block text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
            >
              {t.languageLabel}
            </label>
            <div className="relative">
              <select
                id={languageSelectId}
                value={draftLanguage}
                onChange={(event) => setDraftLanguage(event.target.value)}
                className="h-10 w-full appearance-none rounded-lg border border-[#E5E7EB] bg-white pl-3 pr-9 text-[13px] text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
              >
                {LANGUAGE_OPTIONS.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={currencySelectId}
              className="mb-1.5 block text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
            >
              {t.currencyLabel}
            </label>
            <div className="relative">
              <select
                id={currencySelectId}
                value={draftCurrency}
                onChange={(event) => setDraftCurrency(event.target.value)}
                className="h-10 w-full appearance-none rounded-lg border border-[#E5E7EB] bg-white pl-3 pr-9 text-[13px] text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
              >
                {CURRENCY_OPTIONS.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="mt-1 inline-flex h-10 w-full items-center justify-center rounded-full bg-[#DC2626] text-[13px] font-semibold tracking-[-0.01em] text-white shadow-xs transition-colors hover:bg-[#B91C1C] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
          >
            {t.save}
          </button>
        </div>
      </div>
    </div>
  );
}
