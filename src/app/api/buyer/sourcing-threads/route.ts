import { NextResponse, type NextRequest } from "next/server";
import { authenticateBuyerRequest } from "@/lib/api-auth";
import { listBuyerSourcingThreads } from "@/lib/buyer-rfqs";

/**
 * GET /api/buyer/sourcing-threads — Lists Globalbaba Sourcing Desk threads owned by the authenticated buyer.
 */
export async function GET(request: NextRequest) {
  const authUser = await authenticateBuyerRequest(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  }

  const threads = await listBuyerSourcingThreads(authUser.id);
  return NextResponse.json(
    { threads },
    {
      status: 200,
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
      },
    },
  );
}
