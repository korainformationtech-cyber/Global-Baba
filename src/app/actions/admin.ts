"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  clearAdminSessionCookie,
  getAdminSession,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import { updateRfqStatusByAdmin } from "@/lib/admin-rfqs";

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

  return {
    status: "success",
    message: `Status updated to ${result.status}.`,
    updatedRfqId: rfqId,
    submittedAt: Date.now(),
  };
}
