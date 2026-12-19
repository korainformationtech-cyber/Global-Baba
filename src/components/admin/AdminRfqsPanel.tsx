"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileText,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import {
  adminSignOutAction,
  replyAdminSourcingThreadAction,
  saveAdminRfqQuoteAction,
  updateAdminRfqStatusAction,
  type AdminActionState,
} from "@/app/actions/admin";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CATEGORIES, CURRENCY_OPTIONS } from "@/data/shell-data";
import { formatCurrencyAmount } from "@/lib/format";
import type {
  AdminRfqQuoteRecord,
  AdminRfqRecord,
  AdminRfqRoundRecord,
} from "@/lib/admin-rfqs";
import type { CategoryId } from "@/types/shell";

interface AdminRfqsPanelProps {
  adminEmail: string;
  initialRfqs: AdminRfqRecord[];
}

const INITIAL_STATUS_STATE: AdminActionState = { status: "idle" };

const STATUS_BADGE_MAP: Record<string, string> = {
  OPEN: "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300",
  QUOTED:
    "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-emerald-700/60 dark:bg-emerald-950/60 dark:text-emerald-300",
  AWARDED:
    "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-emerald-700/60 dark:bg-emerald-950/60 dark:text-emerald-300",
  CLOSED:
    "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]",
  EXPIRED:
    "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#94A3B8]",
};

const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getAdminRoundDiffNotes(
  prevRound: AdminRfqRoundRecord,
  currentRound: AdminRfqRoundRecord,
): { label: string; detail: string }[] {
  const diffs: { label: string; detail: string }[] = [];

  if (prevRound.quantity !== currentRound.quantity) {
    diffs.push({
      label: "Quantity",
      detail: `${prevRound.quantity} → ${currentRound.quantity} ${currentRound.unit}`,
    });
  }

  if (prevRound.targetUnitPrice !== currentRound.targetUnitPrice) {
    const prevPrice = prevRound.targetUnitPrice
      ? formatCurrencyAmount(prevRound.targetUnitPrice, prevRound.currency)
      : "Open";
    const nextPrice = currentRound.targetUnitPrice
      ? formatCurrencyAmount(currentRound.targetUnitPrice, currentRound.currency)
      : "Open";
    diffs.push({
      label: "Buyer Target",
      detail: `${prevPrice} → ${nextPrice}`,
    });
  }

  if (
    (prevRound.deliveryLocation ?? "") !==
    (currentRound.deliveryLocation ?? "")
  ) {
    diffs.push({
      label: "Delivery",
      detail: `${prevRound.deliveryLocation || "None"} → ${currentRound.deliveryLocation || "None"}`,
    });
  }

  const prevExp = prevRound.expiresAt ? prevRound.expiresAt.slice(0, 10) : "";
  const nextExp = currentRound.expiresAt
    ? currentRound.expiresAt.slice(0, 10)
    : "";
  if (prevExp !== nextExp) {
    diffs.push({
      label: "Needed By",
      detail: `${prevExp ? formatDate(prevRound.expiresAt!) : "Flexible"} → ${nextExp ? formatDate(currentRound.expiresAt!) : "Flexible"}`,
    });
  }

  if ((prevRound.specifications ?? "") !== (currentRound.specifications ?? "")) {
    const noteMatch = currentRound.specifications?.match(
      /\[Negotiation \/ Counter-Offer Note[^\]]*\]:\s*([\s\S]+)$/i,
    );
    diffs.push({
      label: "Buyer Note",
      detail: noteMatch?.[1]?.trim() || "Specifications updated",
    });
  }

  return diffs;
}

const ADMIN_QUOTE_STATUS_BADGE: Record<string, string> = {
  SUBMITTED:
    "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300",
  SHORTLISTED:
    "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] dark:border-blue-800/60 dark:bg-blue-950/60 dark:text-blue-300",
  ACCEPTED:
    "border-[#047857] bg-[#ECFDF5] text-[#047857] dark:border-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-300",
  REJECTED:
    "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300",
};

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
          className="h-8.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-[12.5px] font-semibold text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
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
          className="inline-flex h-8.5 items-center justify-center rounded-md bg-[#B91C1C] px-3.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#991B1B] disabled:opacity-60"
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

function getDefaultOptionLabel(
  quotesCount: number,
  hasRejected = false,
): string {
  if (quotesCount === 0) {
    return "Globalbaba Official Quotation";
  }
  if (hasRejected) {
    return `Globalbaba Official Quotation (Rev ${quotesCount + 1})`;
  }
  const letter = String.fromCharCode(65 + Math.min(quotesCount, 25));
  return `Globalbaba Quote Option ${letter}`;
}

