"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Copy,
  FileText,
  Info,
  Lock,
  Mail,
  Pencil,
  Phone,
  User,
  X,
} from "lucide-react";
import {
  updateBuyerProfileAction,
  type BuyerProfileActionState,
} from "@/app/actions/buyer-profile";
import { CategoryIcon } from "@/components/icons/CategoryIcon";
import { CATEGORIES } from "@/data/shell-data";
import { BUSINESS_TYPE_OPTIONS, type BuyerSession } from "@/types/auth";
import type { CategoryItem } from "@/types/shell";

interface BuyerProfilePanelProps {
  buyer: BuyerSession;
}

const INITIAL_ACTION_STATE: BuyerProfileActionState = {
  status: "idle",
};

const BUSINESS_TYPE_LABEL_MAP = new Map<string, string>(
  BUSINESS_TYPE_OPTIONS.map((option) => [option.value, option.label]),
);

const CATEGORY_MAP = new Map<string, CategoryItem>(
  CATEGORIES.map((category) => [category.id, category]),
);

function CopyInlineButton({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable; ignore silently.
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      title={copied ? "Copied" : `Copy ${label}`}
      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#E5E7EB] bg-white text-[#64748B] transition-colors hover:border-[#CBD5E1] hover:text-[#111827] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
    >
      {copied ? (
        <Check className="h-3 w-3 text-[#047857]" aria-hidden="true" />
      ) : (
        <Copy className="h-3 w-3" aria-hidden="true" />
      )}
    </button>
  );
}

/**
 * Professional B2B Company & Buyer Profile view and edit panel for /buyer/profile.
 */
