"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { syncBuyerUserFromAuth } from "@/lib/auth";
import {
  acceptBuyerQuote,
  createBuyerRfq,
  createNegotiationRevisionRfq,
  markBuyerThreadRead,
  parseCreateRfqInput,
  rejectAndNegotiateBuyerQuote,
  rejectBuyerDeal,
  sendBuyerRfqChatMessage,
  sendBuyerSourcingMessage,
} from "@/lib/buyer-rfqs";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface BuyerRfqActionState {
  status: "idle" | "error" | "success";
  message?: string;
  submittedAt?: number;
}

/**
 * Server Action to submit a new buyer RFQ into public.rfqs.
 */
export async function createBuyerRfqAction(
  _prevState: BuyerRfqActionState,
  formData: FormData,
): Promise<BuyerRfqActionState> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      status: "error",
      message: "Supabase is not configured.",
      submittedAt: Date.now(),
    };
  }

  const {
    data: { user: authUser },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !authUser) {
    return {
      status: "error",
      message: "Your session has expired. Please sign in again.",
      submittedAt: Date.now(),
    };
  }

  const parsed = parseCreateRfqInput({
    title: String(formData.get("title") ?? ""),
    categoryId: String(formData.get("categoryId") ?? ""),
    subcategory: String(formData.get("subcategory") ?? ""),
    quantity: String(formData.get("quantity") ?? ""),
    unit: String(formData.get("unit") ?? "Pieces"),
    targetUnitPrice: String(formData.get("targetUnitPrice") ?? ""),
    currency: String(formData.get("currency") ?? "INR"),
    specifications: String(formData.get("specifications") ?? ""),
    deliveryLocation: String(formData.get("deliveryLocation") ?? ""),
    expiresAt: String(formData.get("expiresAt") ?? ""),
  });

  if (!parsed.ok) {
    return {
      status: "error",
      message: parsed.error,
      submittedAt: Date.now(),
    };
  }

  let result = await createBuyerRfq(authUser.id, parsed.data);

  if (!result.ok && result.status === 404) {
    try {
      await syncBuyerUserFromAuth(authUser);
      result = await createBuyerRfq(authUser.id, parsed.data);
    } catch {
      // Preserve error below.
    }
  }

  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/buyer/rfqs");
  revalidatePath("/buyer");
  revalidatePath("/admin");

  return {
    status: "success",
    message:
      "RFQ submitted! Our Globalbaba Sourcing Desk will review your requirements and reach out with quotes.",
    submittedAt: Date.now(),
  };
}

async function getAuthenticatedBuyerId(): Promise<
  { ok: true; userId: string } | { ok: false; error: string }
> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }
  const {
    data: { user: authUser },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !authUser) {
    return {
      ok: false,
      error: "Your session has expired. Please sign in again.",
    };
  }
  return { ok: true, userId: authUser.id };
}

function revalidateRfqPaths() {
  revalidatePath("/buyer/rfqs");
  revalidatePath("/buyer");
  revalidatePath("/admin");
}

/**
 * Server Action: Buyer accepts an active, non-expired quotation (sets RFQ status to AWARDED).
 */
export async function acceptBuyerQuoteAction(
  _prevState: BuyerRfqActionState,
  formData: FormData,
): Promise<BuyerRfqActionState> {
  const auth = await getAuthenticatedBuyerId();
  if (!auth.ok) {
    return { status: "error", message: auth.error, submittedAt: Date.now() };
  }

  const rfqId = String(formData.get("rfqId") ?? "").trim();
  const quoteId = String(formData.get("quoteId") ?? "").trim();
  const result = await acceptBuyerQuote(auth.userId, rfqId, quoteId);

  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      submittedAt: Date.now(),
    };
  }

  revalidateRfqPaths();
  return {
    status: "success",
    message: "Quotation accepted! Your RFQ is now marked AWARDED.",
    submittedAt: Date.now(),
  };
}

/**
 * Server Action: Buyer rejects a quotation outright and closes the RFQ deal (sets RFQ status to CLOSED).
 */
export async function rejectBuyerDealAction(
  _prevState: BuyerRfqActionState,
  formData: FormData,
): Promise<BuyerRfqActionState> {
  const auth = await getAuthenticatedBuyerId();
  if (!auth.ok) {
    return { status: "error", message: auth.error, submittedAt: Date.now() };
  }

  const rfqId = String(formData.get("rfqId") ?? "").trim();
  const quoteId = String(formData.get("quoteId") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim() || null;

  const result = await rejectBuyerDeal(auth.userId, {
    rfqId,
    quoteId,
    reason,
  });

  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      submittedAt: Date.now(),
    };
  }

  revalidateRfqPaths();
  return {
    status: "success",
    message: "Quotation rejected and RFQ closed.",
    submittedAt: Date.now(),
  };
}

/**
 * Server Action: Buyer rejects an active quote and submits a negotiation / revision request.
 */
export async function rejectAndNegotiateQuoteAction(
  _prevState: BuyerRfqActionState,
  formData: FormData,
): Promise<BuyerRfqActionState> {
  const auth = await getAuthenticatedBuyerId();
  if (!auth.ok) {
    return { status: "error", message: auth.error, submittedAt: Date.now() };
  }

  const rfqId = String(formData.get("rfqId") ?? "").trim();
  const quoteId = String(formData.get("quoteId") ?? "").trim() || null;
  const message = String(formData.get("message") ?? "");

  const result = await rejectAndNegotiateBuyerQuote(auth.userId, {
    rfqId,
    quoteId,
    message,
  });

  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      submittedAt: Date.now(),
    };
  }

  revalidateRfqPaths();
  return {
    status: "success",
    message:
      "Revision request sent to Globalbaba Sourcing Desk. We will notify you once an updated quotation is ready.",
    submittedAt: Date.now(),
  };
}

