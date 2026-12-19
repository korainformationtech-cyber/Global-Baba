"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Lock,
  Plus,
  Search,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  acceptBuyerQuoteAction,
  createBuyerRfqAction,
  markBuyerThreadReadAction,
  rejectBuyerDealAction,
  type BuyerRfqActionState,
} from "@/app/actions/buyer-rfqs";
import { CategoryIcon } from "@/components/icons/CategoryIcon";
import { RfqDeadlineCalendar } from "@/components/buyer/RfqDeadlineCalendar";
import {
  CATEGORIES,
  CURRENCY_OPTIONS,
  getAllCategorySubcategories,
} from "@/data/shell-data";
import { formatCurrencyAmount } from "@/lib/format";
import type {
  BuyerRfqQuoteRecord,
  BuyerRfqRecord,
  BuyerRfqRoundRecord,
} from "@/lib/buyer-rfqs";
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

const STATUS_LABEL_MAP: Record<string, string> = {
  OPEN: "Pending Quote",
  QUOTED: "Quoted",
  AWARDED: "Awarded",
  CLOSED: "Closed",
  EXPIRED: "Expired",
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

function getRoundDiffNotes(
  prevRound: BuyerRfqRoundRecord,
  currentRound: BuyerRfqRoundRecord,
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
      label: "Target Price",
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

  const prevQuote = prevRound.quotes[0];
  const nextQuote = currentRound.quotes[0];
  if (prevQuote && nextQuote && prevQuote.unitPrice !== nextQuote.unitPrice) {
    diffs.push({
      label: "Quoted Price",
      detail: `${formatCurrencyAmount(prevQuote.unitPrice, prevQuote.currency)} → ${formatCurrencyAmount(nextQuote.unitPrice, nextQuote.currency)}`,
    });
  }

  if ((prevRound.specifications ?? "") !== (currentRound.specifications ?? "")) {
    const noteMatch = currentRound.specifications?.match(
      /\[Negotiation \/ Counter-Offer Note[^\]]*\]:\s*([\s\S]+)$/i,
    );
    diffs.push({
      label: "Revision Note",
      detail: noteMatch?.[1]?.trim() || "Specifications updated",
    });
  }

  return diffs;
}

const QUOTE_STATUS_BADGE: Record<string, string> = {
  SUBMITTED:
    "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300",
  SHORTLISTED:
    "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] dark:border-blue-800/60 dark:bg-blue-950/60 dark:text-blue-300",
  ACCEPTED:
    "border-[#047857] bg-[#ECFDF5] text-[#047857] dark:border-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-300",
  REJECTED:
    "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300",
};

