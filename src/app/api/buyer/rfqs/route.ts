import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { authenticateBuyerRequest } from "@/lib/api-auth";
import { syncBuyerUserFromAuth } from "@/lib/auth";
import {
  createBuyerRfq,
  listBuyerRfqs,
  normalizeRfqStatusFilter,
  parseCreateRfqInput,
} from "@/lib/buyer-rfqs";

/**
 * GET /api/buyer/rfqs — Lists RFQs belonging to the authenticated buyer.
 */
export async function GET(request: NextRequest) {
  const authUser = await authenticateBuyerRequest(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  }

  const { searchParams } = request.nextUrl;
  const status = normalizeRfqStatusFilter(searchParams.get("status"));
  const categoryId = searchParams.get("categoryId")?.trim() || undefined;

  const rfqs = await listBuyerRfqs(authUser.id, { status, categoryId });

  return NextResponse.json({ rfqs }, { status: 200 });
}

/**
 * POST /api/buyer/rfqs — Creates a new buyer RFQ with server-enforced buyerId and OPEN status.
 */
export async function POST(request: NextRequest) {
  const authUser = await authenticateBuyerRequest(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object." },
      { status: 400 },
    );
  }

  const parsed = parseCreateRfqInput(body as Record<string, unknown>);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  let result = await createBuyerRfq(authUser.id, parsed.data);
  if (!result.ok && result.status === 404) {
    try {
      await syncBuyerUserFromAuth(authUser);
      result = await createBuyerRfq(authUser.id, parsed.data);
    } catch {
      // Preserve error below.
    }
  }

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  revalidatePath("/buyer/rfqs");
  revalidatePath("/buyer");
  revalidatePath("/admin");

  return NextResponse.json({ rfq: result.data }, { status: 201 });
}
