import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { BuyerRfqsPanel } from "@/components/buyer/BuyerRfqsPanel";
import { BuyerWorkspaceShell } from "@/components/buyer/BuyerWorkspaceShell";
import { requireBuyer } from "@/lib/auth";
import { listBuyerRfqs } from "@/lib/buyer-rfqs";

export const metadata: Metadata = {
  title: "My RFQs & Quote Options | Globalbaba",
  description:
    "Submit equipment Requests for Quotation (RFQs) and track status updates from the Globalbaba Sourcing Desk.",
};

async function BuyerRfqsContent() {
  await connection();
  const buyer = await requireBuyer("/buyer/rfqs");
  const initialRfqs = await listBuyerRfqs(buyer.id);

  return (
    <BuyerWorkspaceShell activeSection="rfqs">
      <BuyerRfqsPanel buyer={buyer} initialRfqs={initialRfqs} />
    </BuyerWorkspaceShell>
  );
}

export default function BuyerRfqsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F5F7] p-6 dark:bg-[#0B1120]" />
      }
    >
      <BuyerRfqsContent />
    </Suspense>
  );
}
