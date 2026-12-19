import { NextResponse, type NextRequest } from "next/server";
import { authenticateBuyerRequest } from "@/lib/api-auth";
import {
  getOrCreateBuyerRfqChatThread,
  sendBuyerRfqChatMessage,
} from "@/lib/buyer-rfqs";

/**
 * GET /api/buyer/rfqs/[rfqId]/chat — Loads (or initializes) the direct chat thread for a buyer-owned RFQ.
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
  const result = await getOrCreateBuyerRfqChatThread(authUser.id, rfqId);

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json(result.data, {
    status: 200,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}

/**
 * POST /api/buyer/rfqs/[rfqId]/chat — Sends a direct buyer message on a specific RFQ's chat thread.
 */
export async function POST(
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

  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const { rfqId } = await params;
  const body = typeof payload.body === "string" ? payload.body : "";
  const attachmentUrls = Array.isArray(payload.attachmentUrls)
    ? payload.attachmentUrls
    : [];

  const result = await sendBuyerRfqChatMessage(
    authUser.id,
    rfqId,
    body,
    attachmentUrls,
  );

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json(result.data, { status: 201 });
}