export function BuyerProfilePanel({ buyer }: BuyerProfilePanelProps) {
  const [state, formAction, isPending] = useActionState(
    updateBuyerProfileAction,
    INITIAL_ACTION_STATE,
  );
  const [isEditing, setIsEditing] = useState(false);
  const [dismissedSubmissionAt, setDismissedSubmissionAt] = useState<
    number | undefined
  >(undefined);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => [
    ...(buyer.buyerProfile?.interestedCategories ?? []),
  ]);

  const hasNewSuccess =
    state.status === "success" &&
    state.submittedAt !== undefined &&
    state.submittedAt !== dismissedSubmissionAt;

  const showEditForm = isEditing && !hasNewSuccess;

  const businessType = buyer.buyerProfile?.businessType ?? "INDIVIDUAL";
  const businessTypeLabel =
    BUSINESS_TYPE_LABEL_MAP.get(businessType) ?? businessType;
  const interestedCategories = buyer.buyerProfile?.interestedCategories ?? [];
  const companyName = buyer.buyerProfile?.companyName?.trim() || null;
  const contactName = buyer.fullName?.trim() || null;
  const gstNumber = buyer.buyerProfile?.gstNumber?.trim() || null;
  const taxId = buyer.buyerProfile?.taxId?.trim() || null;
  const phone = buyer.phone?.trim() || null;

  function handleStartEdit() {
    setSelectedCategories([...interestedCategories]);
    setDismissedSubmissionAt(state.submittedAt);
    setIsEditing(true);
  }

  function handleCancelEdit() {
    setDismissedSubmissionAt(state.submittedAt);
    setIsEditing(false);
  }

  function toggleCategory(categoryId: string) {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId],
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end dark:border-[#1E293B]">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#64748B] dark:text-[#94A3B8]">
            Buyer Workspace · Company Profile
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-[22px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC] sm:text-[26px]">
              {companyName || "Company Profile"}
            </h1>
            <span className="inline-flex items-center rounded border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-[11.5px] font-semibold text-[#475569] shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
              {businessTypeLabel}
            </span>
          </div>
          <p className="mt-1 text-[13.5px] text-[#64748B] dark:text-[#94A3B8]">
            Manage your registered company details, GST / Tax ID, contact information, and sourcing categories.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {!showEditForm ? (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex h-9.5 items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 text-[13px] font-semibold text-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={isPending}
              className="inline-flex h-9.5 items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#334155] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:bg-[#F8FAFC] disabled:opacity-60 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          )}
        </div>
      </div>

      {hasNewSuccess && state.message && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-[13px] font-medium text-[#065F46] animate-[gb-slide-up_200ms_ease-out] motion-reduce:animate-none dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#047857] dark:text-emerald-400" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      {/* Main 12-Column Enterprise Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {showEditForm ? (
            <form action={formAction} className="space-y-5 animate-[gb-slide-up_200ms_ease-out] motion-reduce:animate-none">
              {state.status === "error" && state.message && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#991B1B] dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                >
                  {state.message}
                </div>
              )}

              {/* Edit Section 1: Company & Tax Registration */}
              <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-[#1F2937] dark:bg-[#111827]">
                <div className="border-b border-[#E5E7EB] pb-3.5 dark:border-[#1F2937]">
                  <h2 className="font-display text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                    Company &amp; Tax Information
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                    Legal organization details and tax numbers used on supplier quotes and invoices.
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="profile-company"
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#374151] dark:text-[#CBD5E1]"
                    >
                      Company Name <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="profile-company"
                      name="companyName"
                      type="text"
                      required
                      maxLength={160}
                      defaultValue={buyer.buyerProfile?.companyName ?? ""}
                      placeholder="Apex Industrial Logistics Pvt Ltd"
                      className="h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-business-type"
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#374151] dark:text-[#CBD5E1]"
                    >
                      Business Type
                    </label>
                    <select
                      id="profile-business-type"
                      name="businessType"
                      defaultValue={businessType}
                      className="h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                    >
                      {BUSINESS_TYPE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-gst"
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#374151] dark:text-[#CBD5E1]"
                    >
                      GST Number{" "}
                      <span className="font-normal text-[#64748B]">(Optional)</span>
                    </label>
                    <input
                      id="profile-gst"
                      name="gstNumber"
                      type="text"
                      maxLength={32}
                      defaultValue={buyer.buyerProfile?.gstNumber ?? ""}
                      placeholder="27AABCA1234D1Z5"
                      className="h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-[13.5px] uppercase text-[#111827] transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                    />
                    <p className="mt-1 text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                      Indian GSTIN for B2B GST invoicing.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-tax-id"
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#374151] dark:text-[#CBD5E1]"
                    >
                      Tax ID{" "}
                      <span className="font-normal text-[#64748B]">(Optional)</span>
                    </label>
                    <input
                      id="profile-tax-id"
                      name="taxId"
                      type="text"
                      maxLength={32}
                      defaultValue={buyer.buyerProfile?.taxId ?? ""}
                      placeholder="AABCA1234D"
                      className="h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-[13.5px] uppercase text-[#111827] transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                    />
                    <p className="mt-1 text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                      PAN or international corporate tax ID.
                    </p>
                  </div>
                </div>
              </section>

              {/* Edit Section 2: Primary Contact Information */}
              <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-[#1F2937] dark:bg-[#111827]">
                <div className="border-b border-[#E5E7EB] pb-3.5 dark:border-[#1F2937]">
                  <h2 className="font-display text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                    Primary Contact Details
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                    Buyer representative contacted by the Globalbaba Sourcing Desk.
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="profile-fullname"
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#374151] dark:text-[#CBD5E1]"
                    >
                      Contact Name <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="profile-fullname"
                      name="fullName"
                      type="text"
                      required
                      maxLength={120}
                      defaultValue={buyer.fullName ?? ""}
                      placeholder="Aarav Mehta"
                      className="h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-phone"
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#374151] dark:text-[#CBD5E1]"
                    >
                      Phone Number
                    </label>
                    <input
                      id="profile-phone"
                      name="phone"
                      type="tel"
                      maxLength={32}
                      defaultValue={buyer.phone ?? ""}
                      placeholder="+91 98765 43210"
                      className="h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-[13.5px] text-[#111827] transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="profile-email"
                      className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-semibold text-[#374151] dark:text-[#CBD5E1]"
                    >
                      <span>Work Email</span>
                      <Lock className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      value={buyer.email}
                      readOnly
                      disabled
                      className="h-10 w-full cursor-not-allowed rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 text-[13.5px] text-[#6B7280] dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#94A3B8]"
                    />
                    <p className="mt-1 text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                      Account login email cannot be modified from profile settings.
                    </p>
                  </div>
                </div>
              </section>

              {/* Edit Section 3: Interested Categories */}
              <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-[#1F2937] dark:bg-[#111827]">
                <div className="border-b border-[#E5E7EB] pb-3.5 dark:border-[#1F2937]">
                  <h2 className="font-display text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                    Interested Categories
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8]">
                    Select the equipment categories your business procures.
                  </p>
                </div>

                <fieldset className="mt-4">
                  <legend className="sr-only">Interested Categories</legend>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {CATEGORIES.map((category) => {
                      const isChecked = selectedCategories.includes(category.id);
                      return (
                        <label
                          key={category.id}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-3 transition-colors ${
                            isChecked
                              ? "border-[#1D4ED8] bg-[#EFF6FF] dark:border-[#60A5FA] dark:bg-blue-500/10"
                              : "border-[#E5E7EB] bg-white hover:border-[#CBD5E1] hover:bg-[#F9FAFB] dark:border-[#1F2937] dark:bg-[#0F172A] dark:hover:border-[#334155]"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <input
                              type="checkbox"
                              name="interestedCategories"
                              value={category.id}
                              checked={isChecked}
                              onChange={() => toggleCategory(category.id)}
                              className="h-4 w-4 rounded border-[#CBD5E1] text-[#1D4ED8] focus:ring-[#1D4ED8]"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
                                {category.name}
                              </p>
                              <p className="truncate text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                                {category.b2bLabel}
                              </p>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              </section>

              {/* Form Footer Bar */}
              <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-[#E5E7EB] bg-white px-6 py-4 dark:border-[#1F2937] dark:bg-[#111827]">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={isPending}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-[#D1D5DB] bg-white px-4 text-[13px] font-semibold text-[#374151] transition-colors hover:bg-[#F9FAFB] disabled:opacity-60 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-[#1D4ED8] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
                >
                  {isPending ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* View Section 1: Company & Tax Information */}
              <section className="rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-[#1F2937] dark:bg-[#111827]">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4 dark:border-[#1F2937]">
                  <div>
                    <h2 className="font-display text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                      Company &amp; Tax Information
                    </h2>
                    <p className="mt-0.5 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                      Registered business identity and tax identifiers for B2B transactions.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="text-[12.5px] font-semibold text-[#1D4ED8] transition-colors hover:text-[#1E40AF] hover:underline dark:text-[#60A5FA]"
                  >
                    Edit
                  </button>
                </div>

                <dl className="grid grid-cols-1 divide-y divide-[#F1F5F9] sm:grid-cols-2 sm:divide-y-0 dark:divide-[#1F2937]">
                  <div className="border-[#F1F5F9] px-6 py-4 sm:border-b sm:border-r dark:border-[#1F2937]">
                    <dt className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                      Company Name
                    </dt>
                    <dd className="mt-1 text-[14px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
                      {companyName || (
                        <span className="font-normal text-[#94A3B8]">Not set</span>
                      )}
                    </dd>
                  </div>

                  <div className="border-[#F1F5F9] px-6 py-4 sm:border-b dark:border-[#1F2937]">
                    <dt className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                      Business Type
                    </dt>
                    <dd className="mt-1 flex flex-wrap items-center gap-2 text-[14px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
                      <span>{businessTypeLabel}</span>
                      <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[11px] font-semibold text-[#475569] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
                        {businessType}
                      </span>
                    </dd>
                  </div>

                  <div className="border-[#F1F5F9] px-6 py-4 sm:border-r dark:border-[#1F2937]">
                    <dt className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                      GST Number
                    </dt>
                    <dd className="mt-1 flex items-center gap-2">
                      {gstNumber ? (
                        <>
                          <span className="text-[14px] font-semibold tracking-wide text-[#111827] dark:text-[#F8FAFC]">
                            {gstNumber}
                          </span>
                          <CopyInlineButton value={gstNumber} label="GST Number" />
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStartEdit}
                          className="text-[13px] font-medium text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
                        >
                          + Add GST Number
                        </button>
                      )}
                    </dd>
                  </div>

                  <div className="px-6 py-4">
                    <dt className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                      Tax ID
                    </dt>
                    <dd className="mt-1 flex items-center gap-2">
                      {taxId ? (
                        <>
                          <span className="text-[14px] font-semibold tracking-wide text-[#111827] dark:text-[#F8FAFC]">
                            {taxId}
                          </span>
                          <CopyInlineButton value={taxId} label="Tax ID" />
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStartEdit}
                          className="text-[13px] font-medium text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
                        >
                          + Add Tax ID
                        </button>
                      )}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* View Section 2: Primary Contact Details */}
              <section className="rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-[#1F2937] dark:bg-[#111827]">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4 dark:border-[#1F2937]">
                  <div>
                    <h2 className="font-display text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                      Primary Contact Details
                    </h2>
                    <p className="mt-0.5 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                      Point of contact for quotation follow-ups and delivery coordination.
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 divide-y divide-[#F1F5F9] sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-[#1F2937]">
                  <div className="px-6 py-4">
                    <dt className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                      <User className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Contact Name</span>
                    </dt>
                    <dd className="mt-1.5 text-[14px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
                      {contactName || (
                        <span className="font-normal text-[#94A3B8]">Not set</span>
                      )}
                    </dd>
                  </div>

                  <div className="px-6 py-4">
                    <dt className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Work Email</span>
                    </dt>
                    <dd className="mt-1.5 flex items-center gap-2 text-[14px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
                      <span className="truncate">{buyer.email}</span>
                      <CopyInlineButton value={buyer.email} label="Work Email" />
                    </dd>
                  </div>

                  <div className="px-6 py-4">
                    <dt className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Phone</span>
                    </dt>
                    <dd className="mt-1.5 flex items-center gap-2 text-[14px] font-semibold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
                      {phone ? (
                        <>
                          <span>{phone}</span>
                          <CopyInlineButton value={phone} label="Phone" />
                        </>
                      ) : (
                        <span className="font-normal text-[#94A3B8]">Not added</span>
                      )}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* View Section 3: Interested Categories */}
              <section className="rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-[#1F2937] dark:bg-[#111827]">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4 dark:border-[#1F2937]">
                  <div>
                    <h2 className="font-display text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                      Interested Categories
                    </h2>
                    <p className="mt-0.5 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                      Product lines your procurement team sources on Globalbaba.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="text-[12.5px] font-semibold text-[#1D4ED8] transition-colors hover:text-[#1E40AF] hover:underline dark:text-[#60A5FA]"
                  >
                    Manage
                  </button>
                </div>

                <div className="p-6">
                  {interestedCategories.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {interestedCategories.map((slug) => {
                        const category = CATEGORY_MAP.get(slug);
                        if (!category) {
                          return (
                            <span
                              key={slug}
                              className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-[13px] font-semibold text-[#374151] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
                            >
                              {slug}
                            </span>
                          );
                        }
                        return (
                          <Link
                            key={slug}
                            href={`/categories/${category.id}`}
                            className="group flex items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]/70 px-3.5 py-3 transition-colors hover:border-[#1D4ED8]/45 hover:bg-[#EFF6FF]/40 dark:border-[#1F2937] dark:bg-[#0F172A]/70 dark:hover:border-[#60A5FA]/45"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${category.accentClass}`}
                              >
                                <CategoryIcon
                                  name={category.icon}
                                  className="h-4 w-4"
                                />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-[13.5px] font-semibold text-[#111827] group-hover:text-[#1D4ED8] dark:text-[#F8FAFC] dark:group-hover:text-[#60A5FA]">
                                  {category.name}
                                </p>
                                <p className="truncate text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                                  {category.b2bLabel}
                                </p>
                              </div>
                            </div>
                            <ArrowRight
                              className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1D4ED8] dark:group-hover:text-[#60A5FA]"
                              aria-hidden="true"
                            />
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-dashed border-[#D1D5DB] bg-[#F9FAFB] p-4 sm:flex-row sm:items-center dark:border-[#334155] dark:bg-[#0F172A]/60">
                      <p className="text-[13px] text-[#475569] dark:text-[#94A3B8]">
                        No categories selected yet. Choose categories to customize your sourcing preferences.
                      </p>
                      <button
                        type="button"
                        onClick={handleStartEdit}
                        className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-[12.5px] font-semibold text-[#111827] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      >
                        Select Categories
                      </button>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Right Sidebar: B2B Account Summary & Quick Navigation */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-[#1F2937] dark:bg-[#111827]">
            <h2 className="font-display text-[14.5px] font-bold text-[#111827] dark:text-[#F8FAFC]">
              Account Summary
            </h2>

            <dl className="mt-4 space-y-3 border-y border-[#F1F5F9] py-3.5 text-[13px] dark:border-[#1F2937]">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#64748B] dark:text-[#94A3B8]">Account Role</dt>
                <dd className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                  B2B Buyer
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#64748B] dark:text-[#94A3B8]">GST Number</dt>
                <dd className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                  {gstNumber ? (
                    <span className="text-[#047857] dark:text-emerald-400">
                      Provided
                    </span>
                  ) : (
                    <span className="text-[#64748B] dark:text-[#94A3B8]">
                      Not added
                    </span>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#64748B] dark:text-[#94A3B8]">Tax ID</dt>
                <dd className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                  {taxId ? (
                    <span className="text-[#047857] dark:text-emerald-400">
                      Provided
                    </span>
                  ) : (
                    <span className="text-[#64748B] dark:text-[#94A3B8]">
                      Not added
                    </span>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#64748B] dark:text-[#94A3B8]">
                  Categories Selected
                </dt>
                <dd className="font-semibold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
                  {interestedCategories.length} / {CATEGORIES.length}
                </dd>
              </div>
            </dl>

            <div className="mt-4 space-y-2">
              <Link
                href="/buyer/rfqs"
                className="flex h-9 w-full items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 text-[13px] font-semibold text-[#111827] transition-colors hover:border-[#1D4ED8]/45 hover:bg-[#EFF6FF]/40 hover:text-[#1D4ED8] dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:text-[#60A5FA]"
              >
                <span className="inline-flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  <span>My RFQs &amp; Quotes</span>
                </span>
                <ChevronRight className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
              </Link>

              <Link
                href="/"
                className="flex h-9 w-full items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 text-[13px] font-semibold text-[#111827] transition-colors hover:border-[#1D4ED8]/45 hover:bg-[#EFF6FF]/40 hover:text-[#1D4ED8] dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:text-[#60A5FA]"
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  <span>Browse Marketplace</span>
                </span>
                <ChevronRight className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-[#1F2937] dark:bg-[#111827]">
            <div className="flex items-start gap-2.5">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-[13.5px] font-bold text-[#111827] dark:text-[#F8FAFC]">
                  B2B Tax &amp; Quotation Note
                </h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                  Adding your GST Number or Tax ID ensures accurate GST-compliant commercial invoices and faster quotation processing from our Sourcing Desk.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
