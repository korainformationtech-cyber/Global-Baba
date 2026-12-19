"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

const CONSENT_STORAGE_KEY = "gb_legal_consent_v1";

type ConsentStatus = "accepted" | "rejected";

function subscribe() {
  return () => {};
}

function getConsentSnapshot(): boolean {
  try {
    return !window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return true;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

export function ConsentBanner() {
  const needsConsent = useSyncExternalStore(
    subscribe,
    getConsentSnapshot,
    getServerSnapshot,
  );
  const [dismissed, setDismissed] = useState(false);

  function handleDecision(status: ConsentStatus) {
    try {
      window.localStorage.setItem(
        CONSENT_STORAGE_KEY,
        JSON.stringify({ status, updatedAt: new Date().toISOString() }),
      );
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
    setDismissed(true);
  }

  if (!needsConsent || dismissed) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-label="Privacy Policy and Terms Consent"
      className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-5"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 rounded-xl border border-[#CBD5E1] bg-white p-4 shadow-xl dark:border-[#334155] dark:bg-[#0F172A] sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#1E293B] dark:text-[#60A5FA]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Privacy Policy &amp; Terms of Use
            </p>
            <p className="text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
              Globalbaba uses essential cookies and processes B2B inquiry data
              to manage RFQs, quotations, and buyer accounts. Review our{" "}
              <Link
                href="/privacy-policy"
                className="font-medium text-[#1D4ED8] underline underline-offset-2 hover:text-[#1E40AF] dark:text-[#60A5FA]"
              >
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link
                href="/terms"
                className="font-medium text-[#1D4ED8] underline underline-offset-2 hover:text-[#1E40AF] dark:text-[#60A5FA]"
              >
                Terms &amp; Conditions
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 self-end sm:self-center">
          <button
            type="button"
            onClick={() => handleDecision("rejected")}
            className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#E2E8F0] dark:hover:bg-[#334155]"
          >
            Reject All
          </button>
          <button
            type="button"
            onClick={() => handleDecision("accepted")}
            className="rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8]"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
