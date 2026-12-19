import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import type { Metadata } from "next";
import { BuyerNegotiateForm } from "@/components/buyer/BuyerNegotiateForm";
import { BuyerWorkspaceShell } from "@/components/buyer/BuyerWorkspaceShell";
import { requireBuyer } from "@/lib/auth";
import { getBuyerRfqForNegotiation } from "@/lib/buyer-rfqs";

export const metadata: Metadata = {
  title: "Negotiate & Submit Revision RFQ | Globalbaba",
  description:
    "Adjust target price, quantity, or specifications and submit a new Revision RFQ to the Globalbaba Sourcing Desk.",
};

async function NegotiateContent({
  params,
  searchParams,
}: {
  params: Promise<{ rfqId: string }>;
  searchParams: Promise<{ quoteId?: string }>;
}) {
  await connection();
  const { rfqId } = await params;
  const { quoteId } = await searchParams;
  const buyer = await requireBuyer(`/buyer/rfqs/${rfqId}/negotiate`);
  const data = await getBuyerRfqForNegotiation(buyer.id, rfqId, quoteId);

  if (!data) {
    return (
      <BuyerWorkspaceShell activeSection="rfqs">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center dark:border-[#1E293B] dark:bg-[#0F172A]">
          <h1 className="font-display text-[18px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            RFQ Not Found
          </h1>
          <p className="mt-1.5 text-[13px] text-[#475569] dark:text-[#94A3B8]">
            This RFQ could not be found or does not belong to your account.
          </p>
          <Link
            href="/buyer/rfqs"
            className="mt-4 inline-flex h-9 items-center rounded-md bg-[#B91C1C] px-4 text-[13px] font-semibold text-white hover:bg-[#991B1B]"
          >
            Back to My RFQs
          </Link>
        </div>
      </BuyerWorkspaceShell>
    );
  }

  if (data.rfq.status !== "QUOTED") {
    return (
      <BuyerWorkspaceShell activeSection="rfqs">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center dark:border-[#1E293B] dark:bg-[#0F172A]">
          <h1 className="font-display text-[18px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            Negotiation Unavailable ({data.rfq.status})
          </h1>
          <p className="mt-1.5 text-[13px] text-[#475569] dark:text-[#94A3B8]">
            A negotiated revision can only be submitted while the RFQ status is QUOTED.
          </p>
          <Link
            href="/buyer/rfqs"
            className="mt-4 inline-flex h-9 items-center rounded-md bg-[#B91C1C] px-4 text-[13px] font-semibold text-white hover:bg-[#991B1B]"
          >
            Back to My RFQs
          </Link>
        </div>
      </BuyerWorkspaceShell>
    );
  }

  return (
    <BuyerWorkspaceShell activeSection="rfqs">
      <BuyerNegotiateForm rfq={data.rfq} targetQuote={data.targetQuote} />
    </BuyerWorkspaceShell>
  );
}

export default function BuyerRfqNegotiatePage(props: {
  params: Promise<{ rfqId: string }>;
  searchParams: Promise<{ quoteId?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] p-6 dark:bg-[#0B1120]" />
      }
    >
      <NegotiateContent
        params={props.params}
        searchParams={props.searchParams}
      />
    </Suspense>
  );
}
