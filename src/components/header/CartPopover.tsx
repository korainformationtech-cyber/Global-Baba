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
        className={`relative inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] ${
          isOpen
            ? "border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
            : "border-transparent text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-white/10 dark:hover:text-[#F8FAFC]"
        }`}
      >
        <ShoppingCart className="h-4.5 w-4.5" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="tabular-nums absolute -right-1 -top-1 inline-flex min-w-[17px] h-[17px] items-center justify-center rounded-md bg-[#B91C1C] px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white dark:ring-[#0F172A]"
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
        className={`absolute right-0 top-[calc(100%+10px)] z-50 w-72 origin-top-right rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm transition-all duration-150 ease-out motion-reduce:transition-none dark:border-[#1E293B] dark:bg-[#0F172A] sm:w-80 ${
          isOpen
            ? "pointer-events-auto visible translate-y-0 scale-100 opacity-100"
            : "pointer-events-none invisible -translate-y-1 scale-95 opacity-0"
        }`}
      >
        <div className="flex items-center justify-between">
          <h2
            id={dialogTitleId}
            className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
          >
            Shopping cart
          </h2>
          <span className="tabular-nums text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
            {totalCount} {totalCount === 1 ? "item" : "items"}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="mt-5 flex flex-col items-center text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#94A3B8]">
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-[13.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Your cart is empty
            </p>
            <p className="mt-1 text-[12px] text-[#475569] dark:text-[#94A3B8]">
              Browse our core equipment categories to get started.
            </p>
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-md border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#0F172A] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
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
              className="inline-flex h-9 w-full items-center justify-center rounded-md bg-[#B91C1C] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
            >
              Go to cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
