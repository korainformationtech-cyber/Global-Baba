"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, KeyRound, Mail } from "lucide-react";
import { useActionState, useState } from "react";
import {
  requestPasswordResetAction,
  signInAction,
  type AuthActionState,
} from "@/app/actions/auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const INITIAL_STATE: AuthActionState = { status: "idle" };

/**
 * Interactive Buyer Sign-In form with email/password, Google OAuth, and forgot-password reset.
 */
export function LoginForm() {
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const nextPath =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/buyer";
  const urlError = searchParams.get("error");
  const urlMessage = searchParams.get("message");

  const [loginState, loginFormAction, isLoggingIn] = useActionState(
    signInAction,
    INITIAL_STATE,
  );
  const [resetState, resetFormAction, isResetting] = useActionState(
    requestPasswordResetAction,
    INITIAL_STATE,
  );
  const [showResetForm, setShowResetForm] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const [isOauthPending, setIsOauthPending] = useState(false);

  const handleGoogleLogin = async () => {
    setOauthError(null);
    setIsOauthPending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (error) {
        setOauthError(error.message);
        setIsOauthPending(false);
      }
    } catch (err) {
      setOauthError(
        err instanceof Error
          ? err.message
          : "Unable to connect to Google sign-in right now.",
      );
      setIsOauthPending(false);
    }
  };

  const activeError =
    oauthError ||
    (loginState.status === "error" ? loginState.message : null) ||
    urlError;

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#111827] dark:text-[#F8FAFC]">
            {showResetForm ? "Reset your password" : "Sign in to Globalbaba"}
          </h2>
          <p className="mt-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
            {showResetForm
              ? "We will email a secure recovery link to your work inbox."
              : "Access your RFQs, quote options, and Globalbaba Sourcing Desk."}
          </p>
        </div>
      </div>

      {urlMessage && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3.5 py-2.5 text-[13px] text-[#047857] dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{urlMessage}</span>
        </div>
      )}

      {activeError && !showResetForm && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-[#FCA5A5]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{activeError}</span>
        </div>
      )}

      {showResetForm ? (
        <form action={resetFormAction} className="mt-5 space-y-4">
          {resetState.status !== "idle" && resetState.message && (
            <div
              role={resetState.status === "error" ? "alert" : "status"}
              className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-[13px] ${
                resetState.status === "error"
                  ? "border-red-200 bg-[#FEF2F2] text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-[#FCA5A5]"
                  : "border-emerald-200 bg-[#ECFDF5] text-[#047857] dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300"
              }`}
            >
              {resetState.status === "error" ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{resetState.message}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="reset-email"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
            >
              Work email
            </label>
            <input
              id="reset-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="procurement@company.com"
              className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-[14px] text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
            />
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="submit"
              disabled={isResetting}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-[#1D4ED8] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isResetting ? "Sending link..." : "Send reset link"}
            </button>
            <button
              type="button"
              onClick={() => setShowResetForm(false)}
              className="inline-flex h-11 items-center justify-center rounded-full border border-[#E5E7EB] px-5 text-[13.5px] font-semibold text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#1D4ED8] dark:border-[#334155] dark:text-[#CBD5E1]"
            >
              Back to sign in
            </button>
          </div>
        </form>
      ) : (
        <>
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isOauthPending || isLoggingIn}
            className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-[13.5px] font-semibold text-[#111827] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:border-[#60A5FA] dark:hover:bg-[#1E293B]"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              viewBox="0 0 24 24"
            >
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>
              {isOauthPending ? "Redirecting to Google..." : "Continue with Google"}
            </span>
          </button>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#E5E7EB] dark:bg-[#1F2937]" />
            <span className="text-[11.5px] font-medium uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
              or with email
            </span>
            <span className="h-px flex-1 bg-[#E5E7EB] dark:bg-[#1F2937]" />
          </div>

          <form action={loginFormAction} className="space-y-4">
            <input type="hidden" name="next" value={nextPath} />

            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
              >
                Work email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="buyer@company.com"
                  className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-3.5 text-[14px] text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowResetForm(true)}
                  className="text-[12px] font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <KeyRound
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-3.5 text-[14px] text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn || isOauthPending}
              className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#DC2626] px-5 text-[14px] font-semibold text-white shadow-xs transition-colors hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoggingIn ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </>
      )}

      <p className="mt-6 border-t border-[#E5E7EB] pt-5 text-center text-[13px] text-[#64748B] dark:border-[#1F2937] dark:text-[#94A3B8]">
        New to Globalbaba?{" "}
        <Link
          href={
            nextPath !== "/buyer"
              ? `/signup?next=${encodeURIComponent(nextPath)}`
              : "/signup"
          }
          className="font-semibold text-[#DC2626] hover:underline dark:text-[#F87171]"
        >
          Join free as a buyer
        </Link>
      </p>
    </div>
  );
}