function AdminRfqChatDrawer({
  rfq,
  onClose,
}: {
  rfq: AdminRfqRecord;
  onClose: () => void;
}) {
  const thread = rfq.sourcingThreads?.[0] ?? null;
  const [replyBody, setReplyBody] = useState("");
  const [replyState, replyAction, isReplying] = useActionState(
    replyAdminSourcingThreadAction,
    INITIAL_STATUS_STATE,
  );

  const isLocked =
    rfq.status === "AWARDED" ||
    rfq.status === "CLOSED" ||
    rfq.status === "EXPIRED";

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-rfq-chat-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/45 backdrop-blur-[2px] animate-[gb-fade-in_200ms_ease-out] motion-reduce:animate-none"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#E2E8F0] bg-gradient-to-b from-[#F1F5F9] via-[#F8FAFC] to-[#E2E8F0]/70 shadow-2xl animate-[gb-drawer-in_260ms_cubic-bezier(0.16,1,0.3,1)] motion-reduce:animate-none dark:border-[#1E293B] dark:from-[#0B1120] dark:via-[#0F172A] dark:to-[#0B1120]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header — Instagram DM Style */}
        <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] bg-white/90 px-4 py-3.5 backdrop-blur-md dark:border-white/[0.07] dark:bg-[#0B1120]/90">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E0F2FE] text-[12px] font-bold text-[#0369A1] dark:bg-[#0C4A6E] dark:text-[#7DD3FC]">
              {(rfq.buyer.fullName || rfq.buyer.companyName || rfq.buyer.email)
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase() ?? "")
                .join("") || "B"}
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0B1120]"
              />
            </div>
            <div className="min-w-0">
              <h2
                id="admin-rfq-chat-title"
                className="truncate text-[14px] font-semibold leading-tight text-[#0F172A] dark:text-[#F8FAFC]"
              >
                {rfq.buyer.fullName || rfq.buyer.email}
                {rfq.buyer.companyName ? ` · ${rfq.buyer.companyName}` : ""}
              </h2>
              <p className="mt-0.5 truncate text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                {rfq.title} · #{rfq.rfqRef}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat drawer"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Subtle Single-Line Info Strip */}
        <div className="border-b border-black/[0.06] bg-[#F8FAFC] px-4 py-2 text-[11.5px] text-[#475569] dark:border-white/[0.07] dark:bg-[#0B1120] dark:text-[#94A3B8]">
          Use this chat for quick clarifications. Price or quantity changes must be submitted via{" "}
          <span className="font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
            Reject / Negotiate
          </span>
          .
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {(!thread || thread.messages.length === 0) && (
            <div className="mx-auto my-6 max-w-xs rounded-2xl border border-dashed border-[#CBD5E1] bg-white/75 p-5 text-center dark:border-[#334155] dark:bg-[#0B1120]/80">
              <p className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                No direct messages yet
              </p>
              <p className="mt-1 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                Start the conversation with {rfq.buyer.fullName || "the buyer"} about {rfq.title}.
              </p>
            </div>
          )}

          {thread?.messages.map((msg) => {
            const isBuyer = msg.senderType === "BUYER";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isBuyer ? "items-start" : "items-end"}`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs ${
                    isBuyer
                      ? "rounded-2xl rounded-bl-sm border border-[#E2E8F0]/80 bg-white text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      : "rounded-2xl rounded-br-sm bg-[#1CA4D8] text-white"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.body}</p>
                </div>
                <span className="mt-1 px-1 text-[10.5px] tabular-nums text-[#94A3B8] dark:text-[#64748B]">
                  {formatDateTime(msg.createdAt)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Footer / Frosted Glass Composer */}
        <div className="p-4 pt-2">
          {replyState.status === "error" && replyState.message && (
            <p className="mb-2 text-[12px] font-medium text-[#DC2626] dark:text-red-400">
              {replyState.message}
            </p>
          )}
          {!isLocked ? (
            <form
              action={replyAction}
              onSubmit={() => {
                setTimeout(() => setReplyBody(""), 50);
              }}
              className="rounded-3xl border border-white/90 bg-white/75 p-3.5 shadow-[0_10px_30px_rgba(15,23,42,0.08)] backdrop-blur-md transition-shadow focus-within:shadow-[0_12px_34px_rgba(15,23,42,0.12)] dark:border-[#334155]/80 dark:bg-[#1E293B]/80"
            >
              <input type="hidden" name="rfqId" value={rfq.id} />
              <textarea
                name="body"
                rows={2}
                required
                maxLength={2000}
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (replyBody.trim() && !isReplying) {
                      e.currentTarget.form?.requestSubmit();
                    }
                  }
                }}
                placeholder="Ask anything or reply to buyer..."
                aria-label="Reply to buyer"
                className="w-full resize-none bg-transparent px-1.5 text-[14px] leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none dark:text-[#F8FAFC] dark:placeholder:text-[#64748B]"
              />
              <div className="mt-2 flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setReplyBody((prev) =>
                      prev
                        ? prev
                        : "Our Sourcing Desk is reviewing your requirements and will share an update shortly.",
                    )
                  }
                  title="Insert quick reply"
                  aria-label="Insert quick reply"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#E2E8F0]/60 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#334155]/60 dark:hover:text-[#F8FAFC]"
                >
                  <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                </button>

                <button
                  type="submit"
                  disabled={isReplying || !replyBody.trim()}
                  aria-label="Send reply"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#7C8696] text-white shadow-xs transition-all hover:bg-[#0F172A] enabled:bg-[#0F172A] disabled:cursor-not-allowed disabled:opacity-55 dark:enabled:bg-[#1CA4D8] dark:hover:bg-[#0284C7]"
                >
                  <ArrowUp className="h-4.5 w-4.5" aria-hidden="true" />
                </button>
              </div>
            </form>
          ) : (
            <div className="rounded-3xl border border-black/[0.07] bg-white/60 p-3.5 opacity-75 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#1E293B]/60">
              <textarea
                rows={2}
                disabled
                value=""
                readOnly
                placeholder="Chat locked — Deal finalized. Start a new RFQ for fresh inquiries."
                aria-label="Chat locked"
                className="w-full cursor-not-allowed resize-none bg-transparent px-1.5 text-[13.5px] leading-relaxed text-[#64748B] placeholder:text-[#64748B] focus:outline-none dark:text-[#94A3B8] dark:placeholder:text-[#94A3B8]"
              />
              <div className="mt-2 flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled
                  aria-label="Insert quick reply disabled"
                  className="inline-flex h-8 w-8 cursor-not-allowed items-center justify-center rounded-full text-[#94A3B8] opacity-50"
                >
                  <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled
                  aria-label="Send reply disabled"
                  className="inline-flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-full bg-[#94A3B8] text-white opacity-50"
                >
                  <ArrowUp className="h-4.5 w-4.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminRfqQuoteSection({ rfq }: { rfq: AdminRfqRecord }) {
  const [state, formAction, isPending] = useActionState(
    saveAdminRfqQuoteAction,
    INITIAL_STATUS_STATE,
  );

  const hasRejectedQuote = rfq.quotes.some((q) => q.status === "REJECTED");
  const editableQuote =
    rfq.quotes.find((q) => q.status !== "REJECTED") ?? null;
  const [editingQuoteId, setEditingQuoteId] = useState<string>(
    editableQuote?.id ?? "",
  );
  const [optionLabel, setOptionLabel] = useState<string>(
    editableQuote?.optionLabel ??
      getDefaultOptionLabel(rfq.quotes.length, hasRejectedQuote),
  );
  const [unitPrice, setUnitPrice] = useState<string>(
    editableQuote?.unitPrice ?? rfq.targetUnitPrice ?? "",
  );
  const [currency, setCurrency] = useState<string>(
    editableQuote?.currency ?? rfq.currency ?? "INR",
  );
  const [moq, setMoq] = useState<string>(
    String(editableQuote?.moq ?? rfq.quantity ?? 1),
  );
  const [leadTimeDays, setLeadTimeDays] = useState<string>(
    String(editableQuote?.leadTimeDays ?? 7),
  );
  const [validUntil, setValidUntil] = useState<string>(
    editableQuote?.validUntil ? editableQuote.validUntil.slice(0, 10) : "",
  );
  const [internalVendorCode, setInternalVendorCode] = useState<string>(
    editableQuote?.internalVendorCode ?? "",
  );
  const [notes, setNotes] = useState<string>(editableQuote?.notes ?? "");

  const isLockedStatus =
    rfq.status === "AWARDED" ||
    rfq.status === "CLOSED" ||
    rfq.status === "EXPIRED";

  function loadQuoteIntoForm(quote: AdminRfqQuoteRecord) {
    if (quote.status === "REJECTED") {
      return;
    }
    setEditingQuoteId(quote.id);
    setOptionLabel(quote.optionLabel);
    setUnitPrice(quote.unitPrice);
    setCurrency(quote.currency);
    setMoq(String(quote.moq));
    setLeadTimeDays(String(quote.leadTimeDays));
    setValidUntil(quote.validUntil ? quote.validUntil.slice(0, 10) : "");
    setInternalVendorCode(quote.internalVendorCode);
    setNotes(quote.notes ?? "");
  }

  function startNewQuoteOption() {
    setEditingQuoteId("");
    setOptionLabel(getDefaultOptionLabel(rfq.quotes.length, hasRejectedQuote));
    setUnitPrice(rfq.targetUnitPrice ?? "");
    setCurrency(rfq.currency || "INR");
    setMoq(String(rfq.quantity || 1));
    setLeadTimeDays("7");
    setValidUntil("");
    setInternalVendorCode("");
    setNotes("");
  }

  const numericPrice = Number(unitPrice);
  const estimatedTotal =
    Number.isFinite(numericPrice) && numericPrice > 0
      ? numericPrice * rfq.quantity
      : null;

  return (
    <div className="space-y-4">
      {/* Existing Quotations List */}
      {rfq.quotes.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              <FileText className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
              <span>Sent Quotations ({rfq.quotes.length})</span>
            </h4>
            {!isLockedStatus && (
              <button
                type="button"
                onClick={startNewQuoteOption}
                className={`inline-flex h-7 items-center gap-1 rounded-md border px-2.5 text-[11.5px] font-semibold transition-colors ${
                  hasRejectedQuote
                    ? "border-[#B91C1C] bg-[#B91C1C] text-white hover:bg-[#991B1B]"
                    : "border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
                }`}
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>
                  {hasRejectedQuote
                    ? `Add Revision Quote (Rev ${rfq.quotes.length + 1})`
                    : "Add Quote Option"}
                </span>
              </button>
            )}
          </div>

          <div className="space-y-2">
            {rfq.quotes.map((quote) => {
              const isSelected = editingQuoteId === quote.id;
              const lineTotal = Number(quote.unitPrice) * rfq.quantity;
              return (
                <div
                  key={quote.id}
                  className={`rounded-md border px-3.5 py-2.5 transition-colors ${
                    isSelected
                      ? "border-[#B91C1C]/60 bg-[#FEF2F2]/40 dark:border-red-800/70 dark:bg-red-950/20"
                      : "border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#1E293B] dark:bg-[#0B1120]"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          {quote.optionLabel}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10.5px] font-semibold ${
                            ADMIN_QUOTE_STATUS_BADGE[quote.status] ??
                            ADMIN_QUOTE_STATUS_BADGE.SUBMITTED
                          }`}
                        >
                          {quote.status}
                        </span>
                        <span className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#475569] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#94A3B8]">
                          Vendor: {quote.internalVendorCode}
                        </span>
                        {quote.buyerNotifiedAt && (
                          <span className="rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#1D4ED8] dark:border-blue-800/60 dark:bg-blue-950/60 dark:text-blue-300">
                            Emailed buyer {formatDate(quote.buyerNotifiedAt)}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 tabular-nums text-[12.5px] text-[#475569] dark:text-[#CBD5E1]">
                        <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                          {formatCurrencyAmount(quote.unitPrice, quote.currency)}
                        </strong>{" "}
                        / unit · Est. Total:{" "}
                        <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                          {formatCurrencyAmount(lineTotal, quote.currency)}
                        </strong>{" "}
                        · MOQ: {quote.moq} {rfq.unit} · Lead: {quote.leadTimeDays} days
                        {quote.validUntil
                          ? ` · Valid until ${formatDate(quote.validUntil)}`
                          : ""}
                      </p>
                      {quote.notes && (
                        <p className="mt-1 text-[12px] text-[#475569] dark:text-[#94A3B8]">
                          {quote.notes}
                        </p>
                      )}
                    </div>

                    {!isLockedStatus && quote.status !== "REJECTED" && (
                      <button
                        type="button"
                        onClick={() => loadQuoteIntoForm(quote)}
                        className="inline-flex h-7.5 items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-[11.5px] font-semibold text-[#0F172A] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#E2E8F0]"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>{isSelected ? "Editing" : "Edit Quote"}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Deal Finalized Card (AWARDED) OR In-App Quotation Form */}
      {rfq.status === "AWARDED" ? (
        (() => {
          const acceptedQuote =
            rfq.quotes.find((q) => q.status === "ACCEPTED") ?? null;
          const contractTotal = acceptedQuote
            ? Number(acceptedQuote.unitPrice) * rfq.quantity
            : 0;
          return (
            <div className="overflow-hidden rounded-xl border border-[#047857]/25 border-t-[3px] border-t-[#047857] bg-white shadow-xs dark:border-emerald-700/40 dark:border-t-emerald-500 dark:bg-[#0F172A]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-gradient-to-r from-[#ECFDF5]/90 via-[#F0FDF4]/60 to-white px-4 py-3 dark:border-white/[0.07] dark:from-emerald-950/45 dark:via-emerald-950/20 dark:to-[#0F172A]">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#047857] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-white dark:bg-emerald-600">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    <span>Deal Finalized</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#047857]/25 bg-white/85 px-2 py-0.5 text-[10.5px] font-semibold text-[#047857] dark:border-emerald-700/50 dark:bg-[#0B1120] dark:text-emerald-300">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    <span>Locked</span>
                  </span>
                </div>
                {acceptedQuote && (
                  <span className="text-[11.5px] tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                    Accepted {formatDate(acceptedQuote.updatedAt)}
                  </span>
                )}
              </div>

              {acceptedQuote ? (
                <div className="grid grid-cols-2 divide-x divide-y divide-black/[0.06] sm:grid-cols-4 sm:divide-y-0 dark:divide-white/[0.07]">
                  <div className="px-4 py-3">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                      Contract Value
                    </p>
                    <p className="mt-1 text-[15px] font-bold tabular-nums text-[#047857] dark:text-emerald-400">
                      {formatCurrencyAmount(contractTotal, acceptedQuote.currency)}
                    </p>
                  </div>
                  <div className="px-4 py-3">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                      Agreed Price
                    </p>
                    <p className="mt-1 text-[13.5px] font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                      {formatCurrencyAmount(
                        acceptedQuote.unitPrice,
                        acceptedQuote.currency,
                      )}{" "}
                      <span className="text-[11px] font-medium text-[#64748B]">
                        / {rfq.unit}
                      </span>
                    </p>
                  </div>
                  <div className="px-4 py-3">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                      Vendor Code
                    </p>
                    <p className="mt-1 font-mono text-[13px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {acceptedQuote.internalVendorCode}
                    </p>
                  </div>
                  <div className="px-4 py-3">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                      Lead Time
                    </p>
                    <p className="mt-1 text-[13.5px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                      {acceptedQuote.leadTimeDays} days
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] bg-[#F8FAFC]/70 px-4 py-2.5 text-[11.5px] text-[#64748B] dark:border-white/[0.07] dark:bg-[#0B1120] dark:text-[#94A3B8]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#047857] dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Awarded by buyer · Quote editing &amp; competing options locked
                  </span>
                </span>
              </div>
            </div>
          );
        })()
      ) : (
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#1E293B] dark:bg-[#0B1120]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-[14px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {editingQuoteId
                  ? "Update Quotation for Buyer RFQ"
                  : "Create Quotation for Buyer RFQ"}
              </h4>
              <p className="mt-0.5 text-[12px] text-[#475569] dark:text-[#94A3B8]">
                Sending this quotation automatically updates the RFQ status to{" "}
                <span className="font-semibold text-[#047857] dark:text-emerald-400">
                  QUOTED
                </span>{" "}
                and makes the PDF available to the buyer.
              </p>
            </div>
            {editingQuoteId && !isLockedStatus && (
              <button
                type="button"
                onClick={startNewQuoteOption}
                className="text-[12px] font-semibold text-[#B91C1C] hover:underline dark:text-[#F87171]"
              >
                + Create new option instead
              </button>
            )}
          </div>

          {isLockedStatus ? (
            <p className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[12.5px] text-[#475569] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#94A3B8]">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#047857]" aria-hidden="true" />
              <span>
                {`This RFQ is currently ${rfq.status}. Re-open the status above if you need to send a new or updated quotation.`}
              </span>
            </p>
          ) : (
            <form action={formAction} className="space-y-3">
              <input type="hidden" name="rfqId" value={rfq.id} />
              <input type="hidden" name="quoteId" value={editingQuoteId} />

            {state.status === "success" && state.message && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-[12.5px] font-semibold text-[#047857] dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{state.message}</span>
              </div>
            )}
            {state.status === "error" && state.message && (
              <div
                role="alert"
                className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12.5px] font-medium text-[#DC2626] dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
              >
                {state.message}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`quote-label-${rfq.id}`}
                  className="mb-1 block text-[11.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
                >
                  Buyer-Facing Quote Label <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id={`quote-label-${rfq.id}`}
                  name="optionLabel"
                  type="text"
                  required
                  maxLength={120}
                  value={optionLabel}
                  onChange={(e) => setOptionLabel(e.target.value)}
                  placeholder="Globalbaba Official Quotation"
                  className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                />
              </div>

              <div>
                <label
                  htmlFor={`quote-price-${rfq.id}`}
                  className="mb-1 block text-[11.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
                >
                  Quoted Unit Price <span className="text-[#B91C1C]">*</span>
                </label>
                <div className="flex h-9 overflow-hidden rounded-md border border-[#E2E8F0] bg-white focus-within:border-[#B91C1C] dark:border-[#334155] dark:bg-[#0F172A]">
                  <select
                    aria-label="Quote currency"
                    name="currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="border-r border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-[12.5px] font-semibold text-[#0F172A] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
                  >
                    {CURRENCY_OPTIONS.map((curr) => (
                      <option key={curr.code} value={curr.code}>
                        {curr.code}
                      </option>
                    ))}
                  </select>
                  <input
                    id={`quote-price-${rfq.id}`}
                    name="unitPrice"
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    placeholder="15950"
                    className="min-w-0 flex-1 bg-transparent px-3 text-[13px] tabular-nums text-[#0F172A] focus:outline-none dark:text-[#F8FAFC]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`quote-moq-${rfq.id}`}
                  className="mb-1 block text-[11.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
                >
                  MOQ ({rfq.unit}) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id={`quote-moq-${rfq.id}`}
                  name="moq"
                  type="number"
                  required
                  min={1}
                  max={1000000}
                  step={1}
                  value={moq}
                  onChange={(e) => setMoq(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-[13px] tabular-nums text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                />
              </div>

              <div>
                <label
                  htmlFor={`quote-lead-${rfq.id}`}
                  className="mb-1 block text-[11.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
                >
                  Lead Time (Days) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id={`quote-lead-${rfq.id}`}
                  name="leadTimeDays"
                  type="number"
                  required
                  min={1}
                  max={3650}
                  step={1}
                  value={leadTimeDays}
                  onChange={(e) => setLeadTimeDays(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-[13px] tabular-nums text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                />
              </div>

              <div>
                <label
                  htmlFor={`quote-valid-${rfq.id}`}
                  className="mb-1 block text-[11.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
                >
                  Valid Until{" "}
                  <span className="font-normal text-[#94A3B8]">(Optional)</span>
                </label>
                <input
                  id={`quote-valid-${rfq.id}`}
                  name="validUntil"
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-[13px] tabular-nums text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                />
              </div>

              <div>
                <label
                  htmlFor={`quote-vendor-${rfq.id}`}
                  className="mb-1 block text-[11.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
                >
                  Internal Vendor Code{" "}
                  <span className="font-normal text-[#94A3B8]">
                    (Admin only — hidden from buyer)
                  </span>
                </label>
                <input
                  id={`quote-vendor-${rfq.id}`}
                  name="internalVendorCode"
                  type="text"
                  maxLength={80}
                  value={internalVendorCode}
                  onChange={(e) => setInternalVendorCode(e.target.value)}
                  placeholder="GB-DESK-INTERNAL"
                  className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 font-mono text-[12.5px] text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor={`quote-notes-${rfq.id}`}
                  className="mb-1 block text-[11.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
                >
                  Commercial Terms, Warranty &amp; Quotation Notes
                </label>
                <textarea
                  id={`quote-notes-${rfq.id}`}
                  name="notes"
                  rows={3}
                  maxLength={4000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Include GST/tax breakdown, freight terms, Managed QC inspection, warranty, and payment milestones..."
                  className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-[13px] leading-relaxed text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                {estimatedTotal !== null ? (
                  <span className="tabular-nums">
                    Estimated Order Total ({rfq.quantity} {rfq.unit}):{" "}
                    <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                      {formatCurrencyAmount(estimatedTotal, currency)}
                    </strong>
                  </span>
                ) : (
                  <span>Enter unit price to preview total quotation value.</span>
                )}
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#B91C1C] px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#991B1B] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isPending
                    ? "Sending Quote..."
                    : editingQuoteId
                      ? "Send Updated Quote"
                      : "Send Quote & Mark QUOTED"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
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
  const [statusFilter, setStatusFilter] = useState<string>(() =>
    initialRfqs.some((r) => r.status === "OPEN" || r.status === "QUOTED")
      ? "ACTIVE"
      : "ALL",
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [selectedRoundByRfq, setSelectedRoundByRfq] = useState<
    Record<string, string>
  >({});
  const [activeChatRfqId, setActiveChatRfqId] = useState<string | null>(null);
  const activeChatRfq = activeChatRfqId
    ? (initialRfqs.find((r) => r.id === activeChatRfqId) ?? null)
    : null;

  function toggleExpand(rfqId: string) {
    setExpandedIds((prev) => ({
      ...prev,
      [rfqId]: !prev[rfqId],
    }));
  }

  const normalizedQuery = searchQuery
    .trim()
    .toLowerCase()
    .replace(/^(?:rfq\s*ref\s*:\s*|rfq[-\s]+)/i, "")
    .trim();

  const filteredRfqs = initialRfqs.filter((rfq) => {
    if (
      statusFilter === "ACTIVE" &&
      rfq.status !== "OPEN" &&
      rfq.status !== "QUOTED"
    ) {
      return false;
    }
    if (statusFilter === "AWARDED" && rfq.status !== "AWARDED") {
      return false;
    }
    if (
      statusFilter === "CLOSED" &&
      rfq.status !== "CLOSED" &&
      rfq.status !== "EXPIRED"
    ) {
      return false;
    }
    if (categoryFilter !== "ALL" && rfq.categoryId !== categoryFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      (rfq.rfqRef?.toLowerCase().includes(normalizedQuery) ?? false) ||
      rfq.id.toLowerCase().includes(normalizedQuery) ||
      rfq.title.toLowerCase().includes(normalizedQuery) ||
      (rfq.buyer.companyName?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (rfq.buyer.fullName?.toLowerCase().includes(normalizedQuery) ?? false) ||
      rfq.buyer.email.toLowerCase().includes(normalizedQuery)
    );
  });

  const openCount = initialRfqs.filter((r) => r.status === "OPEN").length;
  const quotedCount = initialRfqs.filter((r) => r.status === "QUOTED").length;
  const activeCount = openCount + quotedCount;
  const awardedCount = initialRfqs.filter((r) => r.status === "AWARDED").length;
  const closedCount = initialRfqs.filter(
    (r) => r.status === "CLOSED" || r.status === "EXPIRED",
  ).length;

  const STATUS_TABS = [
    { key: "ACTIVE", label: "Active (OPEN / QUOTED)", count: activeCount },
    { key: "AWARDED", label: "Awarded", count: awardedCount },
    { key: "CLOSED", label: "Closed / Expired", count: closedCount },
    { key: "ALL", label: "All", count: initialRfqs.length },
  ] as const;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/85 backdrop-blur-md dark:border-white/[0.07] dark:bg-[#0F172A]/85">
        <div className="mx-auto flex min-h-[64px] max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <BrandLogo size="compact" />
            <span className="hidden items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11.5px] font-semibold text-[#0F172A] sm:inline-flex dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />
              <span>Admin Sourcing Desk</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-[12.5px] font-medium text-[#475569] md:inline dark:text-[#94A3B8]">
              {adminEmail}
            </span>
            <Link
              href="/"
              className="inline-flex h-8.5 items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-3 text-[12.5px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
            >
              <span>Marketplace</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
            </Link>
            <ThemeToggle />
            <form action={adminSignOutAction}>
              <button
                type="submit"
                className="inline-flex h-8.5 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-[12.5px] font-semibold text-[#475569] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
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
        <div className="flex flex-col justify-between gap-4 border-b border-black/[0.07] pb-5 lg:flex-row lg:items-end dark:border-white/[0.08]">
          <div>
            <h1 className="font-display text-[24px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC] sm:text-[26px]">
              Buyer RFQs &amp; Status Management
            </h1>
            <p className="mt-1 text-[13px] text-[#475569] dark:text-[#94A3B8]">
              Review buyer specifications, reach out using the buyer contact card, and update status once quoted.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
            <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-center dark:border-[#1E293B] dark:bg-[#0F172A]">
              <p className="text-[11px] font-medium text-[#475569] dark:text-[#94A3B8]">
                Total
              </p>
              <p className="font-display text-[18px] font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                {initialRfqs.length}
              </p>
            </div>
            <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-center dark:border-amber-800/40 dark:bg-amber-950/30">
              <p className="text-[11px] font-medium text-[#B45309] dark:text-amber-300">
                Open
              </p>
              <p className="font-display text-[18px] font-bold tabular-nums text-[#B45309] dark:text-amber-300">
                {openCount}
              </p>
            </div>
            <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-center dark:border-emerald-700/40 dark:bg-emerald-950/30">
              <p className="text-[11px] font-medium text-[#047857] dark:text-emerald-400">
                Quoted
              </p>
              <p className="font-display text-[18px] font-bold tabular-nums text-[#047857] dark:text-emerald-400">
                {quotedCount}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-center dark:border-[#1E293B] dark:bg-[#0F172A]">
              <p className="text-[11px] font-medium text-[#475569] dark:text-[#94A3B8]">
                Awarded
              </p>
              <p className="font-display text-[18px] font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                {awardedCount}
              </p>
            </div>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-black/[0.07] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] lg:flex-row lg:items-center dark:border-white/[0.08] dark:bg-[#0F172A]">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`inline-flex h-8.5 items-center gap-1.5 rounded-md px-3 text-[12.5px] font-semibold transition-colors ${
                    isActive
                      ? "bg-[#0F172A] text-white dark:bg-[#B91C1C]"
                      : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.2 text-[11px] tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#F8FAFC] text-[#475569] dark:bg-[#1E293B] dark:text-[#94A3B8]"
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
                className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white pl-8.5 pr-3 text-[13px] text-[#0F172A] focus:border-[#B91C1C] focus:outline-none sm:w-64 dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-[13px] font-medium text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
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
          <div className="rounded-lg border border-[#E2E8F0] bg-white px-6 py-14 text-center dark:border-[#1E293B] dark:bg-[#0F172A]">
            <p className="text-[14.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              No RFQs found
            </p>
            <p className="mt-1 text-[13px] text-[#475569] dark:text-[#94A3B8]">
              {initialRfqs.length === 0
                ? "Buyer RFQs will appear here as soon as a buyer submits one."
                : "Try adjusting your search query or status/category filters."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRfqs.map((rfq) => {
              const categoryName =
                CATEGORY_MAP.get(rfq.categoryId as CategoryId)?.name ??
                rfq.categoryId;
              const badgeClass =
                STATUS_BADGE_MAP[rfq.status] ?? STATUS_BADGE_MAP.OPEN;
              const isExpanded = Boolean(expandedIds[rfq.id]);

              return (
                <article
                  key={rfq.id}
                  id={`admin-rfq-${rfq.id}`}
                  className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_6px_20px_rgba(15,23,42,0.03)] transition-shadow hover:shadow-[0_2px_6px_rgba(15,23,42,0.06),0_10px_26px_rgba(15,23,42,0.04)] dark:border-white/[0.09] dark:bg-[#0F172A]"
                >
                  {/* Compact Summary Row (Requirement Name + Company Name) */}
                  <div
                    className={`flex w-full items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/40 ${
                      isExpanded ? "bg-[#F8FAFC] dark:bg-[#0B1120]/60" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(rfq.id)}
                      aria-expanded={isExpanded}
                      className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                        >
                          {rfq.status}
                        </span>
                        <span className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8] dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300">
                          Rev{" "}
                          {rfq.rounds?.length
                            ? rfq.rounds[rfq.rounds.length - 1].revisionNumber
                            : rfq.revisionNumber}
                        </span>
                        {rfq.status === "OPEN" && (
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#B45309] dark:text-amber-300">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-amber-500"
                            />
                            Action needed: Send Quote
                          </span>
                        )}
                        {rfq.status === "QUOTED" && (
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                            Waiting for Buyer response
                          </span>
                        )}
                        {rfq.status === "AWARDED" && (
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#047857] dark:text-emerald-400">
                            Deal Locked · Finalized
                          </span>
                        )}
                        {(rfq.rounds?.length ?? 1) > 1 && (
                          <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-semibold text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
                            {rfq.rounds.length} Rounds
                          </span>
                        )}
                        <h3 className="truncate font-display text-[14px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          {rfq.title}
                        </h3>
                      </div>

                      <p className="mt-1 flex items-center gap-1.5 text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8]">
                        <Building2
                          className="h-3.5 w-3.5 shrink-0 text-[#475569] dark:text-[#94A3B8]"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {rfq.buyer.companyName || "Company not set"}
                        </span>
                      </p>
                    </button>

                    <div className="flex shrink-0 items-center gap-2.5">
                      {rfq.status === "AWARDED" && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#047857] dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          <span>Awarded</span>
                        </span>
                      )}
                      {rfq.quotes.length > 0 && (
                        <span className="rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#047857] dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                          {rfq.quotes.length}{" "}
                          {rfq.quotes.length === 1 ? "Quote" : "Quotes"}
                        </span>
                      )}
                      <span className="hidden text-[12px] tabular-nums text-[#475569] sm:inline dark:text-[#94A3B8]">
                        {formatDate(rfq.createdAt)}
                      </span>

                      <button
                        type="button"
                        onClick={() => setActiveChatRfqId(rfq.id)}
                        aria-label="Open RFQ Chat (separate from official quote)"
                        title="Open RFQ Chat (separate from official quote)"
                        className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1CA4D8] text-white shadow-sm transition-all duration-200 ease-out hover:scale-105 hover:bg-[#0284C7] hover:shadow-md active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1CA4D8]"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="h-4.5 w-4.5"
                          aria-hidden="true"
                        >
                          <path d="M8.5 5.5C5.46 5.5 3 7.55 3 10.08c0 1.44.8 2.72 2.05 3.55-.1.57-.37 1.38-.85 2.02-.11.15.03.36.21.31.88-.24 1.84-.66 2.5-1.15.5.12 1.03.19 1.59.19h.32A5.15 5.15 0 0 1 8.5 13.2c0-3.15 2.91-5.7 6.5-5.7.27 0 .54.02.8.05C15.07 6.32 12.04 5.5 8.5 5.5Z" opacity="0.55" />
                          <path d="M15 8.5c-3.04 0-5.5 2.05-5.5 4.58 0 2.53 2.46 4.58 5.5 4.58.56 0 1.09-.07 1.59-.19.66.49 1.62.91 2.5 1.15.18.05.32-.16.21-.31-.48-.64-.75-1.45-.85-2.02C19.7 15.8 20.5 14.52 20.5 13.08c0-2.53-2.46-4.58-5.5-4.58Z" />
                        </svg>
                        {rfq.sourcingThreads?.some(
                          (t) => t.status === "WAITING_ON_DESK",
                        ) && (
                          <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-[#B91C1C] ring-2 ring-white dark:ring-[#0F172A]" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleExpand(rfq.id)}
                        aria-expanded={isExpanded}
                        aria-label={isExpanded ? "Collapse RFQ details" : "Expand RFQ details"}
                        className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] transition-colors hover:border-[#CBD5E1] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            isExpanded ? "rotate-180 text-[#B91C1C] dark:text-[#F87171]" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Full RFQ Details (Unified Clean Buyer vs Admin Separation) */}
                  {isExpanded &&
                    (() => {
                      const rounds =
                        rfq.rounds && rfq.rounds.length > 0 ? rfq.rounds : null;
                      const latestRound = rounds
                        ? rounds[rounds.length - 1]
                        : null;
                      const activeRoundId = latestRound
                        ? (selectedRoundByRfq[rfq.id] ?? latestRound.id)
                        : rfq.id;
                      const round: AdminRfqRoundRecord =
                        (rounds?.find((r) => r.id === activeRoundId) ??
                          latestRound) || {
                          id: rfq.id,
                          rfqRef: rfq.rfqRef,
                          parentRfqId: rfq.parentRfqId,
                          revisionNumber: rfq.revisionNumber,
                          rejectedQuoteId: rfq.rejectedQuoteId,
                          title: rfq.title,
                          quantity: rfq.quantity,
                          unit: rfq.unit,
                          targetUnitPrice: rfq.targetUnitPrice,
                          currency: rfq.currency,
                          specifications: rfq.specifications,
                          deliveryLocation: rfq.deliveryLocation,
                          status: rfq.status,
                          expiresAt: rfq.expiresAt,
                          createdAt: rfq.createdAt,
                          updatedAt: rfq.updatedAt,
                          quotes: rfq.quotes,
                        };
                      const roundIndex = rounds
                        ? rounds.findIndex((r) => r.id === round.id)
                        : -1;
                      const prevRound =
                        rounds && roundIndex > 0
                          ? rounds[roundIndex - 1]
                          : null;
                      const roundDiffs = prevRound
                        ? getAdminRoundDiffNotes(prevRound, round)
                        : [];
                      const roundRfqView: AdminRfqRecord = {
                        ...rfq,
                        ...round,
                      };

                      return (
                        <div className="border-t border-black/[0.06] bg-white animate-[gb-slide-up_180ms_ease-out] motion-reduce:animate-none dark:border-white/[0.07] dark:bg-[#0F172A]">
                          {/* Clickable Revision Blocks (when > 1 round) */}
                          {rounds && rounds.length > 1 && (
                            <div className="flex flex-wrap items-stretch gap-2.5 border-b border-black/[0.06] bg-[#F8FAFC]/80 px-5 py-3.5 dark:border-white/[0.07] dark:bg-[#0B1120]/70">
                              {rounds.map((r, idx) => {
                                const isLatest = idx === rounds.length - 1;
                                const isSelected = r.id === round.id;
                                const rAllRejected =
                                  r.quotes.length > 0 &&
                                  r.quotes.every(
                                    (q) => q.status === "REJECTED",
                                  ) &&
                                  r.status !== "AWARDED";

                                return (
                                  <button
                                    key={r.id}
                                    type="button"
                                    onClick={() =>
                                      setSelectedRoundByRfq((prev) => ({
                                        ...prev,
                                        [rfq.id]: r.id,
                                      }))
                                    }
                                    className={`flex min-w-[165px] flex-col justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 ${
                                      isLatest && !rAllRejected
                                        ? isSelected
                                          ? "border-[#047857] bg-[#ECFDF5] shadow-[0_2px_10px_rgba(4,120,87,0.12)] ring-2 ring-[#047857]/20 dark:border-emerald-500 dark:bg-emerald-950/60"
                                          : "border-[#A7F3D0] bg-[#ECFDF5]/65 hover:border-[#047857] dark:border-emerald-800/60 dark:bg-emerald-950/35"
                                        : isSelected
                                          ? "border-[#B91C1C]/40 bg-white shadow-xs ring-2 ring-[#B91C1C]/15 dark:border-red-800/70 dark:bg-[#0F172A]"
                                          : "border-black/[0.07] bg-white/75 opacity-80 hover:opacity-100 dark:border-white/[0.08] dark:bg-[#0F172A]/60"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span
                                        className={`text-[12px] font-bold ${
                                          isLatest && !rAllRejected
                                            ? "text-[#047857] dark:text-emerald-300"
                                            : "text-[#0F172A] dark:text-[#F8FAFC]"
                                        }`}
                                      >
                                        Rev {r.revisionNumber}
                                      </span>
                                      <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                          rAllRejected
                                            ? "bg-[#FEF2F2] text-[#B91C1C] dark:bg-red-950/50 dark:text-red-300"
                                            : isLatest
                                              ? "bg-[#047857] text-white dark:bg-emerald-600"
                                              : "bg-[#F1F5F9] text-[#475569] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
                                        }`}
                                      >
                                        {rAllRejected
                                          ? "Rejected"
                                          : isLatest
                                            ? "Updated"
                                            : r.status}
                                      </span>
                                    </div>
                                    <p className="mt-1 text-[11.5px] font-medium tabular-nums text-[#475569] dark:text-[#94A3B8]">
                                      {r.quantity} {r.unit}
                                      {r.targetUnitPrice
                                        ? ` · ${formatCurrencyAmount(r.targetUnitPrice, r.currency)}`
                                        : ""}
                                    </p>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* Archived Revision Read-Only Banner */}
                          {latestRound && round.id !== latestRound.id && (
                            <div className="border-b border-black/[0.06] bg-[#F1F5F9] px-5 py-2 text-[12px] font-medium text-[#475569] dark:border-white/[0.07] dark:bg-[#1E293B]/60 dark:text-[#94A3B8]">
                              Viewing archived Rev {round.revisionNumber}
                              {round.quotes.length > 0 &&
                              round.quotes.every((q) => q.status === "REJECTED")
                                ? " · Rejected"
                                : ` · ${round.status}`}
                            </div>
                          )}

                          {/* Field-by-Field Diff Note Strip vs Previous Revision (Rev 2+ only) */}
                          {round.revisionNumber > 1 &&
                            prevRound &&
                            roundDiffs.length > 0 && (
                            <div className="border-b border-black/[0.06] bg-[#FFFBEB]/70 px-5 py-3 dark:border-white/[0.07] dark:bg-amber-950/20">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-amber-300">
                                Buyer Changes (Rev {prevRound.revisionNumber} → Rev{" "}
                                {round.revisionNumber})
                              </p>
                              <div className="mt-1.5 flex flex-wrap gap-2">
                                {roundDiffs.map((d) => (
                                  <span
                                    key={d.label}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#FDE68A] bg-white px-2.5 py-1 text-[11.5px] text-[#0F172A] shadow-2xs dark:border-amber-800/50 dark:bg-[#0F172A] dark:text-[#E2E8F0]"
                                  >
                                    <strong className="font-semibold text-[#B45309] dark:text-amber-300">
                                      {d.label}:
                                    </strong>
                                    <span className="tabular-nums">
                                      {d.detail}
                                    </span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Meta Bar + Status Switcher */}
                          <div className="flex flex-col justify-between gap-3 border-b border-black/[0.06] bg-[#F8FAFC] px-5 py-3 sm:flex-row sm:items-center dark:border-white/[0.07] dark:bg-[#0B1120]">
                            <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#475569] dark:text-[#CBD5E1]">
                              <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                {categoryName}
                                {rfq.subcategory ? ` · ${rfq.subcategory}` : ""}
                              </span>
                              <span className="text-[#94A3B8]">·</span>
                              <span className="font-mono text-[11.5px]">
                                #{round.rfqRef} (Rev {round.revisionNumber})
                              </span>
                              <span className="text-[#94A3B8]">·</span>
                              <span className="tabular-nums">
                                Submitted {formatDate(round.createdAt)}
                              </span>
                            </div>
                            <AdminRfqStatusForm
                              rfqId={round.id}
                              currentStatus={round.status}
                            />
                          </div>

                          {/* Distinct 2-Column Separation: Buyer RFQ (Left, Blue) vs Admin Quotation (Right, Emerald) */}
                          <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-12">
                            {/* LEFT: Buyer Request / Counter-Offer + Buyer Contact */}
                            <div className="flex flex-col justify-between gap-5 rounded-xl border border-[#BFDBFE]/80 bg-[#EFF6FF]/40 p-4 lg:col-span-5 dark:border-blue-900/50 dark:bg-blue-950/15">
                              <div>
                                <div className="flex items-center justify-between gap-2 border-b border-[#BFDBFE]/60 pb-2.5 dark:border-blue-900/40">
                                  <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-blue-300">
                                    {round.revisionNumber > 1
                                      ? `Buyer Counter-Offer (Rev ${round.revisionNumber})`
                                      : "Buyer Request (Rev 1)"}
                                  </span>
                                  <span className="font-mono text-[11px] text-[#475569] dark:text-[#94A3B8]">
                                    #{round.rfqRef}
                                  </span>
                                </div>

                                <dl className="mt-3.5 divide-y divide-black/[0.05] text-[13px] dark:divide-white/[0.06]">
                                  <div className="flex items-center justify-between py-2">
                                    <dt className="text-[#64748B] dark:text-[#94A3B8]">
                                      Quantity
                                    </dt>
                                    <dd className="font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                      {round.quantity} {round.unit}
                                    </dd>
                                  </div>
                                  <div className="flex items-center justify-between py-2">
                                    <dt className="text-[#64748B] dark:text-[#94A3B8]">
                                      Target Price
                                    </dt>
                                    <dd className="font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                      {round.targetUnitPrice
                                        ? `${formatCurrencyAmount(
                                            round.targetUnitPrice,
                                            round.currency,
                                          )} / unit`
                                        : "Open"}
                                    </dd>
                                  </div>
                                  <div className="flex items-center justify-between gap-3 py-2">
                                    <dt className="shrink-0 text-[#64748B] dark:text-[#94A3B8]">
                                      Delivery City
                                    </dt>
                                    <dd className="truncate text-right font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                                      {round.deliveryLocation || "Not specified"}
                                    </dd>
                                  </div>
                                  <div className="flex items-center justify-between py-2">
                                    <dt className="text-[#64748B] dark:text-[#94A3B8]">
                                      Needed By
                                    </dt>
                                    <dd className="font-medium tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                      {round.expiresAt
                                        ? formatDate(round.expiresAt)
                                        : "Flexible"}
                                    </dd>
                                  </div>
                                </dl>

                                {round.specifications && (
                                  <div className="mt-3 border-t border-[#BFDBFE]/60 pt-3 dark:border-blue-900/40">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8] dark:text-blue-300">
                                      Technical Specifications &amp; Notes
                                    </p>
                                    <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                                      {round.specifications}
                                    </p>
                                  </div>
                                )}
                              </div>

                              {/* Buyer & Company Contact Block */}
                              <div className="rounded-lg border border-black/[0.06] bg-white/80 p-3.5 dark:border-white/[0.07] dark:bg-[#0B1120]/80">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                                  Buyer &amp; Company
                                </p>
                                <dl className="mt-2.5 space-y-2 text-[12.5px]">
                                  <div className="flex items-center gap-2">
                                    <Building2
                                      className="h-3.5 w-3.5 shrink-0 text-[#64748B] dark:text-[#94A3B8]"
                                      aria-hidden="true"
                                    />
                                    <dd className="truncate font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                      {rfq.buyer.companyName || "Company not set"}
                                    </dd>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <User
                                      className="h-3.5 w-3.5 shrink-0 text-[#64748B] dark:text-[#94A3B8]"
                                      aria-hidden="true"
                                    />
                                    <dd className="truncate text-[#0F172A] dark:text-[#CBD5E1]">
                                      {rfq.buyer.fullName || "Name not set"}
                                    </dd>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Mail
                                      className="h-3.5 w-3.5 shrink-0 text-[#64748B] dark:text-[#94A3B8]"
                                      aria-hidden="true"
                                    />
                                    <dd className="min-w-0 truncate">
                                      <a
                                        href={`mailto:${rfq.buyer.email}`}
                                        className="font-medium text-[#1D4ED8] hover:underline dark:text-blue-400"
                                      >
                                        {rfq.buyer.email}
                                      </a>
                                    </dd>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Phone
                                      className="h-3.5 w-3.5 shrink-0 text-[#64748B] dark:text-[#94A3B8]"
                                      aria-hidden="true"
                                    />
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
                                    <div className="flex items-center justify-between border-t border-black/[0.06] pt-2 dark:border-white/[0.07]">
                                      <dt className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                                        GSTIN
                                      </dt>
                                      <dd className="font-mono text-[12px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                        {rfq.buyer.gstNumber}
                                      </dd>
                                    </div>
                                  )}
                                </dl>
                              </div>
                            </div>

                            {/* RIGHT: Admin / Globalbaba Quotation Surface */}
                            <div className="rounded-xl border border-[#A7F3D0]/80 bg-[#ECFDF5]/35 p-4 lg:col-span-7 dark:border-emerald-900/50 dark:bg-emerald-950/10">
                              <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-[#A7F3D0]/70 pb-2.5 dark:border-emerald-900/40">
                                <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#047857] dark:text-emerald-300">
                                  Admin · Globalbaba Quotation (
                                  {round.quotes.length})
                                </span>
                                <span className="text-[11.5px] tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                                  Updated {formatDate(round.updatedAt)}
                                </span>
                              </div>

                              <AdminRfqQuoteSection rfq={roundRfqView} />
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Per-RFQ Slide-Over Direct Chat Drawer */}
      {activeChatRfq && (
        <AdminRfqChatDrawer
          rfq={activeChatRfq}
          onClose={() => setActiveChatRfqId(null)}
        />
      )}
    </div>
  );
}
