"use server";

import { revalidatePath } from "next/cache";
import { syncBuyerUserFromAuth } from "@/lib/auth";
import { createBuyerRfq, parseCreateRfqInput } from "@/lib/buyer-rfqs";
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

  return {
    status: "success",
    message:
      "RFQ submitted! Our Globalbaba Sourcing Desk will review your requirements and reach out with quotes.",
    submittedAt: Date.now(),
  };
}