function BuyerQuoteDecisionControls({
  rfqId,
  rfqStatus,
  quote,
  isExpired,
}: {
  rfqId: string;
  rfqStatus: BuyerRfqRecord["status"];
  quote: BuyerRfqQuoteRecord;
  isExpired: boolean;
}) {
  const [confirmAccept, setConfirmAccept] = useState(false);
  const [confirmReject, setConfirmReject] = useState(false);

  const [acceptState, acceptAction, isAccepting] = useActionState(
    acceptBuyerQuoteAction,
    INITIAL_ACTION_STATE,
  );
  const [rejectState, rejectAction, isRejecting] = useActionState(
    rejectBuyerDealAction,
    INITIAL_ACTION_STATE,
  );

  const isActiveQuote =
    quote.status === "SUBMITTED" || quote.status === "SHORTLISTED";

  if (rfqStatus !== "QUOTED" || !isActiveQuote) {
    return null;
  }

  const activeError =
    (acceptState.status === "error" && acceptState.message) ||
    (rejectState.status === "error" && rejectState.message) ||
    null;

  return (
    <div className="mt-3 space-y-2.5 border-t border-[#E2E8F0] pt-3 dark:border-[#1E293B]">
      {activeError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] font-medium text-[#DC2626] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{activeError}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2">
        {!confirmReject && (
          <button
            type="button"
            onClick={() => {
              setConfirmAccept(false);
              setConfirmReject(true);
            }}
            className="inline-flex h-8.5 items-center rounded-lg border border-[#FECACA] bg-white px-3.5 text-[12px] font-semibold text-[#B91C1C] shadow-2xs transition-colors hover:border-[#B91C1C]/60 hover:bg-[#FEF2F2] dark:border-red-900/60 dark:bg-[#1E293B] dark:text-red-300 dark:hover:bg-red-950/30"
          >
            Reject
          </button>
        )}

        <Link
          href={`/buyer/rfqs/${encodeURIComponent(rfqId)}/negotiate?quoteId=${encodeURIComponent(quote.id)}`}
          className="inline-flex h-8.5 items-center rounded-lg border border-black/[0.08] bg-white px-3.5 text-[12px] font-semibold text-[#92400E] shadow-2xs transition-colors hover:border-[#B45309]/40 hover:bg-[#FFFBEB] dark:border-white/[0.1] dark:bg-[#1E293B] dark:text-amber-300"
        >
          Negotiate
        </Link>

        {!confirmAccept ? (
          <button
            type="button"
            disabled={isExpired}
            title={
              isExpired
                ? "This quotation has expired. Please request a revised quote."
                : "Accept this quotation and award the RFQ"
            }
            onClick={() => {
              setConfirmReject(false);
              setConfirmAccept(true);
            }}
            className="inline-flex h-8.5 items-center rounded-lg bg-[#047857] px-4 text-[12px] font-semibold text-white transition-colors hover:bg-[#065F46] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isExpired ? "Quote Expired" : "Accept Quote"}
          </button>
        ) : null}
      </div>

      {confirmReject && (
        <form
          action={rejectAction}
          className="space-y-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2]/75 p-3 dark:border-red-900/60 dark:bg-red-950/25"
        >
          <input type="hidden" name="rfqId" value={rfqId} />
          <input type="hidden" name="quoteId" value={quote.id} />
          <p className="text-[12px] font-medium text-[#991B1B] dark:text-red-200">
            Rejecting this deal marks the quotation <strong>REJECTED</strong>{" "}
            and closes the RFQ as <strong>CLOSED</strong> (no new revision will
            be created).
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              name="reason"
              maxLength={1000}
              placeholder="Optional reason for rejecting (e.g., budget or timeline)..."
              className="h-8 flex-1 rounded-md border border-[#FECACA] bg-white px-2.5 text-[12px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#B91C1C] focus:outline-none dark:border-red-900/50 dark:bg-[#0F172A] dark:text-[#F8FAFC]"
            />
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReject(false)}
                className="inline-flex h-8 items-center rounded-md border border-[#E2E8F0] bg-white px-2.5 text-[12px] font-semibold text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isRejecting}
                className="inline-flex h-8 items-center rounded-md bg-[#B91C1C] px-3.5 text-[12px] font-semibold text-white hover:bg-[#991B1B] disabled:opacity-60"
              >
                {isRejecting ? "Rejecting..." : "Confirm Reject"}
              </button>
            </div>
          </div>
        </form>
      )}

      {confirmAccept && !isExpired && (
        <form
          action={acceptAction}
          className="flex flex-col gap-2.5 rounded-md border border-[#A7F3D0] bg-[#ECFDF5]/70 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-800/60 dark:bg-emerald-950/30"
        >
          <input type="hidden" name="rfqId" value={rfqId} />
          <input type="hidden" name="quoteId" value={quote.id} />
          <p className="text-[12px] font-medium text-[#065F46] dark:text-emerald-200">
            Accepting sets this RFQ to <strong>AWARDED</strong> and marks any
            other quote options as rejected. Confirm?
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmAccept(false)}
              className="inline-flex h-8 items-center rounded-md border border-[#E2E8F0] bg-white px-2.5 text-[12px] font-semibold text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isAccepting}
              className="inline-flex h-8 items-center rounded-md bg-[#047857] px-3.5 text-[12px] font-semibold text-white hover:bg-[#065F46] disabled:opacity-60"
            >
              {isAccepting ? "Accepting..." : "Confirm Accept"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function BuyerRfqChatDrawer({
  rfq,
  onClose,
}: {
  rfq: BuyerRfqRecord;
  onClose: () => void;
}) {
  const router = useRouter();
  const [thread, setThread] = useState(rfq.sourcingThreads[0] ?? null);
  const [loading, setLoading] = useState(() => !rfq.sourcingThreads[0]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messageBody, setMessageBody] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/buyer/rfqs/${encodeURIComponent(rfq.id)}/chat`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Unable to load chat.");
        }
        if (active) {
          setThread(data.thread);
          router.refresh();
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load chat.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [rfq.id, router]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const canReply =
    thread?.status !== "RESOLVED" &&
    rfq.status !== "AWARDED" &&
    rfq.status !== "CLOSED" &&
    rfq.status !== "EXPIRED";

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = messageBody.trim();
    if (!trimmed || sending) {
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/buyer/rfqs/${encodeURIComponent(rfq.id)}/chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: trimmed }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send message.");
      }
      setMessageBody("");
      setThread((prev) =>
        prev
          ? {
              ...prev,
              status: data.threadStatus ?? prev.status,
              messages: [...prev.messages, data.message],
            }
          : prev,
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-chat-drawer-title"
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
              GS
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0B1120]"
              />
            </div>
            <div className="min-w-0">
              <h2
                id="rfq-chat-drawer-title"
                className="truncate text-[14px] font-semibold leading-tight text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Globalbaba Sourcing Desk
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
            Negotiate
          </span>
          .
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {loading && !thread && (
            <p className="text-center text-[12.5px] text-[#64748B]">
              Loading conversation...
            </p>
          )}

          {thread && thread.messages.length === 0 && !loading && (
            <div className="mx-auto my-6 max-w-xs rounded-2xl border border-dashed border-[#CBD5E1] bg-white/75 p-5 text-center dark:border-[#334155] dark:bg-[#0B1120]/80">
              <p className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Start a direct conversation
              </p>
              <p className="mt-1 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                Ask about product specs, GST billing, freight, or delivery timelines for {rfq.title}.
              </p>
            </div>
          )}

          {thread?.messages.map((msg) => {
            const isBuyer = msg.senderType === "BUYER";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isBuyer ? "items-end" : "items-start"} animate-[gb-slide-up_180ms_ease-out] motion-reduce:animate-none`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs ${
                    isBuyer
                      ? "rounded-2xl rounded-br-sm bg-[#1CA4D8] text-white"
                      : "rounded-2xl rounded-bl-sm border border-[#E2E8F0]/80 bg-white text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC]"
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
          {error && (
            <p className="mb-2 text-[12px] font-medium text-[#DC2626] dark:text-red-400">
              {error}
            </p>
          )}
          {canReply ? (
            <form
              onSubmit={handleSend}
              className="rounded-3xl border border-white/90 bg-white/75 p-3.5 shadow-[0_10px_30px_rgba(15,23,42,0.08)] backdrop-blur-md transition-shadow focus-within:shadow-[0_12px_34px_rgba(15,23,42,0.12)] dark:border-[#334155]/80 dark:bg-[#1E293B]/80"
            >
              <textarea
                rows={2}
                required
                maxLength={2000}
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (messageBody.trim() && !sending) {
                      e.currentTarget.form?.requestSubmit();
                    }
                  }
                }}
                placeholder="Ask anything..."
                aria-label="Message to Globalbaba Sourcing Desk"
                className="w-full resize-none bg-transparent px-1.5 text-[14px] leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none dark:text-[#F8FAFC] dark:placeholder:text-[#64748B]"
              />
              <div className="mt-2 flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setMessageBody((prev) =>
                      prev
                        ? prev
                        : "Please confirm GST invoice and delivery timeline for this RFQ.",
                    )
                  }
                  title="Insert quick inquiry"
                  aria-label="Insert quick inquiry"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#E2E8F0]/60 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#334155]/60 dark:hover:text-[#F8FAFC]"
                >
                  <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                </button>

                <button
                  type="submit"
                  disabled={sending || !messageBody.trim()}
                  aria-label="Send message"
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
                  aria-label="Insert quick inquiry disabled"
                  className="inline-flex h-8 w-8 cursor-not-allowed items-center justify-center rounded-full text-[#94A3B8] opacity-50"
                >
                  <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled
                  aria-label="Send message disabled"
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
  const [statusFilter, setStatusFilter] = useState<
    "ACTIVE" | "AWARDED" | "CLOSED" | "ALL"
  >(() =>
    initialRfqs.some(
      (r) =>
        r.status !== "AWARDED" &&
        r.status !== "CLOSED" &&
        r.status !== "EXPIRED" &&
        !(r.rounds?.some((rnd) => rnd.status === "AWARDED") ?? false),
    )
      ? "ACTIVE"
      : "ALL",
  );
  const [sortBy, setSortBy] = useState<
    "QUOTED_FIRST" | "NEWEST" | "OLDEST"
  >("QUOTED_FIRST");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const searchParams = useSearchParams();
  const focusedRfqParam = searchParams.get("rfq");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() =>
    focusedRfqParam ? { [focusedRfqParam]: true } : {},
  );
  const [selectedRoundByRfq, setSelectedRoundByRfq] = useState<
    Record<string, string>
  >({});
  const [activeChatRfq, setActiveChatRfq] = useState<BuyerRfqRecord | null>(
    null,
  );
  const [nowMs] = useState<number>(() => Date.now());

  function toggleExpand(rfq: BuyerRfqRecord) {
    const nextExpanded = !expandedIds[rfq.id];
    setExpandedIds((prev) => ({
      ...prev,
      [rfq.id]: nextExpanded,
    }));
    const thread = rfq.sourcingThreads[0];
    if (nextExpanded && thread && thread.unreadBuyerCount > 0) {
      void markBuyerThreadReadAction(thread.id);
    }
  }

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
  const [activeQuotePreview, setActiveQuotePreview] = useState<{
    rfq: BuyerRfqRecord;
    quote: BuyerRfqQuoteRecord;
  } | null>(null);

  useEffect(() => {
    if (!activeQuotePreview) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveQuotePreview(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeQuotePreview]);

  const hasNewSuccess =
    state.status === "success" &&
    state.submittedAt !== undefined &&
    state.submittedAt !== dismissedSubmissionAt;

  const showCreateForm = isCreating && !hasNewSuccess;

  const activeCategoryObj =
    CATEGORY_MAP.get(selectedCategoryId) ?? CATEGORIES[0];
  const subcategoryOptions = getAllCategorySubcategories(activeCategoryObj);

  const isRfqAwarded = (rfq: BuyerRfqRecord) =>
    rfq.status === "AWARDED" ||
    (rfq.rounds?.some((r) => r.status === "AWARDED") ?? false);
  const isRfqClosed = (rfq: BuyerRfqRecord) =>
    !isRfqAwarded(rfq) && (rfq.status === "CLOSED" || rfq.status === "EXPIRED");

  const activeCount = initialRfqs.filter(
    (rfq) => !isRfqAwarded(rfq) && !isRfqClosed(rfq),
  ).length;
  const awardedCount = initialRfqs.filter((rfq) => isRfqAwarded(rfq)).length;
  const closedCount = initialRfqs.filter((rfq) => isRfqClosed(rfq)).length;

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredRfqs = initialRfqs
    .filter((rfq) => {
      if (statusFilter === "ACTIVE" && (isRfqAwarded(rfq) || isRfqClosed(rfq))) {
        return false;
      }
      if (statusFilter === "AWARDED" && !isRfqAwarded(rfq)) {
        return false;
      }
      if (statusFilter === "CLOSED" && !isRfqClosed(rfq)) {
        return false;
      }
      if (categoryFilter !== "ALL" && rfq.categoryId !== categoryFilter) {
        return false;
      }
      if (!normalizedSearch) {
        return true;
      }
      return (
        rfq.title.toLowerCase().includes(normalizedSearch) ||
        (rfq.specifications?.toLowerCase().includes(normalizedSearch) ??
          false) ||
        (rfq.deliveryLocation?.toLowerCase().includes(normalizedSearch) ??
          false) ||
        rfq.quotes.some((q) =>
          q.optionLabel.toLowerCase().includes(normalizedSearch),
        )
      );
    })
    .sort((a, b) => {
      if (sortBy === "OLDEST") {
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      }
      if (sortBy === "NEWEST") {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
      // QUOTED_FIRST: quoted RFQs on top, sorted by latest activity/quote update
      const aHasQuote = a.quotes.length > 0 || a.status === "QUOTED" ? 1 : 0;
      const bHasQuote = b.quotes.length > 0 || b.status === "QUOTED" ? 1 : 0;
      if (aHasQuote !== bHasQuote) {
        return bHasQuote - aHasQuote;
      }
      return (
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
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
      <div className="flex flex-col justify-between gap-4 border-b border-black/[0.07] pb-5 sm:flex-row sm:items-end dark:border-white/[0.08]">
        <div>
          <h1 className="font-display text-[24px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC] sm:text-[26px]">
            Requests for Quotation
          </h1>
          <p className="mt-1 text-[13px] text-[#475569] dark:text-[#94A3B8]">
            Submit equipment specifications once and track status updates from our Sourcing Desk.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {!showCreateForm ? (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#B91C1C] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#991B1B]"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New RFQ</span>
            </button>
          ) : (
            initialRfqs.length > 0 && (
              <button
                type="button"
                onClick={handleCancelCreate}
                disabled={isPending}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:opacity-60 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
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
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-5 py-3 text-[13px] font-medium text-[#065F46] animate-[gb-slide-up_200ms_ease-out] motion-reduce:animate-none dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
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
            className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)] dark:border-white/[0.08] dark:bg-[#0F172A] lg:col-span-8"
          >
            <input type="hidden" name="categoryId" value={selectedCategoryId} />

            {state.status === "error" && state.message && (
              <div
                role="alert"
                className="border-b border-[#FECACA] bg-[#FEF2F2] px-5 py-3 text-[13px] font-medium text-[#991B1B] dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
              >
                {state.message}
              </div>
            )}

            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
              {/* Section 1: Equipment & Category */}
              <div className="p-5 sm:p-6">
                <div className="mb-4">
                  <h2 className="font-display text-[16px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Equipment &amp; Category
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                    Name your requirement and choose the matching equipment category.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="rfq-title"
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
                    >
                      Equipment / Requirement Title{" "}
                      <span className="text-[#B91C1C]">*</span>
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
                      className="h-10 w-full rounded-md border border-[#E2E8F0] bg-white px-3.5 text-[13.5px] text-[#0F172A] transition-colors placeholder:text-[#94A3B8] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:focus:border-[#B91C1C]"
                    />
                  </div>

                  <div>
                    <span className="mb-2 block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]">
                      Category <span className="text-[#B91C1C]">*</span>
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
                            className={`flex items-center justify-between gap-2.5 rounded-md border px-3 py-2 text-left transition-colors ${
                              isSelected
                                ? "border-[#B91C1C] bg-[#FEF2F2]/60 text-[#0F172A] dark:border-[#B91C1C] dark:bg-red-500/10 dark:text-[#F8FAFC]"
                                : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:bg-white dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#CBD5E1]"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1]">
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
                                className="h-4 w-4 shrink-0 text-[#B91C1C] dark:text-[#F87171]"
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
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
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
                      className="h-10 w-full rounded-md border border-[#E2E8F0] bg-white px-3.5 text-[13.5px] text-[#0F172A] transition-colors focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:focus:border-[#B91C1C]"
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
              <div className="p-5 sm:p-6">
                <div className="mb-4">
                  <h2 className="font-display text-[16px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Quantity &amp; Target Budget
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                    Enter your required volume and optional target price per unit.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="rfq-quantity"
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
                    >
                      Quantity <span className="text-[#B91C1C]">*</span>
                    </label>
                    <div className="flex h-10 overflow-hidden rounded-md border border-[#E2E8F0] bg-white transition-colors focus-within:border-[#B91C1C] dark:border-[#334155] dark:bg-[#0B1120] dark:focus-within:border-[#B91C1C]">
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
                        className="min-w-0 flex-1 bg-transparent px-3.5 text-[13.5px] tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none dark:text-[#F8FAFC]"
                      />
                      <select
                        aria-label="Unit of measure"
                        name="unit"
                        value={draftUnit}
                        onChange={(e) => setDraftUnit(e.target.value)}
                        className="border-l border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[13px] font-semibold text-[#0F172A] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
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
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
                    >
                      Target Unit Price{" "}
                      <span className="font-normal text-[#94A3B8]">
                        (Optional)
                      </span>
                    </label>
                    <div className="flex h-10 overflow-hidden rounded-md border border-[#E2E8F0] bg-white transition-colors focus-within:border-[#B91C1C] dark:border-[#334155] dark:bg-[#0B1120] dark:focus-within:border-[#B91C1C]">
                      <select
                        aria-label="Currency"
                        name="currency"
                        value={draftCurrency}
                        onChange={(e) => setDraftCurrency(e.target.value)}
                        className="border-r border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[13px] font-semibold text-[#0F172A] focus:outline-none dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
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
                        className="min-w-0 flex-1 bg-transparent px-3.5 text-[13.5px] tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none dark:text-[#F8FAFC]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Delivery & Technical Specifications */}
              <div className="p-5 sm:p-6">
                <div className="mb-4">
                  <h2 className="font-display text-[16px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Delivery &amp; Technical Specifications
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                    Add your delivery city, quote deadline, and technical details.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="rfq-location"
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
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
                      className="h-10 w-full rounded-md border border-[#E2E8F0] bg-white px-3.5 text-[13.5px] text-[#0F172A] transition-colors placeholder:text-[#94A3B8] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:focus:border-[#B91C1C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rfq-expires"
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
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
                      className="mb-1.5 block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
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
                      className="w-full rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#0F172A] transition-colors placeholder:text-[#94A3B8] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:focus:border-[#B91C1C]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Action Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5 dark:border-[#1E293B] dark:bg-[#0B1120]">
              <span className="text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                Sent directly to Globalbaba Sourcing Desk
              </span>
              <div className="flex items-center gap-2.5">
                {initialRfqs.length > 0 && (
                  <button
                    type="button"
                    onClick={handleCancelCreate}
                    disabled={isPending}
                    className="inline-flex h-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-white px-4 text-[13px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:opacity-60 dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#B91C1C] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#991B1B] disabled:opacity-60"
                >
                  <span>{isPending ? "Submitting..." : "Submit RFQ"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </form>

          {/* Right Rail: Live RFQ Summary Preview */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="sticky top-24 rounded-lg border border-[#E2E8F0] bg-white p-5 dark:border-[#1E293B] dark:bg-[#0F172A]">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 dark:border-[#1E293B]">
                <h3 className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  RFQ Summary
                </h3>
                <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-semibold text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
                  Live Preview
                </span>
              </div>

              <dl className="mt-4 space-y-3 text-[13px]">
                <div>
                  <dt className="text-[11.5px] font-medium text-[#475569] dark:text-[#94A3B8]">
                    Requirement
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {draftTitle.trim() || "Enter equipment title..."}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 dark:border-[#1E293B]">
                  <dt className="text-[#475569] dark:text-[#94A3B8]">
                    Category
                  </dt>
                  <dd className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {activeCategoryObj.shortLabel}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 dark:border-[#1E293B]">
                  <dt className="text-[#475569] dark:text-[#94A3B8]">
                    Volume
                  </dt>
                  <dd className="font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                    {draftQuantity ? `${draftQuantity} ${draftUnit}` : `— ${draftUnit}`}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 dark:border-[#1E293B]">
                  <dt className="text-[#475569] dark:text-[#94A3B8]">
                    Target Price
                  </dt>
                  <dd className="font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                    {draftPrice
                      ? `${formatCurrencyAmount(draftPrice, draftCurrency)} / unit`
                      : "Open to quotes"}
                  </dd>
                </div>

                {draftLocation.trim() && (
                  <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 dark:border-[#1E293B]">
                    <dt className="text-[#475569] dark:text-[#94A3B8]">
                      Delivery
                    </dt>
                    <dd className="max-w-[180px] truncate font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {draftLocation}
                    </dd>
                  </div>
                )}

                {draftExpiresAt && (
                  <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 dark:border-[#1E293B]">
                    <dt className="text-[#475569] dark:text-[#94A3B8]">
                      Needed By
                    </dt>
                    <dd className="font-medium tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                      {formatDate(draftExpiresAt)}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-[#1E293B] dark:bg-[#0B1120]">
                <p className="text-[11.5px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                  Buyer Account
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  <Building2
                    className="h-3.5 w-3.5 text-[#475569] dark:text-[#94A3B8]"
                    aria-hidden="true"
                  />
                  <span>
                    {buyer.buyerProfile?.companyName || "Company not set"}
                  </span>
                </p>
                <p className="tabular-nums mt-0.5 text-[12px] text-[#475569] dark:text-[#94A3B8]">
                  {buyer.fullName || buyer.email}
                  {buyer.phone ? ` · ${buyer.phone}` : ""}
                </p>
                <Link
                  href="/buyer/profile"
                  className="mt-2 inline-block text-[12px] font-semibold text-[#B91C1C] hover:underline dark:text-[#F87171]"
                >
                  Edit company details →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Submitted RFQs & Quotations */}
      <section className="space-y-4">
        <div className="space-y-3 rounded-2xl border border-black/[0.07] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)] dark:border-white/[0.08] dark:bg-[#0F172A]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="tabular-nums font-display text-[16px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              My RFQs ({filteredRfqs.length})
            </h2>

            {initialRfqs.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search RFQs..."
                    aria-label="Search RFQs and quotations"
                    className="h-8.5 w-48 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-2.5 text-[12.5px] text-[#0F172A] focus:border-[#B91C1C] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
                  />
                </div>

                <select
                  aria-label="Sort RFQs"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as "QUOTED_FIRST" | "NEWEST" | "OLDEST",
                    )
                  }
                  className="h-8.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-[12.5px] font-medium text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
                >
                  <option value="QUOTED_FIRST">Quoted First</option>
                  <option value="NEWEST">Newest First</option>
                  <option value="OLDEST">Oldest First</option>
                </select>

                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-8.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-[12.5px] font-medium text-[#0F172A] focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
                >
                  <option value="ALL">All Categories</option>
                  {CATEGORIES.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {initialRfqs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  {
                    key: "ACTIVE" as const,
                    label: "Active (OPEN / QUOTED)",
                    count: activeCount,
                  },
                  {
                    key: "AWARDED" as const,
                    label: "Awarded",
                    count: awardedCount,
                  },
                  {
                    key: "CLOSED" as const,
                    label: "Closed / Expired",
                    count: closedCount,
                  },
                  {
                    key: "ALL" as const,
                    label: "All",
                    count: initialRfqs.length,
                  },
                ] as const
              ).map((tab) => {
                const isActive = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[12px] font-semibold transition-colors ${
                      isActive
                        ? "bg-[#0F172A] text-white dark:bg-[#B91C1C]"
                        : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded px-1.5 py-0.2 text-[11px] tabular-nums ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-white text-[#475569] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}

              {filteredRfqs.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const allOpen = filteredRfqs.every((r) => expandedIds[r.id]);
                    if (allOpen) {
                      setExpandedIds({});
                    } else {
                      const next: Record<string, boolean> = {};
                      for (const r of filteredRfqs) {
                        next[r.id] = true;
                      }
                      setExpandedIds(next);
                    }
                  }}
                  className="ml-auto inline-flex h-8 items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-[11.5px] font-semibold text-[#475569] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#CBD5E1]"
                >
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      filteredRfqs.every((r) => expandedIds[r.id])
                        ? "rotate-180"
                        : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {filteredRfqs.every((r) => expandedIds[r.id])
                      ? "Collapse All"
                      : "Expand All"}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {filteredRfqs.length === 0 ? (
          <div className="rounded-2xl border border-black/[0.07] bg-white px-6 py-12 text-center shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-white/[0.08] dark:bg-[#0F172A]">
            <p className="text-[14px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {initialRfqs.length === 0
                ? "You have not submitted any RFQs yet."
                : "No RFQs match your current filter."}
            </p>
            <p className="mt-1 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
              {initialRfqs.length === 0
                ? "Use the RFQ form above to submit your first equipment requirement."
                : "Try switching status tabs, clearing search, or selecting All Categories."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRfqs.map((rfq) => {
              const category = CATEGORY_MAP.get(rfq.categoryId as CategoryId);
              const categoryName = category?.name ?? rfq.categoryId;
              const badgeClass =
                STATUS_BADGE_MAP[rfq.status] ?? STATUS_BADGE_MAP.OPEN;
              const statusLabel =
                STATUS_LABEL_MAP[rfq.status] ?? rfq.status;
              const hasQuotes = rfq.quotes.length > 0;
              const isExpanded = Boolean(expandedIds[rfq.id]);
              const latestQuote = rfq.quotes[0] ?? null;
              const awardedRound =
                (rfq.rounds ?? []).find(
                  (r) =>
                    r.status === "AWARDED" ||
                    r.quotes.some((q) => q.status === "ACCEPTED"),
                ) ?? (rfq.status === "AWARDED" ? rfq : null);
              const acceptedQuote =
                awardedRound?.quotes.find((q) => q.status === "ACCEPTED") ??
                null;
              const isAwardedRfq = Boolean(awardedRound && acceptedQuote);

              if (isAwardedRfq && awardedRound && acceptedQuote) {
                const contractTotal =
                  Number(acceptedQuote.unitPrice) * awardedRound.quantity;
                const pdfHref = `/api/buyer/rfqs/${encodeURIComponent(awardedRound.id)}/quotes/${encodeURIComponent(acceptedQuote.id)}/pdf`;

                return (
                  <article
                    key={rfq.id}
                    className="overflow-hidden rounded-2xl border border-[#047857]/25 border-t-[3px] border-t-[#047857] bg-white shadow-[0_4px_20px_rgba(4,120,87,0.07),0_1px_3px_rgba(15,23,42,0.04)] dark:border-emerald-700/40 dark:border-t-emerald-500 dark:bg-[#0F172A]"
                  >
                    {/* Deal Finalized Executive Header */}
                    <div className="flex flex-col justify-between gap-4 border-b border-black/[0.06] bg-gradient-to-r from-[#ECFDF5]/90 via-[#F0FDF4]/60 to-white px-6 py-5 sm:flex-row sm:items-center dark:border-white/[0.07] dark:from-emerald-950/45 dark:via-emerald-950/20 dark:to-[#0F172A]">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#047857] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-2xs dark:bg-emerald-600">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>Deal Finalized</span>
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#047857]/25 bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:border-emerald-700/50 dark:bg-[#0B1120] dark:text-emerald-300">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>Locked &amp; Accepted</span>
                          </span>
                          <span className="font-mono text-[11.5px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                            RFQ #{awardedRound.rfqRef} · Rev {awardedRound.revisionNumber}
                          </span>
                        </div>
                        <h3 className="mt-2 truncate font-display text-[17.5px] font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                          {awardedRound.title}
                        </h3>
                        <p className="mt-0.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                          {categoryName}
                          {rfq.subcategory ? ` · ${rfq.subcategory}` : ""} ·
                          Confirmed on {formatDate(acceptedQuote.updatedAt)}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <a
                          href={`${pdfHref}?view=1`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center rounded-lg border border-black/[0.09] bg-white px-3.5 text-[12.5px] font-semibold text-[#0F172A] shadow-2xs transition-colors hover:border-[#047857] hover:text-[#047857] dark:border-white/[0.1] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
                        >
                          Open PDF
                        </a>
                        <a
                          href={pdfHref}
                          download
                          className="inline-flex h-9 items-center rounded-lg bg-[#047857] px-4 text-[12.5px] font-semibold text-white shadow-xs transition-colors hover:bg-[#065F46]"
                        >
                          Download Official PDF
                        </a>
                      </div>
                    </div>

                    {/* Executive Contract KPI Strip */}
                    <div className="grid grid-cols-2 divide-x divide-y divide-black/[0.06] border-b border-black/[0.06] bg-[#F8FAFC]/60 sm:grid-cols-4 sm:divide-y-0 dark:divide-white/[0.07] dark:border-white/[0.07] dark:bg-[#0B1120]/70">
                      <div className="px-6 py-3.5">
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                          Final Contract Value
                        </p>
                        <p className="mt-1 text-[17px] font-bold tabular-nums text-[#047857] dark:text-emerald-400">
                          {formatCurrencyAmount(
                            contractTotal,
                            acceptedQuote.currency,
                          )}
                        </p>
                      </div>
                      <div className="px-6 py-3.5">
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                          Agreed Unit Price
                        </p>
                        <p className="mt-1 text-[15px] font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                          {formatCurrencyAmount(
                            acceptedQuote.unitPrice,
                            acceptedQuote.currency,
                          )}
                          <span className="text-[12px] font-medium text-[#64748B]">
                            {" "}
                            / {awardedRound.unit}
                          </span>
                        </p>
                      </div>
                      <div className="px-6 py-3.5">
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                          Confirmed Volume
                        </p>
                        <p className="mt-1 text-[15px] font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                          {awardedRound.quantity} {awardedRound.unit}
                        </p>
                      </div>
                      <div className="px-6 py-3.5">
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                          Lead Time &amp; Delivery
                        </p>
                        <p className="mt-1 truncate text-[14px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                          {acceptedQuote.leadTimeDays} days
                          {awardedRound.deliveryLocation
                            ? ` · ${awardedRound.deliveryLocation}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 p-6">
                      {/* Parties: Issued By & Prepared For */}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-black/[0.06] bg-[#F8FAFC]/70 p-4 dark:border-white/[0.07] dark:bg-[#0B1120]">
                          <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                            Issued By (Supplier Desk)
                          </p>
                          <p className="mt-1.5 text-[14px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                            Globalbaba Sourcing Desk
                          </p>
                          <p className="mt-1 font-mono text-[11.5px] text-[#475569] dark:text-[#94A3B8]">
                            Quote Ref: {acceptedQuote.id.slice(-10).toUpperCase()} ·{" "}
                            {acceptedQuote.optionLabel}
                          </p>
                          {acceptedQuote.validUntil && (
                            <p className="mt-0.5 text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                              Rate locked (original validity{" "}
                              {formatDate(acceptedQuote.validUntil)})
                            </p>
                          )}
                        </div>

                        <div className="rounded-xl border border-black/[0.06] bg-[#F8FAFC]/70 p-4 dark:border-white/[0.07] dark:bg-[#0B1120]">
                          <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                            Prepared For (Buyer)
                          </p>
                          <p className="mt-1.5 text-[14px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                            {buyer.buyerProfile?.companyName ||
                              buyer.fullName ||
                              buyer.email}
                          </p>
                          <p className="mt-1 text-[12px] text-[#475569] dark:text-[#94A3B8]">
                            {buyer.email}
                            {buyer.buyerProfile?.gstNumber
                              ? ` · GSTIN: ${buyer.buyerProfile.gstNumber}`
                              : ""}
                          </p>
                          <p className="mt-0.5 text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                            Delivery:{" "}
                            {awardedRound.deliveryLocation || "Not specified"}
                          </p>
                        </div>
                      </div>

                      {/* Official Quotation Line-Item Table */}
                      <div className="overflow-x-auto rounded-xl border border-black/[0.07] dark:border-white/[0.08]">
                        <table className="w-full text-left text-[13px]">
                          <thead className="border-b border-black/[0.06] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:border-white/[0.07] dark:bg-[#0B1120] dark:text-[#94A3B8]">
                            <tr>
                              <th className="px-4 py-2.5">Item &amp; Option</th>
                              <th className="px-4 py-2.5">Quantity</th>
                              <th className="px-4 py-2.5">MOQ</th>
                              <th className="px-4 py-2.5">Lead Time</th>
                              <th className="px-4 py-2.5">Unit Price</th>
                              <th className="px-4 py-2.5 text-right">
                                Contract Total
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="bg-white dark:bg-[#0F172A]">
                              <td className="px-4 py-3.5">
                                <p className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                  {awardedRound.title}
                                </p>
                                <p className="text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                                  {acceptedQuote.optionLabel}
                                </p>
                              </td>
                              <td className="px-4 py-3.5 font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                {awardedRound.quantity} {awardedRound.unit}
                              </td>
                              <td className="px-4 py-3.5 tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                                {acceptedQuote.moq} {awardedRound.unit}
                              </td>
                              <td className="px-4 py-3.5 tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                                {acceptedQuote.leadTimeDays} days
                              </td>
                              <td className="px-4 py-3.5 font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                {formatCurrencyAmount(
                                  acceptedQuote.unitPrice,
                                  acceptedQuote.currency,
                                )}
                              </td>
                              <td className="px-4 py-3.5 text-right text-[14.5px] font-bold tabular-nums text-[#047857] dark:text-emerald-400">
                                {formatCurrencyAmount(
                                  contractTotal,
                                  acceptedQuote.currency,
                                )}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Agreed Terms & Specifications */}
                      {(acceptedQuote.notes || awardedRound.specifications) && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {acceptedQuote.notes && (
                            <div className="rounded-xl border border-black/[0.06] bg-[#F8FAFC]/70 p-3.5 dark:border-white/[0.07] dark:bg-[#0B1120]">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                                Agreed Commercial Terms
                              </p>
                              <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                                {acceptedQuote.notes}
                              </p>
                            </div>
                          )}
                          {awardedRound.specifications && (
                            <div className="rounded-xl border border-black/[0.06] bg-[#F8FAFC]/70 p-3.5 dark:border-white/[0.07] dark:bg-[#0B1120]">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                                Finalized Specifications
                              </p>
                              <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                                {awardedRound.specifications}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Official Deal Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] bg-[#F8FAFC]/70 px-6 py-3 text-[11.5px] text-[#64748B] dark:border-white/[0.07] dark:bg-[#0B1120] dark:text-[#94A3B8]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#047857] dark:text-emerald-400">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          Official B2B Awarded Quotation · Competing options closed
                        </span>
                      </span>
                      <span className="font-mono">
                        Quote #{acceptedQuote.id.slice(-10).toUpperCase()}
                      </span>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={rfq.id}
                  className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_6px_20px_rgba(15,23,42,0.03)] transition-shadow hover:shadow-[0_2px_6px_rgba(15,23,42,0.06),0_10px_26px_rgba(15,23,42,0.04)] dark:border-white/[0.09] dark:bg-[#0F172A]"
                >
                  {/* Compact Dropdown / Dropup Summary Row */}
                  <div
                    className={`flex w-full items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/40 ${
                      isExpanded ? "bg-[#F8FAFC] dark:bg-[#0B1120]/60" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(rfq)}
                      aria-expanded={isExpanded}
                      className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                        >
                          {statusLabel}
                        </span>
                        <span className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8] dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300">
                          Rev{" "}
                          {rfq.rounds?.length
                            ? rfq.rounds[rfq.rounds.length - 1].revisionNumber
                            : rfq.revisionNumber}
                        </span>
                        {rfq.status === "OPEN" && (
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                            Waiting for Globalbaba quote
                          </span>
                        )}
                        {rfq.status === "QUOTED" && (
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#B45309] dark:text-amber-300">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-amber-500"
                            />
                            Action needed: Review Quote
                          </span>
                        )}
                        {rfq.status === "AWARDED" && (
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#047857] dark:text-emerald-400">
                            Deal Locked · Finalized
                          </span>
                        )}
                        <span className="truncate text-[12px] font-medium text-[#475569] dark:text-[#94A3B8]">
                          {categoryName}
                          {rfq.subcategory ? ` · ${rfq.subcategory}` : ""}
                        </span>
                      </div>

                      <h3 className="mt-1.5 truncate font-display text-[15px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {rfq.title}
                      </h3>

                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] tabular-nums text-[#475569] dark:text-[#94A3B8]">
                        <span className="font-semibold text-[#0F172A] dark:text-[#CBD5E1]">
                          {rfq.quantity} {rfq.unit}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Sent {formatDate(rfq.createdAt)}</span>
                      </p>
                    </button>

                    <div className="flex shrink-0 items-center gap-2.5">
                      {hasQuotes && latestQuote ? (
                        <div className="hidden text-right sm:block">
                          <span className="text-[11px] font-semibold text-[#047857] dark:text-emerald-400">
                            {rfq.quotes.length}{" "}
                            {rfq.quotes.length === 1
                              ? "Quotation"
                              : "Quotations"}
                          </span>
                          <p className="mt-0.5 text-[12.5px] font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                            {formatCurrencyAmount(
                              latestQuote.unitPrice,
                              latestQuote.currency,
                            )}{" "}
                            <span className="font-normal text-[#475569] dark:text-[#94A3B8]">
                              / unit
                            </span>
                          </p>
                        </div>
                      ) : (
                        <span className="hidden rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#475569] sm:inline-block dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#94A3B8]">
                          {rfq.status === "OPEN" ? "Pending quote" : rfq.status}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveChatRfq(rfq)}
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
                        {(rfq.sourcingThreads[0]?.unreadBuyerCount ?? 0) > 0 && (
                          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B91C1C] px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:ring-[#0F172A]">
                            {rfq.sourcingThreads[0]?.unreadBuyerCount}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleExpand(rfq)}
                        aria-expanded={isExpanded}
                        className="inline-flex h-8.5 items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-[11.5px] font-semibold text-[#0F172A] transition-all duration-200 ease-out hover:border-[#CBD5E1] active:scale-[0.97] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
                      >
                        <span>{isExpanded ? "Hide" : hasQuotes ? "View Quote" : "Details"}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 text-[#475569] transition-transform duration-200 ${
                            isExpanded
                              ? "rotate-180 text-[#B91C1C] dark:text-[#F87171]"
                              : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>

                  {/* Flat, High-Clarity 2-Column Expanded View (with Revision Blocks when > 1 round) */}
                  {isExpanded && (
                    <div className="border-t border-[#E2E8F0] bg-[#F8FAFC]/60 animate-[gb-slide-up_180ms_ease-out] motion-reduce:animate-none dark:border-[#1E293B] dark:bg-[#0B1120]/40">
                      {(rfq.rounds?.length ?? 1) > 1 ? (
                        (() => {
                          const latestRound =
                            rfq.rounds[rfq.rounds.length - 1];
                          const activeRoundId =
                            selectedRoundByRfq[rfq.id] ?? latestRound.id;
                          const round =
                            rfq.rounds.find((r) => r.id === activeRoundId) ??
                            latestRound;
                          const roundIndex = rfq.rounds.findIndex(
                            (r) => r.id === round.id,
                          );
                          const prevRound =
                            roundIndex > 0
                              ? rfq.rounds[roundIndex - 1]
                              : null;
                          const roundDiffs = prevRound
                            ? getRoundDiffNotes(prevRound, round)
                            : [];
                          const roundHasQuotes = round.quotes.length > 0;

                          return (
                            <div>
                              {/* Clickable Revision Blocks (Rev 1 Rejected, Rev 2 Updated in Green) */}
                              <div className="flex flex-wrap items-stretch gap-2.5 border-b border-black/[0.06] bg-[#F8FAFC]/80 px-5 py-3.5 dark:border-white/[0.07] dark:bg-[#0B1120]/70">
                                {rfq.rounds.map((r, idx) => {
                                  const isLatest =
                                    idx === rfq.rounds.length - 1;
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

                              {/* Archived Revision Read-Only Banner */}
                              {round.id !== latestRound.id && (
                                <div className="border-b border-black/[0.06] bg-[#F1F5F9] px-5 py-2 text-[12px] font-medium text-[#475569] dark:border-white/[0.07] dark:bg-[#1E293B]/60 dark:text-[#94A3B8]">
                                  Viewing archived Rev {round.revisionNumber}
                                  {round.quotes.length > 0 &&
                                  round.quotes.every(
                                    (q) => q.status === "REJECTED",
                                  )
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
                                    What Changed (Rev {prevRound.revisionNumber} → Rev {round.revisionNumber})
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

                              {/* Selected Revision 2-Column View: Distinct Buyer vs Admin Surfaces */}
                              <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-12">
                                {/* LEFT: Buyer Request / Counter-Offer */}
                                <div className="rounded-xl border border-[#BFDBFE]/80 bg-[#EFF6FF]/40 p-4 lg:col-span-4 dark:border-blue-900/50 dark:bg-blue-950/15">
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
                                          ? `${formatCurrencyAmount(round.targetUnitPrice, round.currency)} / unit`
                                          : "Open"}
                                      </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 py-2">
                                      <dt className="shrink-0 text-[#64748B] dark:text-[#94A3B8]">
                                        Delivery
                                      </dt>
                                      <dd className="truncate text-right font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                                        {round.deliveryLocation ||
                                          "Not specified"}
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
                                    <div className="mt-3 border-t border-black/[0.06] pt-3 dark:border-white/[0.07]">
                                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                                        Specifications &amp; Notes
                                      </p>
                                      <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                                        {round.specifications}
                                      </p>
                                    </div>
                                  )}
                                </div>

                                {/* RIGHT: Admin / Globalbaba Quotation */}
                                <div className="rounded-xl border border-[#A7F3D0]/80 bg-[#ECFDF5]/35 p-4 lg:col-span-8 dark:border-emerald-900/50 dark:bg-emerald-950/10">
                                  <div className="flex items-center justify-between gap-2 border-b border-[#A7F3D0]/70 pb-2.5 dark:border-emerald-900/40">
                                    <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#047857] dark:text-emerald-300">
                                      Globalbaba Official Quotation (
                                      {round.quotes.length})
                                    </span>
                                    {roundHasQuotes && (
                                      <span className="text-[11.5px] tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                                        Updated {formatDate(round.updatedAt)}
                                      </span>
                                    )}
                                  </div>

                                  {roundHasQuotes ? (
                                    <div className="mt-3.5 space-y-4">
                                      {round.quotes.map((quote) => {
                                        const isExpired = Boolean(
                                          quote.validUntil &&
                                            new Date(
                                              quote.validUntil,
                                            ).getTime() < nowMs,
                                        );
                                        const estTotal =
                                          Number(quote.unitPrice) *
                                          round.quantity;
                                        const pdfDownloadHref = `/api/buyer/rfqs/${encodeURIComponent(round.id)}/quotes/${encodeURIComponent(quote.id)}/pdf`;

                                        return (
                                          <div
                                            key={quote.id}
                                            className="rounded-xl border border-black/[0.07] bg-white p-4 dark:border-white/[0.08] dark:bg-[#0B1120]/50"
                                          >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                              <div className="flex flex-wrap items-center gap-2">
                                                <h5 className="text-[14.5px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                                                  {quote.optionLabel}
                                                </h5>
                                                <span
                                                  className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${
                                                    QUOTE_STATUS_BADGE[
                                                      quote.status
                                                    ] ??
                                                    QUOTE_STATUS_BADGE.SUBMITTED
                                                  }`}
                                                >
                                                  {quote.status === "ACCEPTED"
                                                    ? "Accepted · Awarded"
                                                    : quote.status ===
                                                        "REJECTED"
                                                      ? "Rejected"
                                                      : quote.status}
                                                </span>
                                              </div>

                                              {quote.validUntil && (
                                                <span
                                                  className={`text-[11.5px] font-medium tabular-nums ${
                                                    isExpired
                                                      ? "font-semibold text-[#B91C1C] dark:text-red-400"
                                                      : "text-[#64748B] dark:text-[#94A3B8]"
                                                  }`}
                                                >
                                                  {isExpired
                                                    ? `Expired ${formatDate(quote.validUntil)}`
                                                    : `Valid until ${formatDate(quote.validUntil)}`}
                                                </span>
                                              )}
                                            </div>

                                            <dl className="mt-3 grid grid-cols-2 gap-4 rounded-lg bg-[#F8FAFC] px-4 py-3 sm:grid-cols-4 dark:bg-[#0F172A]">
                                              <div>
                                                <dt className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                                                  Unit Price
                                                </dt>
                                                <dd className="mt-0.5 text-[14px] font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                                  {formatCurrencyAmount(
                                                    quote.unitPrice,
                                                    quote.currency,
                                                  )}
                                                </dd>
                                              </div>
                                              <div>
                                                <dt className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                                                  Total ({round.quantity}{" "}
                                                  {round.unit})
                                                </dt>
                                                <dd className="mt-0.5 text-[14px] font-bold tabular-nums text-[#B91C1C] dark:text-[#F87171]">
                                                  {formatCurrencyAmount(
                                                    estTotal,
                                                    quote.currency,
                                                  )}
                                                </dd>
                                              </div>
                                              <div>
                                                <dt className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                                                  MOQ
                                                </dt>
                                                <dd className="mt-0.5 text-[13.5px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                                  {quote.moq} {round.unit}
                                                </dd>
                                              </div>
                                              <div>
                                                <dt className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                                                  Lead Time
                                                </dt>
                                                <dd className="mt-0.5 text-[13.5px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                                  {quote.leadTimeDays} days
                                                </dd>
                                              </div>
                                            </dl>

                                            {quote.notes && (
                                              <p className="mt-2.5 whitespace-pre-line text-[12.5px] leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                                                <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                                  Terms:{" "}
                                                </strong>
                                                {quote.notes}
                                              </p>
                                            )}

                                            <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  setActiveQuotePreview({
                                                    rfq: {
                                                      ...rfq,
                                                      ...(round as BuyerRfqRoundRecord),
                                                    },
                                                    quote,
                                                  })
                                                }
                                                className="inline-flex h-8.5 items-center rounded-lg border border-black/[0.08] bg-white px-3.5 text-[12px] font-semibold text-[#0F172A] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] dark:border-white/[0.09] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
                                              >
                                                Preview
                                              </button>

                                              <a
                                                href={pdfDownloadHref}
                                                download
                                                className="inline-flex h-8.5 items-center rounded-lg bg-[#B91C1C] px-4 text-[12px] font-semibold text-white transition-colors hover:bg-[#991B1B]"
                                              >
                                                Download PDF
                                              </a>
                                            </div>

                                            <BuyerQuoteDecisionControls
                                              rfqId={round.id}
                                              rfqStatus={round.status}
                                              quote={quote}
                                              isExpired={isExpired}
                                            />
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <div className="mt-3.5 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center dark:border-[#334155] dark:bg-[#0B1120]">
                                      <p className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                        {round.status === "OPEN"
                                          ? "Awaiting quotation from Globalbaba Sourcing Desk"
                                          : `Round is marked ${round.status}`}
                                      </p>
                                      <p className="mt-1 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                                        {round.status === "OPEN"
                                          ? "You will be notified by email once our team prepares your revised quotation."
                                          : "No quotation was attached to this round."}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-[#1E293B]">
                        {/* LEFT: Your Request */}
                        <div className="p-5 lg:col-span-4">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                              Your Request
                            </h4>
                            <span className="font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                              #{rfq.rfqRef} · Rev {rfq.revisionNumber}
                            </span>
                          </div>

                          <dl className="mt-3.5 divide-y divide-[#E2E8F0]/80 text-[13px] dark:divide-[#1E293B]">
                            <div className="flex items-center justify-between py-2">
                              <dt className="text-[#64748B] dark:text-[#94A3B8]">
                                Quantity
                              </dt>
                              <dd className="font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                {rfq.quantity} {rfq.unit}
                              </dd>
                            </div>
                            <div className="flex items-center justify-between py-2">
                              <dt className="text-[#64748B] dark:text-[#94A3B8]">
                                Target Price
                              </dt>
                              <dd className="font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                {rfq.targetUnitPrice
                                  ? `${formatCurrencyAmount(rfq.targetUnitPrice, rfq.currency)} / unit`
                                  : "Open"}
                              </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3 py-2">
                              <dt className="shrink-0 text-[#64748B] dark:text-[#94A3B8]">
                                Delivery
                              </dt>
                              <dd className="truncate text-right font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                                {rfq.deliveryLocation || "Not specified"}
                              </dd>
                            </div>
                            <div className="flex items-center justify-between py-2">
                              <dt className="text-[#64748B] dark:text-[#94A3B8]">
                                Needed By
                              </dt>
                              <dd className="font-medium tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                {rfq.expiresAt
                                  ? formatDate(rfq.expiresAt)
                                  : "Flexible"}
                              </dd>
                            </div>
                          </dl>

                          {rfq.specifications && (
                            <div className="mt-3 border-t border-[#E2E8F0]/80 pt-3 dark:border-[#1E293B]">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                                Specifications
                              </p>
                              <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                                {rfq.specifications}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* RIGHT: Quotations from Globalbaba */}
                        <div className="bg-white p-5 lg:col-span-8 dark:bg-[#0F172A]">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-[11.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                              Quotation from Globalbaba ({rfq.quotes.length})
                            </h4>
                            {hasQuotes && (
                              <span className="text-[11.5px] tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                                Updated {formatDate(rfq.updatedAt)}
                              </span>
                            )}
                          </div>

                          {hasQuotes ? (
                            <div className="mt-3.5 space-y-4">
                              {rfq.quotes.map((quote) => {
                                const isExpired = Boolean(
                                  quote.validUntil &&
                                    new Date(quote.validUntil).getTime() < nowMs,
                                );
                                const estTotal =
                                  Number(quote.unitPrice) * rfq.quantity;
                                const pdfDownloadHref = `/api/buyer/rfqs/${encodeURIComponent(rfq.id)}/quotes/${encodeURIComponent(quote.id)}/pdf`;

                                let priceVsTargetText: string | null = null;
                                if (
                                  rfq.targetUnitPrice &&
                                  rfq.currency === quote.currency
                                ) {
                                  const diff =
                                    Number(quote.unitPrice) -
                                    Number(rfq.targetUnitPrice);
                                  if (Math.abs(diff) < 0.01) {
                                    priceVsTargetText = "Matches your target";
                                  } else if (diff < 0) {
                                    priceVsTargetText = `${formatCurrencyAmount(Math.abs(diff), quote.currency)} below target`;
                                  } else {
                                    priceVsTargetText = `+${formatCurrencyAmount(diff, quote.currency)} vs target`;
                                  }
                                }

                                return (
                                  <div
                                    key={quote.id}
                                    className="rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#0B1120]/50"
                                  >
                                    {/* Quote Title + Status + Expiry */}
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <h5 className="text-[14.5px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                                          {quote.optionLabel}
                                        </h5>
                                        <span
                                          className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${
                                            QUOTE_STATUS_BADGE[quote.status] ??
                                            QUOTE_STATUS_BADGE.SUBMITTED
                                          }`}
                                        >
                                          {quote.status === "ACCEPTED"
                                            ? "Accepted · Awarded"
                                            : quote.status === "REJECTED"
                                              ? "Rejected"
                                              : quote.status}
                                        </span>
                                        {priceVsTargetText && (
                                          <span className="text-[11.5px] font-semibold text-[#047857] dark:text-emerald-400">
                                            · {priceVsTargetText}
                                          </span>
                                        )}
                                      </div>

                                      {quote.validUntil && (
                                        <span
                                          className={`text-[11.5px] font-medium tabular-nums ${
                                            isExpired
                                              ? "font-semibold text-[#B91C1C] dark:text-red-400"
                                              : "text-[#64748B] dark:text-[#94A3B8]"
                                          }`}
                                        >
                                          {isExpired
                                            ? `Expired ${formatDate(quote.validUntil)}`
                                            : `Valid until ${formatDate(quote.validUntil)}`}
                                        </span>
                                      )}
                                    </div>

                                    {/* Clean 4-Metric Strip (No nested boxes) */}
                                    <dl className="mt-3 grid grid-cols-2 gap-4 rounded-lg bg-[#F8FAFC] px-4 py-3 sm:grid-cols-4 dark:bg-[#0F172A]">
                                      <div>
                                        <dt className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                                          Unit Price
                                        </dt>
                                        <dd className="mt-0.5 text-[14px] font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                          {formatCurrencyAmount(
                                            quote.unitPrice,
                                            quote.currency,
                                          )}
                                        </dd>
                                      </div>

                                      <div>
                                        <dt className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                                          Total ({rfq.quantity} {rfq.unit})
                                        </dt>
                                        <dd className="mt-0.5 text-[14px] font-bold tabular-nums text-[#B91C1C] dark:text-[#F87171]">
                                          {formatCurrencyAmount(
                                            estTotal,
                                            quote.currency,
                                          )}
                                        </dd>
                                      </div>

                                      <div>
                                        <dt className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                                          MOQ
                                        </dt>
                                        <dd className="mt-0.5 text-[13.5px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                          {quote.moq} {rfq.unit}
                                        </dd>
                                      </div>

                                      <div>
                                        <dt className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                                          Lead Time
                                        </dt>
                                        <dd className="mt-0.5 text-[13.5px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                                          {quote.leadTimeDays} days
                                        </dd>
                                      </div>
                                    </dl>

                                    {quote.notes && (
                                      <p className="mt-2.5 whitespace-pre-line text-[12.5px] leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                                        <strong className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                          Terms:{" "}
                                        </strong>
                                        {quote.notes}
                                      </p>
                                    )}

                                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setActiveQuotePreview({ rfq, quote })
                                        }
                                        className="inline-flex h-8.5 items-center rounded-lg border border-black/[0.08] bg-white px-3.5 text-[12px] font-semibold text-[#0F172A] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C] dark:border-white/[0.09] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
                                      >
                                        Preview
                                      </button>

                                      <a
                                        href={pdfDownloadHref}
                                        download
                                        className="inline-flex h-8.5 items-center rounded-lg bg-[#B91C1C] px-4 text-[12px] font-semibold text-white transition-colors hover:bg-[#991B1B]"
                                      >
                                        Download PDF
                                      </a>
                                    </div>

                                    <BuyerQuoteDecisionControls
                                      rfqId={rfq.id}
                                      rfqStatus={rfq.status}
                                      quote={quote}
                                      isExpired={isExpired}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="mt-3.5 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center dark:border-[#334155] dark:bg-[#0B1120]">
                              <p className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                                {rfq.status === "OPEN"
                                  ? "Awaiting quotation from Globalbaba Sourcing Desk"
                                  : `RFQ is marked ${rfq.status}`}
                              </p>
                              <p className="mt-1 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                                {rfq.status === "OPEN"
                                  ? "You will be notified by email once our team prepares your quotation."
                                  : "No quotation was attached to this request."}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Per-RFQ Slide-Over Direct Chat Drawer */}
      {activeChatRfq && (
        <BuyerRfqChatDrawer
          rfq={activeChatRfq}
          onClose={() => setActiveChatRfq(null)}
        />
      )}

      {/* In-App Quotation Preview Modal */}
      {activeQuotePreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quotation-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-[2px]"
          onClick={() => setActiveQuotePreview(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white shadow-2xl animate-[gb-slide-up_180ms_ease-out] motion-reduce:animate-none dark:border-[#334155] dark:bg-[#0F172A]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4 dark:border-[#1E293B] dark:bg-[#0B1120]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#047857] dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    <span>Official Quotation</span>
                  </span>
                  <span className="font-mono text-[11.5px] text-[#475569] dark:text-[#94A3B8]">
                    Ref: {activeQuotePreview.quote.id.slice(-10).toUpperCase()}
                  </span>
                </div>
                <h2
                  id="quotation-modal-title"
                  className="mt-1.5 font-display text-[18px] font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  {activeQuotePreview.quote.optionLabel}
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                  Issued by Globalbaba Sourcing Desk · Updated{" "}
                  {formatDate(activeQuotePreview.quote.updatedAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveQuotePreview(null)}
                aria-label="Close quotation preview"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] transition-colors hover:text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-5 p-6">
              {/* Side-by-Side Comparison: What Buyer Requested vs Admin Quotation */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-[#1E293B] dark:bg-[#0B1120]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                    1. Your Sent RFQ Request
                  </p>
                  <p className="mt-1 text-[13.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {activeQuotePreview.rfq.title}
                  </p>
                  <p className="mt-1 text-[12px] text-[#475569] dark:text-[#94A3B8]">
                    Qty: {activeQuotePreview.rfq.quantity}{" "}
                    {activeQuotePreview.rfq.unit} · Your Target:{" "}
                    {activeQuotePreview.rfq.targetUnitPrice
                      ? formatCurrencyAmount(
                          activeQuotePreview.rfq.targetUnitPrice,
                          activeQuotePreview.rfq.currency,
                        )
                      : "Open"}
                  </p>
                  {activeQuotePreview.rfq.deliveryLocation && (
                    <p className="mt-0.5 text-[12px] text-[#475569] dark:text-[#94A3B8]">
                      Delivery: {activeQuotePreview.rfq.deliveryLocation}
                    </p>
                  )}
                  {activeQuotePreview.rfq.specifications && (
                    <p className="mt-2 border-t border-[#E2E8F0] pt-2 text-[11.5px] leading-relaxed text-[#475569] dark:border-[#1E293B] dark:text-[#CBD5E1]">
                      {activeQuotePreview.rfq.specifications}
                    </p>
                  )}
                </div>

                <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5]/45 p-3.5 dark:border-emerald-800/50 dark:bg-emerald-950/20">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#047857] dark:text-emerald-400">
                    2. Prepared For (Buyer Account)
                  </p>
                  <p className="mt-1 text-[13.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {buyer.buyerProfile?.companyName ||
                      buyer.fullName ||
                      buyer.email}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#475569] dark:text-[#94A3B8]">
                    {buyer.email}
                    {buyer.phone ? ` · ${buyer.phone}` : ""}
                  </p>
                  {buyer.buyerProfile?.gstNumber && (
                    <p className="mt-1 font-mono text-[11.5px] text-[#0F172A] dark:text-[#CBD5E1]">
                      GSTIN: {buyer.buyerProfile.gstNumber}
                    </p>
                  )}
                </div>
              </div>

              {/* Pricing Breakdown Table */}
              <div className="overflow-hidden rounded-lg border border-[#E2E8F0] dark:border-[#1E293B]">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11.5px] font-semibold uppercase tracking-wide text-[#475569] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#94A3B8]">
                    <tr>
                      <th className="px-4 py-2.5">Quantity</th>
                      <th className="px-4 py-2.5">MOQ</th>
                      <th className="px-4 py-2.5">Lead Time</th>
                      <th className="px-4 py-2.5">Unit Price</th>
                      <th className="px-4 py-2.5 text-right">Est. Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-white dark:bg-[#0F172A]">
                      <td className="px-4 py-3 tabular-nums font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {activeQuotePreview.rfq.quantity}{" "}
                        {activeQuotePreview.rfq.unit}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                        {activeQuotePreview.quote.moq}{" "}
                        {activeQuotePreview.rfq.unit}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                        {activeQuotePreview.quote.leadTimeDays} days
                      </td>
                      <td className="px-4 py-3 tabular-nums font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {formatCurrencyAmount(
                          activeQuotePreview.quote.unitPrice,
                          activeQuotePreview.quote.currency,
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[14px] font-bold text-[#B91C1C] dark:text-[#F87171]">
                        {formatCurrencyAmount(
                          Number(activeQuotePreview.quote.unitPrice) *
                            activeQuotePreview.rfq.quantity,
                          activeQuotePreview.quote.currency,
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {activeQuotePreview.quote.validUntil && (
                <p className="text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                  Quotation valid until{" "}
                  <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                    {formatDate(activeQuotePreview.quote.validUntil)}
                  </strong>
                  .
                </p>
              )}

              {activeQuotePreview.quote.notes && (
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-[#1E293B] dark:bg-[#0B1120]">
                  <p className="text-[11.5px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                    Commercial Terms &amp; Notes
                  </p>
                  <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-[#0F172A] dark:text-[#CBD5E1]">
                    {activeQuotePreview.quote.notes}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3.5 dark:border-[#1E293B] dark:bg-[#0B1120]">
              <a
                href={`/api/buyer/rfqs/${encodeURIComponent(activeQuotePreview.rfq.id)}/quotes/${encodeURIComponent(activeQuotePreview.quote.id)}/pdf?view=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center rounded-lg border border-black/[0.08] bg-white px-3.5 text-[12.5px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:border-white/[0.1] dark:bg-[#1E293B] dark:text-[#E2E8F0]"
              >
                Open PDF in Tab
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveQuotePreview(null)}
                  className="inline-flex h-9 items-center rounded-lg border border-black/[0.08] bg-white px-3.5 text-[12.5px] font-semibold text-[#475569] hover:text-[#0F172A] dark:border-white/[0.1] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
                >
                  Close
                </button>
                <a
                  href={`/api/buyer/rfqs/${encodeURIComponent(activeQuotePreview.rfq.id)}/quotes/${encodeURIComponent(activeQuotePreview.quote.id)}/pdf`}
                  download
                  className="inline-flex h-9 items-center rounded-lg bg-[#B91C1C] px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#991B1B]"
                >
                  Download PDF
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
