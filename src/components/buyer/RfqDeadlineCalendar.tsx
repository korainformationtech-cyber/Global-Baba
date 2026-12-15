"use client";

import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { usePopoverDismiss } from "@/hooks/usePopoverDismiss";

interface RfqDeadlineCalendarProps {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const mm = String(monthIndex + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

function formatDisplayDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Interactive B2B month calendar picker for RFQ "Quote Needed By" dates.
 * Past dates are strictly disabled and non-clickable.
 */
export function RfqDeadlineCalendar({
  id = "rfq-expires",
  name = "expiresAt",
  value,
  onChange,
}: RfqDeadlineCalendarProps) {
  const [{ todayYear, todayMonth, todayIso }] = useState(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    return {
      todayYear: y,
      todayMonth: m,
      todayIso: toIsoDate(y, m, d),
    };
  });

  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(todayMonth);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const closeCalendar = useCallback(() => {
    setIsOpen(false);
  }, []);

  usePopoverDismiss({
    isOpen,
    containerRef,
    triggerRef,
    onClose: closeCalendar,
  });

  const isAtCurrentMonth = viewYear === todayYear && viewMonth === todayMonth;

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number; iso: string } | null> = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        day,
        iso: toIsoDate(viewYear, viewMonth, day),
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  function handlePrevMonth() {
    if (isAtCurrentMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function handleSelectDate(iso: string) {
    if (iso < todayIso) return;
    onChange(iso);
    setIsOpen(false);
  }

  function handleToggleOpen() {
    if (!isOpen && value) {
      const [y, m] = value.split("-").map(Number);
      if (y && m && (y > todayYear || (y === todayYear && m - 1 >= todayMonth))) {
        setViewYear(y);
        setViewMonth(m - 1);
      }
    }
    setIsOpen((prev) => !prev);
  }

  return (
    <div ref={containerRef} className="relative">
      <input type="hidden" name={name} value={value} />

      <div className="relative flex items-center">
        <button
          ref={triggerRef}
          id={id}
          type="button"
          onClick={handleToggleOpen}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          className={`flex h-10 w-full items-center justify-between gap-2 rounded-md border bg-white px-3.5 text-left text-[13.5px] transition-colors focus:outline-none dark:bg-[#0B1120] ${
            isOpen
              ? "border-[#B91C1C] dark:border-[#B91C1C]"
              : "border-[#E2E8F0] hover:border-[#CBD5E1] dark:border-[#334155] dark:hover:border-[#475569]"
          }`}
        >
          <span className="flex items-center gap-2.5 truncate">
            <Calendar
              className="h-4 w-4 shrink-0 text-[#64748B] dark:text-[#94A3B8]"
              aria-hidden="true"
            />
            {value ? (
              <span className="font-medium tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                {formatDisplayDate(value)}
              </span>
            ) : (
              <span className="text-[#94A3B8]">Select deadline date</span>
            )}
          </span>
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear selected date"
            className="absolute right-2.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Choose quote deadline date"
          className="absolute left-0 top-[calc(100%+8px)] z-50 w-[296px] rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm animate-[gb-fade-in_120ms_ease-out] motion-reduce:animate-none dark:border-[#1E293B] dark:bg-[#0F172A]"
        >
          {/* Month / Year Navigation */}
          <div className="flex items-center justify-between gap-2 pb-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={isAtCurrentMonth}
              aria-label="Previous month"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] text-[#475569] transition-colors hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-35 dark:border-[#334155] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="font-display text-[13.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] text-[#475569] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 pb-1.5 text-center">
            {WEEKDAYS.map((dayName) => (
              <span
                key={dayName}
                className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]"
              >
                {dayName}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, index) => {
              if (!cell) {
                return <span key={`empty-${index}`} className="h-8 w-8" />;
              }

              const isPast = cell.iso < todayIso;
              const isToday = cell.iso === todayIso;
              const isSelected = cell.iso === value;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={isPast}
                  onClick={() => handleSelectDate(cell.iso)}
                  aria-label={formatDisplayDate(cell.iso)}
                  aria-pressed={isSelected}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-[12.5px] tabular-nums transition-colors ${
                    isPast
                      ? "cursor-not-allowed text-[#CBD5E1] line-through dark:text-[#475569]"
                      : isSelected
                        ? "bg-[#B91C1C] font-semibold text-white"
                        : isToday
                          ? "border border-[#B91C1C]/45 bg-[#FEF2F2] font-semibold text-[#B91C1C] dark:border-[#B91C1C]/50 dark:bg-red-500/15 dark:text-[#F87171]"
                          : "font-medium text-[#0F172A] hover:bg-[#F8FAFC] dark:text-[#E2E8F0] dark:hover:bg-[#1E293B]"
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Quick Footer */}
          <div className="mt-3 flex items-center justify-between border-t border-[#E2E8F0] pt-2.5 text-[12px] dark:border-[#1E293B]">
            <button
              type="button"
              onClick={() => handleSelectDate(todayIso)}
              className="font-semibold text-[#B91C1C] hover:underline dark:text-[#F87171]"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
              className="font-medium text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
