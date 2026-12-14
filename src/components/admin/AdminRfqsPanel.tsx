"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  LogOut,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  User,
} from "lucide-react";
import {
  adminSignOutAction,
  updateAdminRfqStatusAction,
  type AdminActionState,
} from "@/app/actions/admin";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CATEGORIES } from "@/data/shell-data";
import type { AdminRfqRecord } from "@/lib/admin-rfqs";
import type { CategoryId } from "@/types/shell";

interface AdminRfqsPanelProps {
  adminEmail: string;
  initialRfqs: AdminRfqRecord[];
}

const INITIAL_STATUS_STATE: AdminActionState = { status: "idle" };

const STATUS_BADGE_MAP: Record<string, string> = {
  OPEN: "border-[#DBEAFE] bg-[#EFF6FF] text-[#1D4ED8] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-[#60A5FA]",
  QUOTED:
    "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-emerald-700/60 dark:bg-emerald-950/60 dark:text-emerald-300",
  AWARDED:
    "border-[#C7D2FE] bg-[#EEF2FF] text-[#4338CA] dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300",
  CLOSED:
    "border-[#E5E7EB] bg-[#F3F4F6] text-[#4B5563] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]",
  EXPIRED:
    "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300",
};

const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function AdminRfqStatusForm({
  rfqId,
  currentStatus,
}: {
  rfqId: string;
  currentStatus: AdminRfqRecord["status"];
}) {
  const [state, formAction, isPending] = useActionState(
    updateAdminRfqStatusAction,
    INITIAL_STATUS_STATE,
  );

  return (
    <div className="flex flex-col items-start gap-1.5 sm:items-end">
      <form action={formAction} className="flex items-center gap-2">
        <input type="hidden" name="rfqId" value={rfqId} />
        <select
          name="status"
          aria-label="Update RFQ status"
          defaultValue={currentStatus}
          key={currentStatus}
          className="h-8.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[12.5px] font-semibold text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.03)] focus:border-[#1D4ED8] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
        >
          <option value="OPEN">OPEN</option>
          <option value="QUOTED">QUOTED</option>
          <option value="AWARDED">AWARDED</option>
          <option value="CLOSED">CLOSED</option>
          <option value="EXPIRED">EXPIRED</option>
        </select>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-8.5 items-center justify-center rounded-lg bg-[#1D4ED8] px-3.5 text-[12.5px] font-semibold text-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Save Status"}
        </button>
      </form>

      {state.status === "success" && state.message && (
        <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#047857] dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{state.message}</span>
        </span>
      )}
      {state.status === "error" && state.message && (
        <span className="text-[11.5px] font-medium text-[#DC2626] dark:text-red-400">
          {state.message}
        </span>
      )}
    </div>
  );
}

/**
 * Clean, well-aligned Admin Sourcing Desk workspace for managing buyer RFQs.
 */
export function AdminRfqsPanel({
  adminEmail,
  initialRfqs,
}: AdminRfqsPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  function toggleExpand(rfqId: string) {
    setExpandedIds((prev) => ({
      ...prev,
      [rfqId]: !prev[rfqId],
    }));
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredRfqs = initialRfqs.filter((rfq) => {
    if (statusFilter !== "ALL" && rfq.status !== statusFilter) {
      return false;
    }
    if (categoryFilter !== "ALL" && rfq.categoryId !== categoryFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      rfq.title.toLowerCase().includes(normalizedQuery) ||
      (rfq.buyer.companyName?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (rfq.buyer.fullName?.toLowerCase().includes(normalizedQuery) ?? false) ||
      rfq.buyer.email.toLowerCase().includes(normalizedQuery)
    );
  });

  const openCount = initialRfqs.filter((r) => r.status === "OPEN").length;
  const quotedCount = initialRfqs.filter((r) => r.status === "QUOTED").length;
  const awardedCount = initialRfqs.filter((r) => r.status === "AWARDED").length;
  const closedCount = initialRfqs.filter(
    (r) => r.status === "CLOSED" || r.status === "EXPIRED",
  ).length;

  const STATUS_TABS = [
    { key: "ALL", label: "All", count: initialRfqs.length },
    { key: "OPEN", label: "Open", count: openCount },
    { key: "QUOTED", label: "Quoted", count: quotedCount },
    { key: "AWARDED", label: "Awarded", count: awardedCount },
    { key: "CLOSED", label: "Closed", count: closedCount },
  ] as const;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md dark:border-[#1E293B] dark:bg-[#111827]/95">
        <div className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <BrandLogo size="compact" />
            <span className="hidden items-center gap-1.5 rounded-md border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-1 text-[11.5px] font-semibold text-[#1D4ED8] sm:inline-flex dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-[#60A5FA]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin Sourcing Desk</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-[12.5px] font-medium text-[#64748B] md:inline dark:text-[#94A3B8]">
              {adminEmail}
            </span>
            <Link
              href="/"
              className="inline-flex h-8.5 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12.5px] font-semibold text-[#334155] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-[#CBD5E1] hover:text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
            >
              <span>Marketplace</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
            </Link>
            <ThemeToggle />
            <form action={adminSignOutAction}>
              <button
                type="submit"
                className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-[12.5px] font-semibold text-[#475569] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-7 animate-[gb-slide-up_220ms_ease-out] motion-reduce:animate-none sm:px-6 lg:px-8">
        {/* Page Title & Summary Metrics */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-5 lg:flex-row lg:items-end dark:border-[#1E293B]">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#64748B] dark:text-[#94A3B8]">
              Admin Panel · Quotation Queue
            </p>
            <h1 className="mt-1 font-display text-[22px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC] sm:text-[26px]">
              Buyer RFQs &amp; Status Management
            </h1>
            <p className="mt-1 text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">
              Review buyer specifications, reach out using the buyer contact card, and update status once quoted.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
            <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-center dark:border-[#1E293B] dark:bg-[#111827]">
              <p className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                Total
              </p>
              <p className="font-display text-[18px] font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                {initialRfqs.length}
              </p>
            </div>
            <div className="rounded-lg border border-[#DBEAFE] bg-[#EFF6FF]/70 px-3.5 py-2.5 text-center dark:border-blue-500/20 dark:bg-blue-500/10">
              <p className="text-[11px] font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                Open
              </p>
              <p className="font-display text-[18px] font-bold tabular-nums text-[#1D4ED8] dark:text-[#60A5FA]">
                {openCount}
              </p>
            </div>
            <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5]/70 px-3.5 py-2.5 text-center dark:border-emerald-700/40 dark:bg-emerald-950/30">
              <p className="text-[11px] font-medium text-[#047857] dark:text-emerald-400">
                Quoted
              </p>
              <p className="font-display text-[18px] font-bold tabular-nums text-[#047857] dark:text-emerald-400">
                {quotedCount}
              </p>
            </div>
            <div className="rounded-lg border border-[#C7D2FE] bg-[#EEF2FF]/70 px-3.5 py-2.5 text-center dark:border-indigo-500/20 dark:bg-indigo-500/10">
              <p className="text-[11px] font-medium text-[#4338CA] dark:text-indigo-300">
                Awarded
              </p>
              <p className="font-display text-[18px] font-bold tabular-nums text-[#4338CA] dark:text-indigo-300">
                {awardedCount}
              </p>
            </div>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:flex-row lg:items-center dark:border-[#1E293B] dark:bg-[#111827]">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`inline-flex h-8.5 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold transition-colors ${
                    isActive
                      ? "bg-[#0F172A] text-white dark:bg-[#1D4ED8]"
                      : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.2 text-[11px] tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#F1F5F9] text-[#64748B] dark:bg-[#1E293B] dark:text-[#94A3B8]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, company, buyer..."
                className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-white pl-8.5 pr-3 text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none sm:w-64 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
            >
              <option value="ALL">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Aligned RFQ Cards */}
        {filteredRfqs.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white px-6 py-14 text-center dark:border-[#1E293B] dark:bg-[#111827]">
            <p className="text-[14.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              No RFQs found
            </p>
            <p className="mt-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
              {initialRfqs.length === 0
                ? "Buyer RFQs will appear here as soon as a buyer submits one."
                : "Try adjusting your search query or status/category filters."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0] overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:divide-[#1E293B] dark:border-[#1E293B] dark:bg-[#111827]">
            {filteredRfqs.map((rfq) => {
              const categoryName =
                CATEGORY_MAP.get(rfq.categoryId as CategoryId)?.name ??
                rfq.categoryId;
              const badgeClass =
                STATUS_BADGE_MAP[rfq.status] ?? STATUS_BADGE_MAP.OPEN;
              const isExpanded = Boolean(expandedIds[rfq.id]);

              return (
                <article key={rfq.id} className="transition-colors">
                  {/* Compact Summary Row (Requirement Name + Company Name) */}
                  <button
                    type="button"
                    onClick={() => toggleExpand(rfq.id)}
                    aria-expanded={isExpanded}
                    className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1D4ED8] dark:hover:bg-[#1E293B]/40 ${
                      isExpanded ? "bg-[#F8FAFC]/80 dark:bg-[#0F172A]/60" : ""
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`inline-flex shrink-0 items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                        >
                          {rfq.status}
                        </span>
                        <h3 className="truncate font-display text-[15.5px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                          {rfq.title}
                        </h3>
                      </div>

                      <p className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-[#475569] dark:text-[#94A3B8]">
                        <Building2
                          className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {rfq.buyer.companyName || "Company not set"}
                        </span>
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden text-[12px] tabular-nums text-[#64748B] sm:inline dark:text-[#94A3B8]">
                        {formatDate(rfq.createdAt)}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#64748B] transition-transform duration-200 ${
                          isExpanded ? "rotate-180 text-[#1D4ED8] dark:text-[#60A5FA]" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>

                  {/* Expanded Full RFQ Details */}
                  {isExpanded && (
                    <div className="border-t border-[#E2E8F0] bg-white animate-[gb-slide-up_180ms_ease-out] motion-reduce:animate-none dark:border-[#1E293B] dark:bg-[#111827]">
                      <div className="flex flex-col justify-between gap-3 border-b border-[#F1F5F9] bg-[#F8FAFC]/60 px-5 py-3 sm:flex-row sm:items-center dark:border-[#1E293B] dark:bg-[#0F172A]/40">
                        <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#475569] dark:text-[#CBD5E1]">
                          <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                            {categoryName}
                            {rfq.subcategory ? ` · ${rfq.subcategory}` : ""}
                          </span>
                          <span className="text-[#94A3B8]">·</span>
                          <span>Submitted {formatDate(rfq.createdAt)}</span>
                        </div>

                        <AdminRfqStatusForm
                          rfqId={rfq.id}
                          currentStatus={rfq.status}
                        />
                      </div>

                      <div className="grid grid-cols-1 divide-y divide-[#F1F5F9] lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-[#1E293B]">
                        {/* Left: 4-Cell Spec Grid + Specifications */}
                        <div className="p-5 lg:col-span-8">
                          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/60 px-3 py-2.5 dark:border-[#1E293B] dark:bg-[#0F172A]/60">
                              <dt className="text-[11px] font-medium uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
                                Quantity
                              </dt>
                              <dd className="mt-1 text-[13.5px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                {rfq.quantity} {rfq.unit}
                              </dd>
                            </div>

                            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/60 px-3 py-2.5 dark:border-[#1E293B] dark:bg-[#0F172A]/60">
                              <dt className="text-[11px] font-medium uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
                                Target Price
                              </dt>
                              <dd className="mt-1 text-[13.5px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                {rfq.targetUnitPrice
                                  ? `${rfq.currency} ${rfq.targetUnitPrice}`
                                  : "Open"}
                              </dd>
                            </div>

                            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/60 px-3 py-2.5 dark:border-[#1E293B] dark:bg-[#0F172A]/60">
                              <dt className="text-[11px] font-medium uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
                                Delivery City
                              </dt>
                              <dd className="mt-1 truncate text-[13px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                {rfq.deliveryLocation || "Not specified"}
                              </dd>
                            </div>

                            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/60 px-3 py-2.5 dark:border-[#1E293B] dark:bg-[#0F172A]/60">
                              <dt className="text-[11px] font-medium uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
                                Needed By
                              </dt>
                              <dd className="mt-1 text-[13px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                {rfq.expiresAt
                                  ? formatDate(rfq.expiresAt)
                                  : "Flexible"}
                              </dd>
                            </div>
                          </dl>

                          {rfq.specifications && (
                            <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/50 px-3.5 py-2.5 dark:border-[#1E293B] dark:bg-[#0F172A]/40">
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
                                Technical Specifications
                              </p>
                              <p className="mt-1 text-[13px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                                {rfq.specifications}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Right: Structured Buyer Contact Card */}
                        <div className="bg-[#F8FAFC]/40 p-5 lg:col-span-4 dark:bg-[#0F172A]/30">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] dark:text-[#94A3B8]">
                            Buyer &amp; Company
                          </p>

                          <dl className="mt-3 space-y-2.5 text-[13px]">
                            <div className="flex items-start gap-2.5">
                              <Building2
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                                aria-hidden="true"
                              />
                              <div className="min-w-0">
                                <dt className="sr-only">Company</dt>
                                <dd className="truncate font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                  {rfq.buyer.companyName || "Company not set"}
                                </dd>
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <User
                                className="h-4 w-4 shrink-0 text-[#64748B]"
                                aria-hidden="true"
                              />
                              <dt className="sr-only">Contact Name</dt>
                              <dd className="truncate text-[#334155] dark:text-[#CBD5E1]">
                                {rfq.buyer.fullName || "Name not set"}
                              </dd>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <Mail
                                className="h-4 w-4 shrink-0 text-[#64748B]"
                                aria-hidden="true"
                              />
                              <dt className="sr-only">Email</dt>
                              <dd className="min-w-0 truncate">
                                <a
                                  href={`mailto:${rfq.buyer.email}`}
                                  className="font-medium text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
                                >
                                  {rfq.buyer.email}
                                </a>
                              </dd>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <Phone
                                className="h-4 w-4 shrink-0 text-[#64748B]"
                                aria-hidden="true"
                              />
                              <dt className="sr-only">Phone</dt>
                              <dd className="tabular-nums">
                                {rfq.buyer.phone ? (
                                  <a
                                    href={`tel:${rfq.buyer.phone}`}
                                    className="font-semibold text-[#047857] hover:underline dark:text-emerald-400"
                                  >
                                    {rfq.buyer.phone}
                                  </a>
                                ) : (
                                  <span className="text-[#94A3B8]">
                                    Phone not provided
                                  </span>
                                )}
                              </dd>
                            </div>

                            {rfq.buyer.gstNumber && (
                              <div className="border-t border-[#E2E8F0] pt-2 dark:border-[#1E293B]">
                                <dt className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                                  GSTIN
                                </dt>
                                <dd className="font-mono text-[12.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                  {rfq.buyer.gstNumber}
                                </dd>
                              </div>
                            )}
                          </dl>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
