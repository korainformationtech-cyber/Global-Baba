"use client";

import { ShoppingCart } from "lucide-react";
import { useCallback, useId, useRef, useState } from "react";
import { usePopoverDismiss } from "@/hooks/usePopoverDismiss";
import type { CartItem } from "@/types/shell";

interface CartPopoverProps {
  items: readonly CartItem[];
  onExploreCategories?: () => void;
}

/**
 * Cart icon trigger with item count badge and shopping cart preview popover.
 */
export function CartPopover({
  items,
  onExploreCategories,
}: CartPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogTitleId = useId();

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const closePopover = useCallback(() => {
    setIsOpen(false);
  }, []);

  usePopoverDismiss({
    isOpen,
    containerRef,
    triggerRef,
    onClose: closePopover,
  });

  const handlePrimaryAction = () => {
    setIsOpen(false);
    onExploreCategories?.();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={`Shopping cart, ${totalCount} ${totalCount === 1 ? "item" : "items"}`}
        className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
          isOpen
            ? "border-[#2563EB]/25 bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#3B82F6]/40 dark:bg-blue-500/15 dark:text-[#60A5FA]"
            : "border-transparent text-[#334155] hover:bg-slate-900/5 hover:text-[#111827] dark:text-[#CBD5E1] dark:hover:bg-white/10 dark:hover:text-[#F8FAFC]"
        }`}
      >
        <ShoppingCart className="h-5 w-5" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="tabular-nums absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:bg-[#EF4444] dark:ring-[#111827]"
        >
          {totalCount}
        </span>
      </button>

      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby={dialogTitleId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`absolute right-0 top-[calc(100%+12px)] z-50 w-72 origin-top-right rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_14px_34px_rgba(15,23,42,0.1)] transition-all duration-150 ease-out motion-reduce:transition-none dark:border-[#1F2937] dark:bg-[#111827] dark:shadow-[0_14px_34px_rgba(0,0,0,0.55)] sm:w-80 ${
          isOpen
            ? "pointer-events-auto visible translate-y-0 scale-100 opacity-100"
            : "pointer-events-none invisible -translate-y-1 scale-95 opacity-0"
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute -top-2 right-3.5 h-3.5 w-3.5 rotate-45 border-l border-t border-[#E5E7EB] bg-white dark:border-[#1F2937] dark:bg-[#111827]"
        />

        <div className="flex items-center justify-between">
          <h2
            id={dialogTitleId}
            className="font-display text-[15px] font-bold tracking-[-0.015em] text-[#111827] dark:text-[#F8FAFC]"
          >
            Shopping cart
          </h2>
          <span className="tabular-nums text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
            {totalCount} {totalCount === 1 ? "item" : "items"}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="mt-5 flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F5F7] text-[#64748B] dark:bg-[#1E293B] dark:text-[#94A3B8]">
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-[13.5px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
              Your cart is empty
            </p>
            <p className="mt-1 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
              Browse our core equipment categories to get started.
            </p>
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-4 text-[13px] font-semibold tracking-[-0.01em] text-[#111827] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
            >
              Browse categories
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <ul className="divide-y divide-[#E5E7EB] dark:divide-[#1F2937]">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-2 text-[13px]"
                >
                  <span className="truncate font-medium text-[#111827] dark:text-[#F8FAFC]">
                    {item.title}
                  </span>
                  <span className="tabular-nums ml-3 shrink-0 text-[#64748B] dark:text-[#94A3B8]">
                    ×{item.quantity}
                  </span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="inline-flex h-10 w-full items-center justify-center rounded-full bg-[#DC2626] px-4 text-[13px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
            >
              Go to cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
