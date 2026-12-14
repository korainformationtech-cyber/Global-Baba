"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  KeyRound,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { useActionState, useState } from "react";
import { signUpAction, type AuthActionState } from "@/app/actions/auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { BUSINESS_TYPE_OPTIONS } from "@/types/auth";

const INITIAL_STATE: AuthActionState = { status: "idle" };

/**
 * B2B Buyer Sign-Up form capturing contact, company name, business type, and password.
 */
export function SignupForm() {
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const nextPath =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/buyer";

  const [state, formAction, isPending] = useActionState(
    signUpAction,
    INITIAL_STATE,
  );
  const [oauthError, setOauthError] = useState<string | null>(null);
  const [isOauthPending, setIsOauthPending] = useState(false);

  const handleGoogleSignup = async () => {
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
          : "Unable to connect to Google sign-up right now.",
      );
      setIsOauthPending(false);
    }
  };

  if (state.status === "success" && state.needsEmailVerification) {
    return (
      <div className="py-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
          Verify your work email
        </h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
          {state.message}
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-full bg-[#1D4ED8] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1E40AF]"
          >
            Go to Sign in
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-full border border-[#E5E7EB] px-5 text-[13.5px] font-semibold text-[#334155] transition-colors hover:border-[#2563EB] hover:text-[#1D4ED8] dark:border-[#334155] dark:text-[#CBD5E1]"
          >
            Continue browsing
          </Link>
        </div>
      </div>
    );
  }

  const activeError =
    oauthError || (state.status === "error" ? state.message : null);

  return (
    <div>
      <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#111827] dark:text-[#F8FAFC]">
        Create your Globalbaba buyer account
      </h2>
      <p className="mt-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
        Free registration for B2B procurement teams, distributors, and commercial buyers.
      </p>

      {activeError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-[#FCA5A5]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{activeError}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleSignup}
        disabled={isOauthPending || isPending}
        className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-[13.5px] font-semibold text-[#111827] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:hover:border-[#60A5FA] dark:hover:bg-[#1E293B]"
      >
        <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24">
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
          {isOauthPending ? "Redirecting to Google..." : "Join with Google"}
        </span>
      </button>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#E5E7EB] dark:bg-[#1F2937]" />
        <span className="text-[11.5px] font-medium uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
          or register with work email
        </span>
        <span className="h-px flex-1 bg-[#E5E7EB] dark:bg-[#1F2937]" />
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={nextPath} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="signup-fullname"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
            >
              Full name
            </label>
            <div className="relative">
              <User
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              />
              <input
                id="signup-fullname"
                name="fullName"
                type="text"
                required
                autoComplete="name"
                placeholder="Aarav Mehta"
                className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-3.5 text-[14px] text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="signup-phone"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
            >
              Phone <span className="font-normal text-[#94A3B8]">(optional)</span>
            </label>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              />
              <input
                id="signup-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-3.5 text-[14px] text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="signup-company"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
            >
              Company / Business name
            </label>
            <div className="relative">
              <Building2
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              />
              <input
                id="signup-company"
                name="companyName"
                type="text"
                required
                autoComplete="organization"
                placeholder="Apex Industrial Logistics Pvt Ltd"
                className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-3.5 text-[14px] text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="signup-business-type"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
            >
              Business type
            </label>
            <select
              id="signup-business-type"
              name="businessType"
              defaultValue="MANUFACTURER"
              className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-[14px] text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
            >
              {BUSINESS_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-email"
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
              id="signup-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="procurement@company.com"
              className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-3.5 text-[14px] text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="mb-1.5 block text-[12.5px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
          >
            Password <span className="font-normal text-[#94A3B8]">(min. 8 characters)</span>
          </label>
          <div className="relative">
            <KeyRound
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              id="signup-password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Create a strong password"
              className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-3.5 text-[14px] text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#1F2937] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending || isOauthPending}
          className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#DC2626] px-5 text-[14px] font-semibold text-white shadow-xs transition-colors hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Creating account..." : "Join free"}
        </button>
      </form>

      <p className="mt-6 border-t border-[#E5E7EB] pt-5 text-center text-[13px] text-[#64748B] dark:border-[#1F2937] dark:text-[#94A3B8]">
        Already have a Globalbaba account?{" "}
        <Link
          href={
            nextPath !== "/buyer"
              ? `/login?next=${encodeURIComponent(nextPath)}`
              : "/login"
          }
          className="font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
