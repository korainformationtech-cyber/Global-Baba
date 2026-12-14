"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Plus,
  X,
} from "lucide-react";
import {
  createBuyerRfqAction,
  type BuyerRfqActionState,
} from "@/app/actions/buyer-rfqs";
import { CategoryIcon } from "@/components/icons/CategoryIcon";
import { RfqDeadlineCalendar } from "@/components/buyer/RfqDeadlineCalendar";
import {
  CATEGORIES,
  CURRENCY_OPTIONS,
  getAllCategorySubcategories,
} from "@/data/shell-data";
import type { BuyerRfqRecord } from "@/lib/buyer-rfqs";
import type { BuyerSession } from "@/types/auth";
import type { CategoryId } from "@/types/shell";

interface BuyerRfqsPanelProps {
  buyer: BuyerSession;
  initialRfqs: BuyerRfqRecord[];
}

const INITIAL_ACTION_STATE: BuyerRfqActionState = {
  status: "idle",
};

const UNIT_OPTIONS = [
  "Pieces",
  "Units",
  "Sets",
  "Bays",
  "Sq.m",
  "Tons",
  "Boxes",
] as const;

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

/**
 * Clean enterprise Request for Quotation (RFQ) sheet and buyer tracking view for /buyer/rfqs.
 */
export function BuyerRfqsPanel({ buyer, initialRfqs }: BuyerRfqsPanelProps) {
  const [state, formAction, isPending] = useActionState(
    createBuyerRfqAction,
    INITIAL_ACTION_STATE,
  );
  const [isCreating, setIsCreating] = useState(initialRfqs.length === 0);
  const [dismissedSubmissionAt, setDismissedSubmissionAt] = useState<
    number | undefined
  >(undefined);
  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryId>(
    (buyer.buyerProfile?.interestedCategories[0] as CategoryId | undefined) ??
      CATEGORIES[0].id,
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  // Controlled preview state for live RFQ sheet summary
  const [draftTitle, setDraftTitle] = useState("");
  const [draftQuantity, setDraftQuantity] = useState("");
  const [draftUnit, setDraftUnit] = useState("Pieces");
  const [draftPrice, setDraftPrice] = useState("");
  const [draftCurrency, setDraftCurrency] = useState(
    buyer.preferredCurrency || "INR",
  );
  const [draftLocation, setDraftLocation] = useState("");
  const [draftExpiresAt, setDraftExpiresAt] = useState("");

  const hasNewSuccess =
    state.status === "success" &&
    state.submittedAt !== undefined &&
    state.submittedAt !== dismissedSubmissionAt;

  const showCreateForm = isCreating && !hasNewSuccess;

  const activeCategoryObj =
    CATEGORY_MAP.get(selectedCategoryId) ?? CATEGORIES[0];
  const subcategoryOptions = getAllCategorySubcategories(activeCategoryObj);

  const filteredRfqs = initialRfqs.filter((rfq) => {
    if (categoryFilter !== "ALL" && rfq.categoryId !== categoryFilter) {
      return false;
    }
    return true;
  });

  function handleOpenCreate() {
    setDraftTitle("");
    setDraftQuantity("");
    setDraftPrice("");
    setDraftLocation("");
    setDraftExpiresAt("");
    setDismissedSubmissionAt(state.submittedAt);
    setIsCreating(true);
  }

  function handleCancelCreate() {
    setDismissedSubmissionAt(state.submittedAt);
    setIsCreating(false);
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end dark:border-[#1E293B]">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#64748B] dark:text-[#94A3B8]">
            Buyer Workspace · RFQs
          </p>
          <h1 className="mt-1 font-display text-[22px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC] sm:text-[26px]">
            Requests for Quotation
          </h1>
          <p className="mt-1 text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">
            Submit equipment specifications once and track status updates from our Sourcing Desk.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {!showCreateForm ? (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex h-9.5 items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 text-[13px] font-semibold text-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition-colors hover:bg-[#1E40AF]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New RFQ</span>
            </button>
          ) : (
            initialRfqs.length > 0 && (
              <button
                type="button"
                onClick={handleCancelCreate}
                disabled={isPending}
                className="inline-flex h-9.5 items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#334155] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:bg-[#F8FAFC] disabled:opacity-60 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </button>
            )
          )}
        </div>
      </div>

      {hasNewSuccess && state.message && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-5 py-3.5 text-[13.5px] font-medium text-[#065F46] animate-[gb-slide-up_200ms_ease-out] motion-reduce:animate-none dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-[#047857] dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>{state.message}</span>
          </div>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="text-[13px] font-semibold text-[#047857] underline underline-offset-2 hover:no-underline dark:text-emerald-300"
          >
            + Submit another RFQ
          </button>
        </div>
      )}

      {/* Unified Procurement Specification Sheet + Live Summary */}
      {showCreateForm && (
        <div className="grid grid-cols-1 gap-6 animate-[gb-slide-up_220ms_ease-out] motion-reduce:animate-none lg:grid-cols-12">
          <form
            action={formAction}
            className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-[#1E293B] dark:bg-[#111827] lg:col-span-8"
          >
            <input type="hidden" name="categoryId" value={selectedCategoryId} />

            {state.status === "error" && state.message && (
              <div
                role="alert"
                className="border-b border-[#FECACA] bg-[#FEF2F2] px-6 py-3.5 text-[13.5px] font-medium text-[#991B1B] dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
              >
                {state.message}
              </div>
            )}

            <div className="divide-y divide-[#F1F5F9] dark:divide-[#1E293B]">
              {/* Section 1: Equipment & Category */}
              <div className="p-6">
                <div className="mb-4">
                  <h2 className="font-display text-[15px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Equipment &amp; Category
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                    Name your requirement and choose the matching equipment category.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="rfq-title"
                      className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                    >
                      Equipment / Requirement Title{" "}
                      <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="rfq-title"
                      name="title"
                      type="text"
                      required
                      maxLength={200}
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder="e.g. 2.5 Ton Hydraulic Hand Pallet Jacks (Polyurethane Wheels)"
                      className="h-10.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-[14px] text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                    />
                  </div>

                  <div>
                    <span className="mb-2 block text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1]">
                      Category <span className="text-[#DC2626]">*</span>
                    </span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {CATEGORIES.map((category) => {
                        const isSelected = selectedCategoryId === category.id;
                        return (
                          <button
                            key={category.id}
                            type="button"
                            onClick={() => setSelectedCategoryId(category.id)}
                            aria-pressed={isSelected}
                            className={`flex items-center justify-between gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-all ${
                              isSelected
                                ? "border-[#1D4ED8] bg-[#EFF6FF]/65 text-[#0F172A] ring-2 ring-[#1D4ED8]/15 dark:border-[#60A5FA] dark:bg-blue-500/10 dark:text-[#F8FAFC]"
                                : "border-[#E2E8F0] bg-[#F8FAFC]/60 text-[#334155] hover:border-[#CBD5E1] hover:bg-white dark:border-[#1E293B] dark:bg-[#0F172A]/60 dark:text-[#CBD5E1]"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${category.accentClass}`}
                              >
                                <CategoryIcon
                                  name={category.icon}
                                  className="h-3.5 w-3.5"
                                />
                              </span>
                              <span className="truncate text-[13px] font-semibold">
                                {category.shortLabel}
                              </span>
                            </span>
                            {isSelected && (
                              <Check
                                className="h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="rfq-subcategory"
                      className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                    >
                      Subcategory{" "}
                      <span className="font-normal text-[#94A3B8]">
                        (Optional)
                      </span>
                    </label>
                    <select
                      id="rfq-subcategory"
                      name="subcategory"
                      defaultValue=""
                      key={selectedCategoryId}
                      className="h-10.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-[14px] text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                    >
                      <option value="">General / All in {activeCategoryObj.name}</option>
                      {subcategoryOptions.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Commercial Terms (Merged Input Groups) */}
              <div className="p-6">
                <div className="mb-4">
                  <h2 className="font-display text-[15px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Quantity &amp; Target Budget
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                    Enter your required volume and optional target price per unit.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="rfq-quantity"
                      className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                    >
                      Quantity <span className="text-[#DC2626]">*</span>
                    </label>
                    <div className="flex h-10.5 overflow-hidden rounded-lg border border-[#CBD5E1] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all focus-within:border-[#1D4ED8] focus-within:ring-3 focus-within:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:focus-within:border-[#60A5FA]">
                      <input
                        id="rfq-quantity"
                        name="quantity"
                        type="number"
                        required
                        min={1}
                        max={1000000}
                        step={1}
                        value={draftQuantity}
                        onChange={(e) => setDraftQuantity(e.target.value)}
                        placeholder="20"
                        className="min-w-0 flex-1 bg-transparent px-3.5 text-[14px] tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none dark:text-[#F8FAFC]"
                      />
                      <select
                        aria-label="Unit of measure"
                        name="unit"
                        value={draftUnit}
                        onChange={(e) => setDraftUnit(e.target.value)}
                        className="border-l border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[13px] font-semibold text-[#334155] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
                      >
                        {UNIT_OPTIONS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="rfq-target-price"
                      className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                    >
                      Target Unit Price{" "}
                      <span className="font-normal text-[#94A3B8]">
                        (Optional)
                      </span>
                    </label>
                    <div className="flex h-10.5 overflow-hidden rounded-lg border border-[#CBD5E1] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all focus-within:border-[#1D4ED8] focus-within:ring-3 focus-within:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:focus-within:border-[#60A5FA]">
                      <select
                        aria-label="Currency"
                        name="currency"
                        value={draftCurrency}
                        onChange={(e) => setDraftCurrency(e.target.value)}
                        className="border-r border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[13px] font-semibold text-[#334155] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
                      >
                        {CURRENCY_OPTIONS.map((curr) => (
                          <option key={curr.code} value={curr.code}>
                            {curr.code}
                          </option>
                        ))}
                      </select>
                      <input
                        id="rfq-target-price"
                        name="targetUnitPrice"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={draftPrice}
                        onChange={(e) => setDraftPrice(e.target.value)}
                        placeholder="16500"
                        className="min-w-0 flex-1 bg-transparent px-3.5 text-[14px] tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none dark:text-[#F8FAFC]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Delivery & Technical Specifications */}
              <div className="p-6">
                <div className="mb-4">
                  <h2 className="font-display text-[15px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Delivery &amp; Technical Specifications
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                    Add your delivery city, quote deadline, and technical details.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="rfq-location"
                      className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                    >
                      Delivery Location{" "}
                      <span className="font-normal text-[#94A3B8]">
                        (Optional)
                      </span>
                    </label>
                    <input
                      id="rfq-location"
                      name="deliveryLocation"
                      type="text"
                      maxLength={200}
                      value={draftLocation}
                      onChange={(e) => setDraftLocation(e.target.value)}
                      placeholder="Bhiwandi, Maharashtra 421302"
                      className="h-10.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-[14px] text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rfq-expires"
                      className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                    >
                      Quote Needed By{" "}
                      <span className="font-normal text-[#94A3B8]">
                        (Optional)
                      </span>
                    </label>
                    <RfqDeadlineCalendar
                      id="rfq-expires"
                      name="expiresAt"
                      value={draftExpiresAt}
                      onChange={setDraftExpiresAt}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="rfq-specs"
                      className="mb-1.5 block text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                    >
                      Technical Specifications &amp; Remarks{" "}
                      <span className="font-normal text-[#94A3B8]">
                        (Optional)
                      </span>
                    </label>
                    <textarea
                      id="rfq-specs"
                      name="specifications"
                      rows={4}
                      maxLength={4000}
                      placeholder="Include load capacity, dimensions, power/voltage, material grade, or custom packaging requirements..."
                      className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Action Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4 dark:border-[#1E293B] dark:bg-[#0F172A]/80">
              <span className="text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                Sent directly to Globalbaba Sourcing Desk
              </span>
              <div className="flex items-center gap-2.5">
                {initialRfqs.length > 0 && (
                  <button
                    type="button"
                    onClick={handleCancelCreate}
                    disabled={isPending}
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 text-[13.5px] font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] disabled:opacity-60 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-5 text-[13.5px] font-semibold text-white shadow-[0_1px_2px_rgba(15,23,42,0.1)] transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
                >
                  <span>{isPending ? "Submitting..." : "Submit RFQ"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </form>

          {/* Right Rail: Live RFQ Summary Preview */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="sticky top-24 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-[#1E293B] dark:bg-[#111827]">
              <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3.5 dark:border-[#1E293B]">
                <h3 className="font-display text-[14.5px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  RFQ Summary
                </h3>
                <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8] dark:bg-blue-500/15 dark:text-[#60A5FA]">
                  Live Preview
                </span>
              </div>

              <dl className="mt-4 space-y-3 text-[13px]">
                <div>
                  <dt className="text-[11.5px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                    Requirement
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {draftTitle.trim() || "Enter equipment title..."}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3 dark:border-[#1E293B]">
                  <dt className="text-[#64748B] dark:text-[#94A3B8]">
                    Category
                  </dt>
                  <dd className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {activeCategoryObj.shortLabel}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3 dark:border-[#1E293B]">
                  <dt className="text-[#64748B] dark:text-[#94A3B8]">
                    Volume
                  </dt>
                  <dd className="font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                    {draftQuantity ? `${draftQuantity} ${draftUnit}` : `— ${draftUnit}`}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3 dark:border-[#1E293B]">
                  <dt className="text-[#64748B] dark:text-[#94A3B8]">
                    Target Price
                  </dt>
                  <dd className="font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                    {draftPrice ? `${draftCurrency} ${draftPrice} / unit` : "Open to quotes"}
                  </dd>
                </div>

                {draftLocation.trim() && (
                  <div className="flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3 dark:border-[#1E293B]">
                    <dt className="text-[#64748B] dark:text-[#94A3B8]">
                      Delivery
                    </dt>
                    <dd className="max-w-[180px] truncate font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {draftLocation}
                    </dd>
                  </div>
                )}

                {draftExpiresAt && (
                  <div className="flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3 dark:border-[#1E293B]">
                    <dt className="text-[#64748B] dark:text-[#94A3B8]">
                      Needed By
                    </dt>
                    <dd className="font-medium tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                      {formatDate(draftExpiresAt)}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-[#1E293B] dark:bg-[#0F172A]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B] dark:text-[#94A3B8]">
                  Buyer Account
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  <Building2
                    className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]"
                    aria-hidden="true"
                  />
                  <span>
                    {buyer.buyerProfile?.companyName || "Company not set"}
                  </span>
                </p>
                <p className="mt-0.5 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                  {buyer.fullName || buyer.email}
                  {buyer.phone ? ` · ${buyer.phone}` : ""}
                </p>
                <Link
                  href="/buyer/profile"
                  className="mt-2 inline-block text-[12px] font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
                >
                  Edit company details →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Submitted RFQs List */}
      <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)] dark:border-[#1E293B] dark:bg-[#111827]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] px-6 py-4 sm:flex-row sm:items-center dark:border-[#1E293B]">
          <div>
            <h2 className="font-display text-[16px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Submitted RFQs ({filteredRfqs.length})
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
              View your submitted requests and current quotation status.
            </p>
          </div>

          {initialRfqs.length > 0 && (
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-[12.5px] font-medium text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
            >
              <option value="ALL">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {filteredRfqs.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-[14px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {initialRfqs.length === 0
                ? "You have not submitted any RFQs yet."
                : "No RFQs match the selected category."}
            </p>
            <p className="mt-1 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
              {initialRfqs.length === 0
                ? "Use the RFQ form above to submit your first equipment requirement."
                : "Select All Categories to view all submitted RFQs."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9] dark:divide-[#1E293B]">
            {filteredRfqs.map((rfq) => {
              const category = CATEGORY_MAP.get(rfq.categoryId as CategoryId);
              const categoryName = category?.name ?? rfq.categoryId;
              const badgeClass =
                STATUS_BADGE_MAP[rfq.status] ?? STATUS_BADGE_MAP.OPEN;

              return (
                <article
                  key={rfq.id}
                  className="px-6 py-5 transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/35"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                        >
                          {rfq.status}
                        </span>
                        <span className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                          {categoryName}
                          {rfq.subcategory ? ` · ${rfq.subcategory}` : ""}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-[16px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {rfq.title}
                      </h3>
                    </div>

                    <div className="shrink-0 text-left sm:text-right">
                      <p className="inline-flex items-center gap-1 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{formatDate(rfq.createdAt)}</span>
                      </p>
                      {rfq.targetUnitPrice && (
                        <p className="mt-1 text-[13.5px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                          Target: {rfq.currency} {rfq.targetUnitPrice} / unit
                        </p>
                      )}
                    </div>
                  </div>

                  {rfq.specifications && (
                    <p className="mt-2.5 text-[13px] leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                      {rfq.specifications}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
                      <Package
                        className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]"
                        aria-hidden="true"
                      />
                      <span>
                        {rfq.quantity} {rfq.unit}
                      </span>
                    </span>

                    {rfq.deliveryLocation && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{rfq.deliveryLocation}</span>
                      </span>
                    )}

                    {rfq.expiresAt && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Needed by {formatDate(rfq.expiresAt)}</span>
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
