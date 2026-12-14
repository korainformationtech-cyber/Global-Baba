import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in | Globalbaba",
  description:
    "Sign in to your Globalbaba buyer workspace to manage RFQs, quote options, and Sourcing Desk messages.",
};

function AuthFormSkeleton() {
  return (
    <div className="space-y-4 py-2" aria-busy="true">
      <div className="h-6 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-72 animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/80" />
      <div className="h-11 w-full animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
      <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-11 w-full animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      badgeLabel="Verified Buyer Access"
      title="Welcome back to Globalbaba Sourcing"
      subtitle="Track active equipment RFQs, compare curated Globalbaba Quote Options, and coordinate directly with our Globalbaba Sourcing Desk."
    >
      <Suspense fallback={<AuthFormSkeleton />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
