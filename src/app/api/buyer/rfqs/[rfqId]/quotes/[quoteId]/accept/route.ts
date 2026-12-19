import { NextResponse, type NextRequest } from "next/server";
import { authenticateBuyerRequest } from "@/lib/api-auth";
import { acceptBuyerQuote } from "@/lib/buyer-rfqs";

/**
 * POST /api/buyer/rfqs/[rfqId]/quotes/[quoteId]/accept
 * Atomically accepts an active, non-expired quotation and marks the RFQ AWARDED.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ rfqId: string; quoteId: string }> },
) {
  const authUser = await authenticateBuyerRequest(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  }

  const { rfqId, quoteId } = await params;
  const result = await acceptBuyerQuote(authUser.id, rfqId, quoteId);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json(result.data, { status: 200 });
}
