"use client";

import { useActionState } from "react";
import { AlertCircle, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { adminSignInAction, type AdminActionState } from "@/app/actions/admin";

const INITIAL_STATE: AdminActionState = { status: "idle" };

/**
 * Admin sign-in form for /admin/login.
 */
export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState(
    adminSignInAction,
    INITIAL_STATE,
  );

  return (
    <div className="w-full max-w-md rounded-lg border border-[#E2E8F0] bg-white p-6 dark:border-[#1E293B] dark:bg-[#0F172A] sm:p-7">
      <div className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11.5px] font-semibold text-[#0F172A] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />
        <span>Globalbaba Admin Sourcing Desk</span>
      </div>

      <h1 className="mt-3.5 font-display text-[24px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC]">
        Admin Sign In
      </h1>
      <p className="mt-1 text-[13px] text-[#475569] dark:text-[#94A3B8]">
        Review buyer RFQs, contact buyers, and update quotation statuses.
      </p>

      {state.status === "error" && state.message && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      <form action={formAction} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="mb-1.5 block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
          >
            Admin Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@globalbaba.com"
              className="h-10 w-full rounded-md border border-[#E2E8F0] bg-white pl-10 pr-3.5 text-[13.5px] text-[#0F172A] transition-colors focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="mb-1.5 block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#CBD5E1]"
          >
            Password
          </label>
          <div className="relative">
            <KeyRound
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter admin password"
              className="h-10 w-full rounded-md border border-[#E2E8F0] bg-white pl-10 pr-3.5 text-[13.5px] text-[#0F172A] transition-colors focus:border-[#B91C1C] focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-10 w-full items-center justify-center rounded-md bg-[#B91C1C] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#991B1B] disabled:opacity-60"
        >
          {isPending ? "Signing in..." : "Sign in to Admin Panel"}
        </button>
      </form>
    </div>
  );
}
