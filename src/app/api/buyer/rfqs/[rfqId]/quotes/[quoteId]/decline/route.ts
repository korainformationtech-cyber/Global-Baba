import { NextResponse, type NextRequest } from "next/server";
import { authenticateBuyerRequest } from "@/lib/api-auth";
import { rejectBuyerDeal } from "@/lib/buyer-rfqs";

/**
 * POST /api/buyer/rfqs/[rfqId]/quotes/[quoteId]/decline
 * Transactionally rejects the quotation(s) and closes the RFQ deal (status = CLOSED).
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

  let reason: string | null = null;
  try {
    const rawBody = await request.text();
    if (rawBody.trim()) {
      const parsed = JSON.parse(rawBody) as Record<string, unknown>;
      if (typeof parsed.reason === "string") {
        reason = parsed.reason;
      } else if (typeof parsed.message === "string") {
        reason = parsed.message;
      }
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const { rfqId, quoteId } = await params;
  const result = await rejectBuyerDeal(authUser.id, {
    rfqId,
    quoteId,
    reason,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json(result.data, { status: 200 });
}
