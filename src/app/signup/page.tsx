import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Join free | Globalbaba",
  description:
    "Create your free Globalbaba B2B buyer account for industrial and commercial equipment sourcing.",
};

function SignupFormSkeleton() {
  return (
    <div className="space-y-4 py-2" aria-busy="true">
      <div className="h-6 w-56 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-80 animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/80" />
      <div className="h-11 w-full animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="h-11 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-11 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-11 w-full animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}

export default function SignupPage() {
  return (
    <AuthShell
      badgeLabel="Free B2B Buyer Registration"
      title="Source smarter across 5 industrial categories"
      subtitle="Submit one specification request and receive managed Globalbaba Quote Options with full quality-control assurance."
    >
      <Suspense fallback={<SignupFormSkeleton />}>
        <SignupForm />
      </Suspense>
    </AuthShell>
  );
}
