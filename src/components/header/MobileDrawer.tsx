"use client";

import {
  BadgeCheck,
  Building2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Target,
  User,
  UserCog,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type RefObject,
} from "react";
import { signOutAction } from "@/app/actions/auth";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CategoryIcon } from "@/components/icons/CategoryIcon";
import { IndiaFlag } from "@/components/icons/IndiaFlag";
import {
  CATEGORIES,
  CURRENCY_OPTIONS,
  LANGUAGE_OPTIONS,
} from "@/data/shell-data";
import { getTranslations } from "@/data/translations";
import type { BuyerSession } from "@/types/auth";
import type { CategoryId, RegionPreferences } from "@/types/shell";

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeCategory: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId) => void;
  preferences: RegionPreferences;
  onSavePreferences: (language: string, currency: string) => void;
  buyer?: BuyerSession | null;
  onAuthAction: (mode: "login" | "signup") => void;
  onQuickAction?: (label: string) => void;
  triggerRef?: RefObject<HTMLButtonElement | null>;
}

const MOBILE_QUICK_ACTIONS = [
  { label: "Request for Quotation", icon: Target },
  { label: "The Big Players", icon: BadgeCheck },
  { label: "Prime Hub Supplies", icon: Zap },
] as const;

/**
 * Responsive slide-over drawer for mobile navigation, account actions, and region settings.
 */