/**
 * Server Action: Buyer sends a follow-up message in an existing SourcingThread.
 */
export async function sendBuyerThreadMessageAction(
  _prevState: BuyerRfqActionState,
  formData: FormData,
): Promise<BuyerRfqActionState> {
  const auth = await getAuthenticatedBuyerId();
  if (!auth.ok) {
    return { status: "error", message: auth.error, submittedAt: Date.now() };
  }

  const threadId = String(formData.get("threadId") ?? "").trim();
  const body = String(formData.get("body") ?? "");
  const result = await sendBuyerSourcingMessage(auth.userId, threadId, body);

  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      submittedAt: Date.now(),
    };
  }

  revalidateRfqPaths();
  return {
    status: "success",
    message: "Message sent to Globalbaba Sourcing Desk.",
    submittedAt: Date.now(),
  };
}

/**
 * Server Action: Marks a buyer's SourcingThread as read (resets unreadBuyerCount = 0).
 */
export async function markBuyerThreadReadAction(
  threadId: string,
): Promise<{ ok: boolean }> {
  const auth = await getAuthenticatedBuyerId();
  if (!auth.ok) {
    return { ok: false };
  }

  const result = await markBuyerThreadRead(auth.userId, threadId);
  if (!result.ok) {
    return { ok: false };
  }

  revalidatePath("/buyer/rfqs");
  revalidatePath("/buyer");
  return { ok: true };
}

/**
 * Server Action: Submits a structured Negotiated Revision RFQ (Rev N+1),
 * marks the old quote REJECTED, marks the old RFQ CLOSED, and redirects to /buyer/rfqs.
 */
export async function createNegotiationRevisionRfqAction(
  _prevState: BuyerRfqActionState,
  formData: FormData,
): Promise<BuyerRfqActionState> {
  const auth = await getAuthenticatedBuyerId();
  if (!auth.ok) {
    return { status: "error", message: auth.error, submittedAt: Date.now() };
  }

  const rfqId = String(formData.get("rfqId") ?? "").trim();
  const quoteId = String(formData.get("quoteId") ?? "").trim() || null;
  const title = String(formData.get("title") ?? "").trim() || null;

  const rawQty = Number(String(formData.get("quantity") ?? "").trim());
  if (!Number.isInteger(rawQty) || rawQty < 1 || rawQty > 1_000_000) {
    return {
      status: "error",
      message: "Quantity must be a whole number between 1 and 1,000,000.",
      submittedAt: Date.now(),
    };
  }

  const rawPrice = String(formData.get("targetUnitPrice") ?? "").trim();
  let targetUnitPrice: string | null = null;
  if (rawPrice) {
    const parsedPrice = Number(rawPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return {
        status: "error",
        message: "Target unit price must be a positive number.",
        submittedAt: Date.now(),
      };
    }
    targetUnitPrice = parsedPrice.toFixed(2);
  }

  const currency = (
    String(formData.get("currency") ?? "INR")
      .trim()
      .toUpperCase() || "INR"
  ).slice(0, 8);
  const deliveryLocation =
    String(formData.get("deliveryLocation") ?? "")
      .trim()
      .slice(0, 200) || null;
  const specifications =
    String(formData.get("specifications") ?? "").trim() || null;
  const reason = String(formData.get("reason") ?? "").trim() || null;

  let expiresAt: Date | null = null;
  const rawExpires = String(formData.get("expiresAt") ?? "").trim();
  if (rawExpires) {
    const parsedDate = new Date(rawExpires);
    if (Number.isNaN(parsedDate.getTime())) {
      return {
        status: "error",
        message: "Please enter a valid quote deadline date.",
        submittedAt: Date.now(),
      };
    }
    expiresAt = parsedDate;
  }

  const result = await createNegotiationRevisionRfq(auth.userId, {
    rfqId,
    quoteId,
    title,
    quantity: rawQty,
    targetUnitPrice,
    currency,
    deliveryLocation,
    expiresAt,
    specifications,
    reason,
  });

  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      submittedAt: Date.now(),
    };
  }

  revalidateRfqPaths();
  const rootId = result.data.newRfq.parentRfqId ?? result.data.newRfq.id;
  redirect(`/buyer/rfqs?rfq=${encodeURIComponent(rootId)}`);
}

/**
 * Server Action: Buyer sends a direct message on a specific RFQ's chat drawer.
 */
export async function sendBuyerRfqChatMessageAction(
  _prevState: BuyerRfqActionState,
  formData: FormData,
): Promise<BuyerRfqActionState> {
  const auth = await getAuthenticatedBuyerId();
  if (!auth.ok) {
    return { status: "error", message: auth.error, submittedAt: Date.now() };
  }

  const rfqId = String(formData.get("rfqId") ?? "").trim();
  const body = String(formData.get("body") ?? "");
  const result = await sendBuyerRfqChatMessage(auth.userId, rfqId, body);

  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      submittedAt: Date.now(),
    };
  }

  revalidateRfqPaths();
  return {
    status: "success",
    message: "Message sent to Globalbaba Sourcing Desk.",
    submittedAt: Date.now(),
  };
}
