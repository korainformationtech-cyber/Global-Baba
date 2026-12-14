"use client";

import {
  Building2,
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  UserCog,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useId, useRef, useState } from "react";
import { signOutAction } from "@/app/actions/auth";
import { usePopoverDismiss } from "@/hooks/usePopoverDismiss";
import type { BuyerSession } from "@/types/auth";

interface BuyerAccountMenuProps {
  buyer: BuyerSession;
}

function getBuyerInitials(buyer: BuyerSession): string {
  const source = buyer.fullName?.trim() || buyer.email;
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/**
 * Desktop header dropdown for authenticated buyers with links to /buyer workspace and Sign out.
 */
export function BuyerAccountMenu({ buyer }: BuyerAccountMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuTitleId = useId();

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  usePopoverDismiss({
    isOpen,
    containerRef,
    triggerRef,
    onClose: closeMenu,
  });

  const displayName = buyer.fullName?.trim() || buyer.email.split("@")[0] || "Buyer";
  const initials = getBuyerInitials(buyer);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`inline-flex h-9 items-center gap-2 rounded-full border pl-1.5 pr-3 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
          isOpen
            ? "border-[#2563EB]/35 bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#3B82F6]/40 dark:bg-blue-500/15 dark:text-[#60A5FA]"
            : "border-[#E5E7EB] bg-white text-[#111827] hover:border-[#2563EB] hover:text-[#1D4ED8] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
        }`}
      >
        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-[11px] font-bold text-white dark:bg-[#2563EB]">
          {initials}
        </span>
        <span className="max-w-[120px] truncate">{displayName}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby={menuTitleId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`absolute right-0 top-[calc(100%+12px)] z-50 w-72 origin-top-right rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_14px_34px_rgba(15,23,42,0.12)] transition-all duration-150 ease-out motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#111827] dark:shadow-[0_14px_34px_rgba(0,0,0,0.55)] ${
          isOpen
            ? "pointer-events-auto visible translate-y-0 scale-100 opacity-100"
            : "pointer-events-none invisible -translate-y-1 scale-95 opacity-0"
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute -top-2 right-5 h-3.5 w-3.5 rotate-45 border-l border-t border-[#E5E7EB] bg-white dark:border-[#1F2937] dark:bg-[#111827]"
        />

        <div className="border-b border-[#E5E7EB] pb-3 dark:border-[#1F2937]">
          <p
            id={menuTitleId}
            className="truncate font-display text-[14.5px] font-bold text-[#111827] dark:text-[#F8FAFC]"
          >
            {displayName}
          </p>
          <p className="truncate text-[12px] text-[#64748B] dark:text-[#94A3B8]">
            {buyer.email}
          </p>
          {buyer.buyerProfile?.companyName && (
            <p className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-md bg-[#F4F5F7] px-2 py-0.5 text-[11px] font-medium text-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
              <Building2 className="h-3 w-3 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
              <span className="truncate">{buyer.buyerProfile.companyName}</span>
            </p>
          )}
        </div>

        <nav aria-label="Buyer account navigation" className="mt-2.5 space-y-1">
          <Link
            href="/buyer"
            onClick={closeMenu}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[#334155] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B] dark:hover:text-[#60A5FA]"
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Buyer Dashboard</span>
          </Link>
          <Link
            href="/buyer/rfqs"
            onClick={closeMenu}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[#334155] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B] dark:hover:text-[#60A5FA]"
          >
            <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>My RFQs &amp; Quote Options</span>
          </Link>
          <Link
            href="/buyer/profile"
            onClick={closeMenu}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[#334155] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B] dark:hover:text-[#60A5FA]"
          >
            <UserCog className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Company Profile</span>
          </Link>
        </nav>

        <form action={signOutAction} className="mt-2.5 border-t border-[#E5E7EB] pt-2.5 dark:border-[#1F2937]">
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-semibold text-[#DC2626] transition-colors hover:bg-[#FEF2F2] dark:text-[#F87171] dark:hover:bg-red-500/15"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </form>
      </div>
    </div>
  );
}
