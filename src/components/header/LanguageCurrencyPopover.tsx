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
        className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] ${
          isOpen
            ? "border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
            : "border-transparent text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-white/10 dark:hover:text-[#F8FAFC]"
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
        className={`absolute right-0 top-[calc(100%+10px)] z-50 w-80 origin-top-right rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm transition-all duration-150 ease-out motion-reduce:transition-none dark:border-[#1E293B] dark:bg-[#0F172A] ${
          isOpen
            ? "pointer-events-auto visible translate-y-0 scale-100 opacity-100"
            : "pointer-events-none invisible -translate-y-1 scale-95 opacity-0"
        }`}
      >
        <h2
          id={dialogTitleId}
          className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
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
                className="h-9 w-full appearance-none rounded-md border border-[#E2E8F0] bg-white pl-3 pr-9 text-[13px] text-[#0F172A] transition-colors focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#B91C1C]"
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
                className="h-9 w-full appearance-none rounded-md border border-[#E2E8F0] bg-white pl-3 pr-9 text-[13px] text-[#0F172A] transition-colors focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#B91C1C]"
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
            className="mt-1 inline-flex h-9 w-full items-center justify-center rounded-md bg-[#B91C1C] text-[13px] font-semibold text-white transition-colors hover:bg-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
          >
            {t.save}
          </button>
        </div>
      </div>
    </div>
  );
}
