import { NextResponse, type NextRequest } from "next/server";
import { authenticateBuyerRequest } from "@/lib/api-auth";
import { listBuyerQuotesForRfq } from "@/lib/buyer-rfqs";

/**
 * GET /api/buyer/rfqs/[rfqId]/quotes — Lists buyer-safe quote options for an RFQ owned by the authenticated buyer.
 * Strictly excludes internalVendorCode.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ rfqId: string }> },
) {
  const authUser = await authenticateBuyerRequest(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  }

  const { rfqId } = await params;
  const result = await listBuyerQuotesForRfq(authUser.id, rfqId);

  if (!result) {
    return NextResponse.json({ error: "RFQ not found" }, { status: 404 });
  }

  return NextResponse.json(result, {
    status: 200,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}
