import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getAdminSession } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Admin Sign In | Globalbaba",
  description: "Globalbaba Sourcing Desk Admin authentication.",
};

async function AdminLoginContent() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F5F7] text-[#111827] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <header className="border-b border-[#E5E7EB] bg-white dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          <BrandLogo size="compact" />
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 text-[13px] font-medium text-[#334155] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Marketplace</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <AdminLoginForm />
      </main>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F5F7] p-6 dark:bg-[#0B1120]" />
      }
    >
      <AdminLoginContent />
    </Suspense>
  );
}
