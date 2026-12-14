"use server";

import { revalidatePath } from "next/cache";
import { syncBuyerUserFromAuth } from "@/lib/auth";
import {
  parseBuyerProfileUpdate,
  updateBuyerProfileRecord,
} from "@/lib/buyer-profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface BuyerProfileActionState {
  status: "idle" | "error" | "success";
  message?: string;
  submittedAt?: number;
}

/**
 * Updates the authenticated buyer's public.users and public.buyer_profiles rows in Supabase Postgres.
 */
export async function updateBuyerProfileAction(
  _prevState: BuyerProfileActionState,
  formData: FormData,
): Promise<BuyerProfileActionState> {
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

  const parsed = parseBuyerProfileUpdate(
    {
      fullName: String(formData.get("fullName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      companyName: String(formData.get("companyName") ?? ""),
      businessType: String(formData.get("businessType") ?? ""),
      gstNumber: String(formData.get("gstNumber") ?? ""),
      taxId: String(formData.get("taxId") ?? ""),
      interestedCategories: formData
        .getAll("interestedCategories")
        .map((entry) => String(entry)),
    },
    { requireCoreFields: true },
  );

  if (!parsed.ok) {
    return {
      status: "error",
      message: parsed.error,
      submittedAt: Date.now(),
    };
  }

  let result = await updateBuyerProfileRecord(authUser.id, parsed.data);

  if (!result.ok && result.status === 404) {
    try {
      await syncBuyerUserFromAuth(authUser, {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone ?? null,
        companyName: parsed.data.companyName,
        businessType: parsed.data.businessType,
      });
      result = await updateBuyerProfileRecord(authUser.id, parsed.data);
    } catch {
      // Keep original 404/error response if sync fails.
    }
  }

  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      submittedAt: Date.now(),
    };
  }

  // Keep Supabase auth user_metadata aligned (non-fatal if metadata sync fails).
  try {
    await supabase.auth.updateUser({
      data: {
        full_name: parsed.data.fullName,
        company_name: parsed.data.companyName,
        business_type: parsed.data.businessType,
        phone: parsed.data.phone ?? "",
      },
    });
  } catch {
    // Non-fatal: Prisma public.users and public.buyer_profiles are already updated.
  }

  revalidatePath("/buyer/profile");
  revalidatePath("/buyer");
  revalidatePath("/", "layout");

  return {
    status: "success",
    message: "Company & buyer profile updated successfully.",
    submittedAt: Date.now(),
  };
}
