"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  clearAdminSessionCookie,
  getAdminSession,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import {
  parseAdminQuoteInput,
  replyAdminSourcingThread,
  updateRfqStatusByAdmin,
  upsertRfqQuoteByAdmin,
} from "@/lib/admin-rfqs";

export interface AdminActionState {
  status: "idle" | "error" | "success";
  message?: string;
  updatedRfqId?: string;
  submittedAt?: number;
}

export async function adminSignInAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return {
      status: "error",
      message: "Please enter both admin email and password.",
    };
  }

  if (!verifyAdminCredentials(email, password)) {
    return {
      status: "error",
      message: "Invalid admin credentials.",
    };
  }

  await setAdminSessionCookie(email);
  redirect("/admin");
}

export async function adminSignOutAction(): Promise<void> {
  await clearAdminSessionCookie();
  redirect("/admin/login");
}

export async function updateAdminRfqStatusAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const session = await getAdminSession();
  if (!session) {
    return {
      status: "error",
      message: "Admin session expired. Please sign in again.",
      submittedAt: Date.now(),
    };
  }

  const rfqId = String(formData.get("rfqId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();

  const result = await updateRfqStatusByAdmin(rfqId, status);
  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      updatedRfqId: rfqId,
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/buyer/rfqs");
  revalidatePath("/buyer");

  return {
    status: "success",
    message: `Status updated to ${result.status}.`,
    updatedRfqId: rfqId,
    submittedAt: Date.now(),
  };
}

/**
 * Server Action to create or update a quotation for an existing buyer RFQ and auto-set status to QUOTED.
 */
export async function saveAdminRfqQuoteAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const session = await getAdminSession();
  if (!session) {
    return {
      status: "error",
      message: "Admin session expired. Please sign in again.",
      submittedAt: Date.now(),
    };
  }

  const rfqId = String(formData.get("rfqId") ?? "").trim();

  const parsed = parseAdminQuoteInput({
    rfqId,
    quoteId: String(formData.get("quoteId") ?? ""),
    optionLabel: String(formData.get("optionLabel") ?? ""),
    internalVendorCode: String(formData.get("internalVendorCode") ?? ""),
    unitPrice: String(formData.get("unitPrice") ?? ""),
    currency: String(formData.get("currency") ?? "INR"),
    moq: String(formData.get("moq") ?? "1"),
    leadTimeDays: String(formData.get("leadTimeDays") ?? ""),
    validUntil: String(formData.get("validUntil") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  });

  if (!parsed.ok) {
    return {
      status: "error",
      message: parsed.error,
      updatedRfqId: rfqId,
      submittedAt: Date.now(),
    };
  }

  const result = await upsertRfqQuoteByAdmin(parsed.data);
  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      updatedRfqId: rfqId,
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/buyer/rfqs");
  revalidatePath("/buyer");

  const emailNote = result.emailSent
    ? " Buyer notified via email."
    : " (Buyer email skipped: SMTP not configured.)";

  return {
    status: "success",
    message: result.isUpdate
      ? `Updated quotation sent and RFQ status set to ${result.rfqStatus}.${emailNote}`
      : `Quotation sent and RFQ status automatically set to ${result.rfqStatus}.${emailNote}`,
    updatedRfqId: rfqId,
    submittedAt: Date.now(),
  };
}

/**
 * Server Action: Admin replies to an RFQ's Globalbaba Sourcing Desk thread.
 */
export async function replyAdminSourcingThreadAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const session = await getAdminSession();
  if (!session) {
    return {
      status: "error",
      message: "Admin session expired. Please sign in again.",
      submittedAt: Date.now(),
    };
  }

  const rfqId = String(formData.get("rfqId") ?? "").trim();
  const body = String(formData.get("body") ?? "");
  const result = await replyAdminSourcingThread(rfqId, body);

  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      updatedRfqId: rfqId,
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/admin");
  revalidatePath("/buyer/rfqs");
  revalidatePath("/buyer");

  return {
    status: "success",
    message: "Sourcing Desk reply sent to buyer.",
    updatedRfqId: rfqId,
    submittedAt: Date.now(),
  };
}
