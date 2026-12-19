import { NextResponse, type NextRequest } from "next/server";
import { authenticateBuyerRequest } from "@/lib/api-auth";
import { sendBuyerSourcingMessage } from "@/lib/buyer-rfqs";

/**
 * POST /api/buyer/sourcing-threads/[threadId]/messages
 * Sends a buyer message to an owned SourcingThread, sets status = WAITING_ON_DESK,
 * and resets unreadBuyerCount = 0.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ threadId: string }> },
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

  const { threadId } = await params;
  const body = typeof payload.body === "string" ? payload.body : "";
  const attachmentUrls = Array.isArray(payload.attachmentUrls)
    ? payload.attachmentUrls
    : [];

  const result = await sendBuyerSourcingMessage(
    authUser.id,
    threadId,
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
