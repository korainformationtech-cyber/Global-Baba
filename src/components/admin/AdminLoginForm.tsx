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
    <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-[0_14px_34px_rgba(15,23,42,0.06)] dark:border-[#1F2937] dark:bg-[#111827] sm:p-8">
      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 text-[11px] font-semibold text-[#1D4ED8] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-[#60A5FA]">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Globalbaba Admin Sourcing Desk</span>
      </div>

      <h1 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-[#111827] dark:text-[#F8FAFC]">
        Admin Sign In
      </h1>
      <p className="mt-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
        Review buyer RFQs, contact buyers, and update quotation statuses.
      </p>

      {state.status === "error" && state.message && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      <form action={formAction} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="mb-1.5 block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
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
              className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-3.5 text-[14px] text-[#111827] transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="mb-1.5 block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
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
              className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-3.5 text-[14px] text-[#111827] transition-colors focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#1D4ED8] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
        >
          {isPending ? "Signing in..." : "Sign in to Admin Panel"}
        </button>
      </form>
    </div>
  );
}
