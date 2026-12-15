import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { BuyerProfilePanel } from "@/components/buyer/BuyerProfilePanel";
import { BuyerWorkspaceShell } from "@/components/buyer/BuyerWorkspaceShell";
import { requireBuyer } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Company Profile | Globalbaba",
  description:
    "View and update your Globalbaba B2B buyer account, company details, tax identifiers, and sourcing categories.",
};

async function BuyerProfileContent() {
  await connection();
  const buyer = await requireBuyer("/buyer/profile");

  return (
    <BuyerWorkspaceShell activeSection="profile">
      <BuyerProfilePanel buyer={buyer} />
    </BuyerWorkspaceShell>
  );
}

export default function BuyerProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] p-6 dark:bg-[#0B1120]" />
      }
    >
      <BuyerProfileContent />
    </Suspense>
  );
}
