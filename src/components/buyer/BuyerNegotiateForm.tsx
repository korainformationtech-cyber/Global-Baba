"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  RotateCcw,
  Send,
} from "lucide-react";
import {
  createNegotiationRevisionRfqAction,
  type BuyerRfqActionState,
} from "@/app/actions/buyer-rfqs";
import { CURRENCY_OPTIONS } from "@/data/shell-data";
import { formatCurrencyAmount } from "@/lib/format";
import type { BuyerRfqQuoteRecord, BuyerRfqRecord } from "@/lib/buyer-rfqs";

const INITIAL_STATE: BuyerRfqActionState = { status: "idle" };

interface BuyerNegotiateFormProps {
  rfq: BuyerRfqRecord;
  targetQuote: BuyerRfqQuoteRecord | null;
}

export function BuyerNegotiateForm({
  rfq,
  targetQuote,
}: BuyerNegotiateFormProps) {
  const [state, formAction, isPending] = useActionState(
    createNegotiationRevisionRfqAction,
    INITIAL_STATE,
  );

  const [title, setTitle] = useState(rfq.title);
  const [quantity, setQuantity] = useState(String(rfq.quantity));
  const [currency, setCurrency] = useState(rfq.currency || "INR");
  const [targetUnitPrice, setTargetUnitPrice] = useState(
    rfq.targetUnitPrice ?? "",
  );
  const [deliveryLocation, setDeliveryLocation] = useState(
    rfq.deliveryLocation ?? "",
  );
  const [expiresAt, setExpiresAt] = useState(
    rfq.expiresAt ? rfq.expiresAt.slice(0, 10) : "",
  );
  const [specifications, setSpecifications] = useState(
    rfq.specifications ?? "",
  );
  const [reason, setReason] = useState("");

  const nextRev = rfq.revisionNumber + 1;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="border-b border-black/[0.07] pb-4 dark:border-white/[0.08]">
        <Link
          href="/buyer/rfqs"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#475569] transition-colors hover:text-[#B91C1C] dark:text-[#94A3B8] dark:hover:text-[#F87171]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to My RFQs</span>
        </Link>

        <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-[22px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC]">
            Request Revised Quote (Rev {nextRev})
          </h1>
          <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
            #{rfq.rfqRef}
          </span>
        </div>
        <p className="mt-1 text-[13px] text-[#475569] dark:text-[#94A3B8]">
          Update your target price, quantity, or terms below. Your original RFQ remains active until its validity date passes.
        </p>
      </div>

      {/* Compact Reference Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.07] bg-white/80 px-4 py-3 text-[12.5px] shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-white/[0.08] dark:bg-[#0B1120]">
        <div>
          <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {rfq.title}
          </span>
          <span className="ml-2 text-[#64748B] dark:text-[#94A3B8]">
            · {rfq.quantity} {rfq.unit}
          </span>
        </div>

        {targetQuote && (
          <div className="tabular-nums text-[#475569] dark:text-[#CBD5E1]">
            Current Quote:{" "}
            <strong className="text-[#B91C1C] dark:text-[#F87171]">
              {formatCurrencyAmount(
                targetQuote.unitPrice,
                targetQuote.currency,
              )}{" "}
              / unit
            </strong>{" "}
            <span className="text-[#64748B]">
              (MOQ {targetQuote.moq} · {targetQuote.leadTimeDays}d)
            </span>
          </div>
        )}
      </div>

      {/* Clean Counter-Offer Form */}
      <form
        action={formAction}
        className="space-y-4 rounded-2xl border border-black/[0.07] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)] sm:p-6 dark:border-white/[0.08] dark:bg-[#0F172A]"
      >
        <input type="hidden" name="rfqId" value={rfq.id} />
        {targetQuote && (
          <input type="hidden" name="quoteId" value={targetQuote.id} />
        )}

        {state.status === "error" && state.message && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#DC2626] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{state.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="neg-title"
              className="mb-1 block text-[12px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
            >
              Requirement Title
            </label>
            <input
              id="neg-title"
              name="title"
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-[13.5px] text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            />
          </div>

          <div>
            <label
              htmlFor="neg-price"
              className="mb-1 block text-[12px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
            >
              Your Counter-Offer Price (per unit)
            </label>
            <div className="flex h-10 overflow-hidden rounded-lg border border-[#E2E8F0] bg-white focus-within:border-[#B91C1C] dark:border-[#334155] dark:bg-[#0B1120]">
              <select
                aria-label="Currency"
                name="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="border-r border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-[12.5px] font-semibold text-[#0F172A] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
              <input
                id="neg-price"
                name="targetUnitPrice"
                type="number"
                min="0.01"
                step="0.01"
                value={targetUnitPrice}
                onChange={(e) => setTargetUnitPrice(e.target.value)}
                placeholder="Enter target price"
                className="min-w-0 flex-1 bg-transparent px-3 text-[13.5px] tabular-nums text-[#0F172A] focus:outline-none dark:text-[#F8FAFC]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="neg-qty"
              className="mb-1 block text-[12px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
            >
              Quantity ({rfq.unit}) <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="neg-qty"
              name="quantity"
              type="number"
              required
              min={1}
              max={1000000}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-[13.5px] tabular-nums text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            />
          </div>

          <div>
            <label
              htmlFor="neg-location"
              className="mb-1 block text-[12px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
            >
              Delivery Location
            </label>
            <input
              id="neg-location"
              name="deliveryLocation"
              type="text"
              maxLength={200}
              value={deliveryLocation}
              onChange={(e) => setDeliveryLocation(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-[13.5px] text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            />
          </div>

          <div>
            <label
              htmlFor="neg-expires"
              className="mb-1 block text-[12px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
            >
              Needed By
            </label>
            <input
              id="neg-expires"
              name="expiresAt"
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-[13.5px] tabular-nums text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="neg-reason"
              className="mb-1 block text-[12px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
            >
              What would you like changed?{" "}
              <span className="text-[#B91C1C]">*</span>
            </label>
            <textarea
              id="neg-reason"
              name="reason"
              rows={2}
              required
              maxLength={1000}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Looking for INR 14,800/unit with 18% GST invoice included, or lower MOQ to 10 units."
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="neg-specs"
              className="mb-1 block text-[12px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
            >
              Technical Specifications
            </label>
            <textarea
              id="neg-specs"
              name="specifications"
              rows={3}
              maxLength={3500}
              value={specifications}
              onChange={(e) => setSpecifications(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4 dark:border-[#1E293B]">
          <Link
            href="/buyer/rfqs"
            className="inline-flex h-10 items-center rounded-lg border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#475569] transition-colors hover:text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending || !reason.trim()}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#B91C1C] px-5 text-[13px] font-semibold text-white transition-all duration-200 hover:bg-[#991B1B] active:scale-[0.98] disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>
              {isPending
                ? "Submitting..."
                : `Submit Revision (Rev ${nextRev})`}
            </span>
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