export function MobileDrawer({
  isOpen,
  onClose,
  activeCategory,
  onSelectCategory,
  preferences,
  onSavePreferences,
  buyer = null,
  onAuthAction,
  onQuickAction,
  triggerRef,
}: MobileDrawerProps) {
  const [draftLanguage, setDraftLanguage] = useState(preferences.language);
  const [draftCurrency, setDraftCurrency] = useState(preferences.currency);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const drawerPanelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const langId = useId();
  const currId = useId();
  const t = getTranslations(preferences.language).mobileDrawer;

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setDraftLanguage(preferences.language);
      setDraftCurrency(preferences.currency);
    }
  }

  const handleClose = useCallback(() => {
    onClose();
    window.requestAnimationFrame(() => {
      triggerRef?.current?.focus();
    });
  }, [onClose, triggerRef]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const desktopMedia = window.matchMedia("(min-width: 768px)");
    if (desktopMedia.matches) {
      onClose();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
        return;
      }

      if (event.key === "Tab" && drawerPanelRef.current) {
        const focusable = drawerPanelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), select:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) {
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    desktopMedia.addEventListener("change", handleMediaChange);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      desktopMedia.removeEventListener("change", handleMediaChange);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, handleClose]);

  return (
    <div
      inert={!isOpen}
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 transition-all duration-300 motion-reduce:transition-none md:hidden ${
        isOpen
          ? "pointer-events-auto visible"
          : "pointer-events-none invisible"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className={`fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] transition-opacity duration-200 motion-reduce:transition-none dark:bg-black/65 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
        aria-hidden="true"
      />

      <div
        ref={drawerPanelRef}
        className={`relative flex h-full w-full max-w-xs flex-col border-r border-[#E5E7EB] bg-white shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#111827] ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4 dark:border-[#1F2937]">
          <span
            id={titleId}
            className="font-display text-base font-bold tracking-[-0.015em] text-[#111827] dark:text-[#F8FAFC]"
          >
            Menu
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#F4F5F7] hover:text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Account actions */}
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F4F5F7] p-4 dark:border-[#1F2937] dark:bg-[#0F172A]">
            {buyer ? (
              <div>
                <div className="flex items-center gap-2.5 text-[13.5px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-[12px] font-bold text-white dark:bg-[#2563EB]">
                    {(buyer.fullName || buyer.email).slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate">
                      {buyer.fullName || buyer.email.split("@")[0]}
                    </p>
                    {buyer.buyerProfile?.companyName && (
                      <p className="flex items-center gap-1 truncate text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                        <Building2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {buyer.buyerProfile.companyName}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-3 space-y-1.5">
                  <Link
                    href="/buyer"
                    onClick={onClose}
                    className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-[12.5px] font-semibold text-[#111827] transition-colors hover:text-[#1D4ED8] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                    <span>Buyer Dashboard</span>
                  </Link>
                  <Link
                    href="/buyer/rfqs"
                    onClick={onClose}
                    className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-[12.5px] font-semibold text-[#111827] transition-colors hover:text-[#1D4ED8] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                  >
                    <ClipboardList className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                    <span>My RFQs &amp; Quotes</span>
                  </Link>
                  <Link
                    href="/buyer/profile"
                    onClick={onClose}
                    className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-[12.5px] font-semibold text-[#111827] transition-colors hover:text-[#1D4ED8] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                  >
                    <UserCog className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                    <span>Company Profile</span>
                  </Link>
                  <form action={signOutAction} className="pt-1">
                    <button
                      type="submit"
                      className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[#DC2626] px-3 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#B91C1C]"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2.5 text-[13.5px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#334155] shadow-2xs ring-1 ring-[#E5E7EB] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:ring-[#334155]">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>Account</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onAuthAction("login");
                      onClose();
                    }}
                    className="inline-flex h-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-3 text-[13px] font-semibold tracking-[-0.01em] text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#1D4ED8] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAuthAction("signup");
                      onClose();
                    }}
                    className="inline-flex h-9 items-center justify-center rounded-full bg-[#DC2626] px-3 text-[13px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#B91C1C]"
                  >
                    Join free
                  </button>
                </div>
              </>
            )}
          </div>

          {/* 5 Core Categories */}
          <div>
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] dark:text-[#94A3B8]">
              Categories
            </p>
            <ul className="space-y-1">
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;
                return (
                  <li key={category.id}>
                    <Link
                      href={`/categories/${category.id}`}
                      onClick={() => {
                        onSelectCategory(category.id);
                        onClose();
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium transition-colors ${
                        isActive
                          ? "bg-[#FEF2F2] font-semibold text-[#B91C1C] dark:bg-red-500/15 dark:text-[#F87171]"
                          : "text-[#334155] hover:bg-[#F4F5F7] hover:text-[#111827] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
                      }`}
                    >
                      <CategoryIcon
                        name={category.icon}
                        className="h-4 w-4 shrink-0"
                      />
                      <span>{category.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* B2B Quick Actions */}
          <div className="border-t border-[#E5E7EB] pt-5 dark:border-[#1F2937]">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] dark:text-[#94A3B8]">
              {t.b2bSourcing}
            </p>
            <ul className="space-y-1">
              {MOBILE_QUICK_ACTIONS.map(({ label, icon: Icon }) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickAction?.(label);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13.5px] font-medium text-[#334155] transition-colors hover:bg-[#F4F5F7] hover:text-[#DC2626] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B] dark:hover:text-[#F87171]"
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-white dark:bg-[#2563EB]">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Appearance & Region Settings */}
          <div className="space-y-3 border-t border-[#E5E7EB] pt-5 dark:border-[#1F2937]">
            <ThemeToggle variant="row" />

            <div className="flex items-center justify-between rounded-lg bg-[#F4F5F7] px-3 py-2.5 dark:bg-[#0F172A]">
              <span className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                {t.deliverTo}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
                <IndiaFlag />
                <span>
                  {preferences.countryName} ({preferences.countryCode})
                </span>
              </span>
            </div>

            <div>
              <label
                htmlFor={langId}
                className="mb-1 block text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
              >
                {t.languageLabel}
              </label>
              <select
                id={langId}
                value={draftLanguage}
                onChange={(event) => setDraftLanguage(event.target.value)}
                className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
              >
                {LANGUAGE_OPTIONS.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={currId}
                className="mb-1 block text-[12px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
              >
                {t.currencyLabel}
              </label>
              <select
                id={currId}
                value={draftCurrency}
                onChange={(event) => setDraftCurrency(event.target.value)}
                className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
              >
                {CURRENCY_OPTIONS.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                onSavePreferences(draftLanguage, draftCurrency);
                onClose();
              }}
              className="inline-flex h-9 w-full items-center justify-center rounded-full bg-[#DC2626] text-[13px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#B91C1C]"
            >
              {t.savePreferences}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
