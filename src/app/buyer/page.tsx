import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  ArrowRight,
  Building2,
  ClipboardList,
  Plus,
  UserCog,
} from "lucide-react";
import type { Metadata } from "next";
import { BuyerWorkspaceShell } from "@/components/buyer/BuyerWorkspaceShell";
import { CategoryIcon } from "@/components/icons/CategoryIcon";
import { CATEGORIES } from "@/data/shell-data";
import { requireBuyer } from "@/lib/auth";
import { listBuyerRfqs } from "@/lib/buyer-rfqs";
import type { CategoryId } from "@/types/shell";

export const metadata: Metadata = {
  title: "Buyer Workspace | Globalbaba",
  description:
    "Manage your RFQs, Globalbaba Quote Options, and company procurement profile.",
};

const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));

const STATUS_BADGE_MAP: Record<string, string> = {
  OPEN: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
  QUOTED:
    "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/60",
  AWARDED:
    "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/60",
  CLOSED:
    "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:border-[#334155]",
  EXPIRED:
    "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] dark:bg-[#1E293B] dark:text-[#94A3B8] dark:border-[#334155]",
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

async function BuyerDashboardContent() {
  await connection();
  const buyer = await requireBuyer("/buyer");
  const rfqs = await listBuyerRfqs(buyer.id);

  const displayName =
    buyer.fullName?.trim() || buyer.email.split("@")[0] || "Buyer";
  const companyName =
    buyer.buyerProfile?.companyName?.trim() || "Company not set";
  const gstNumber = buyer.buyerProfile?.gstNumber?.trim() || null;
  const taxId = buyer.buyerProfile?.taxId?.trim() || null;
  const recentRfqs = rfqs.slice(0, 5);

  return (
    <BuyerWorkspaceShell activeSection="overview">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end dark:border-[#1E293B]">
          <div className="min-w-0">
            <h1 className="font-display text-[24px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC] sm:text-[26px]">
              Welcome back, {displayName}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#475569] dark:text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                <Building2
                  className="h-3.5 w-3.5 text-[#475569] dark:text-[#94A3B8]"
                  aria-hidden="true"
                />
                <span>{companyName}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{buyer.email}</span>
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link
              href="/buyer/rfqs"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#B91C1C] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#991B1B]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New RFQ</span>
            </Link>
            <Link
              href="/buyer/profile"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
            >
              <UserCog className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
              <span>Company Profile</span>
            </Link>
          </div>
        </div>

        {/* Live Workspace Metrics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href="/buyer/rfqs"
            className="group rounded-lg border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#B91C1C]/45 dark:border-[#1E293B] dark:bg-[#0F172A]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8]">
                Submitted RFQs
              </span>
              <ClipboardList
                className="h-4 w-4 text-[#94A3B8] transition-colors group-hover:text-[#B91C1C]"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-display text-[24px] font-bold tabular-nums tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              {rfqs.length}
            </p>
            <p className="mt-1 text-[12px] font-semibold text-[#B91C1C] dark:text-[#F87171]">
              View or submit requests →
            </p>
          </Link>

          <Link
            href="/buyer/profile"
            className="group rounded-lg border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#B91C1C]/45 dark:border-[#1E293B] dark:bg-[#0F172A]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8]">
                Tax &amp; GST Registration
              </span>
              <Building2
                className="h-4 w-4 text-[#94A3B8] transition-colors group-hover:text-[#B91C1C]"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-display text-[18px] font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              {gstNumber || taxId ? (
                <span className="text-[#047857] dark:text-emerald-400">
                  Configured
                </span>
              ) : (
                <span className="text-[#475569] dark:text-[#94A3B8]">
                  Not added yet
                </span>
              )}
            </p>
            <p className="tabular-nums mt-1.5 text-[12px] font-medium text-[#475569] group-hover:text-[#B91C1C] dark:text-[#94A3B8]">
              {gstNumber ? `GSTIN: ${gstNumber}` : taxId ? `Tax ID: ${taxId}` : "Add GSTIN or Tax ID →"}
            </p>
          </Link>

          <Link
            href="/buyer/profile"
            className="group rounded-lg border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#B91C1C]/45 dark:border-[#1E293B] dark:bg-[#0F172A]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8]">
                Sourcing Categories
              </span>
              <ArrowRight
                className="h-4 w-4 text-[#94A3B8] transition-colors group-hover:text-[#B91C1C]"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-display text-[24px] font-bold tabular-nums tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              {buyer.buyerProfile?.interestedCategories.length ?? 0}{" "}
              <span className="text-[14px] font-medium text-[#475569]">
                / {CATEGORIES.length}
              </span>
            </p>
            <p className="mt-1 text-[12px] font-medium text-[#475569] group-hover:text-[#B91C1C] dark:text-[#94A3B8]">
              Manage procurement focus →
            </p>
          </Link>
        </section>

        {/* Recent RFQs Table */}
        <section className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#0F172A]">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4 dark:border-[#1E293B]">
            <div>
              <h2 className="font-display text-[16px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Recent RFQs
              </h2>
              <p className="mt-0.5 text-[12px] text-[#475569] dark:text-[#94A3B8]">
                Your latest equipment requests submitted to Globalbaba Sourcing Desk.
              </p>
            </div>
            <Link
              href="/buyer/rfqs"
              className="tabular-nums text-[12.5px] font-semibold text-[#B91C1C] hover:underline dark:text-[#F87171]"
            >
              View all ({rfqs.length})
            </Link>
          </div>

          {recentRfqs.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-[14px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                No RFQs submitted yet
              </p>
              <p className="mt-1 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                Submit your first equipment request to receive curated bulk quotes.
              </p>
              <Link
                href="/buyer/rfqs"
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-md bg-[#B91C1C] px-4 text-[13px] font-semibold text-white hover:bg-[#991B1B]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Submit First RFQ</span>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-semibold text-[#475569] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#94A3B8]">
                  <tr>
                    <th className="px-5 py-3">Request</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Quantity</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Quotations</th>
                    <th className="px-5 py-3 text-right">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                  {recentRfqs.map((rfq) => {
                    const catName =
                      CATEGORY_MAP.get(rfq.categoryId as CategoryId)?.shortLabel ??
                      rfq.categoryId;
                    const badgeClass =
                      STATUS_BADGE_MAP[rfq.status] ?? STATUS_BADGE_MAP.OPEN;

                    return (
                      <tr
                        key={rfq.id}
                        className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/35"
                      >
                        <td className="px-5 py-3.5 text-[14px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          <Link
                            href="/buyer/rfqs"
                            className="hover:text-[#B91C1C] dark:hover:text-[#F87171]"
                          >
                            {rfq.title}
                          </Link>
                        </td>
                        <td className="px-4 py-3.5 text-[#475569] dark:text-[#CBD5E1]">
                          {catName}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums font-medium text-[#0F172A] dark:text-[#E2E8F0]">
                          {rfq.quantity} {rfq.unit}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                          >
                            {rfq.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          {rfq.quoteCount > 0 ? (
                            <Link
                              href="/buyer/rfqs"
                              className="inline-flex items-center gap-1 font-semibold text-[#047857] hover:underline dark:text-emerald-400"
                            >
                              <span>
                                View {rfq.quoteCount}{" "}
                                {rfq.quoteCount === 1 ? "Quote" : "Quotes"}
                              </span>
                              <span aria-hidden="true">→</span>
                            </Link>
                          ) : (
                            <span className="text-[#94A3B8]">Awaiting quote</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right tabular-nums text-[#475569] dark:text-[#94A3B8]">
                          {formatDate(rfq.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Quick-Jump Categories */}
        <section className="rounded-lg border border-[#E2E8F0] bg-white p-5 dark:border-[#1E293B] dark:bg-[#0F172A]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-[16px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Browse Equipment Categories
            </h2>
            <Link
              href="/"
              className="text-[12.5px] font-semibold text-[#B91C1C] hover:underline dark:text-[#F87171]"
            >
              Marketplace →
            </Link>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {CATEGORIES.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.id}`}
                className="group flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 transition-colors hover:border-[#B91C1C]/45 hover:bg-white dark:border-[#1E293B] dark:bg-[#0B1120]"
              >
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1]">
                  <CategoryIcon name={category.icon} className="h-3.5 w-3.5" />
                </span>
                <span className="truncate text-[13px] font-semibold text-[#0F172A] group-hover:text-[#B91C1C] dark:text-[#F8FAFC] dark:group-hover:text-[#F87171]">
                  {category.shortLabel}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </BuyerWorkspaceShell>
  );
}

function BuyerDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 dark:bg-[#0B1120]" aria-busy="true">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-16 animate-pulse rounded-xl bg-white dark:bg-[#111827]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-28 animate-pulse rounded-xl bg-white dark:bg-[#111827]" />
          <div className="h-28 animate-pulse rounded-xl bg-white dark:bg-[#111827]" />
          <div className="h-28 animate-pulse rounded-xl bg-white dark:bg-[#111827]" />
        </div>
        <div className="h-56 animate-pulse rounded-xl bg-white dark:bg-[#111827]" />
      </div>
    </div>
  );
}

export default function BuyerDashboardPage() {
  return (
    <Suspense fallback={<BuyerDashboardSkeleton />}>
      <BuyerDashboardContent />
    </Suspense>
  );
}
