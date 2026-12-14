  import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { authenticateBuyerRequest } from "@/lib/api-auth";
import { syncBuyerUserFromAuth } from "@/lib/auth";
import {
  getBuyerProfileRecord,
  parseBuyerProfileUpdate,
  updateBuyerProfileRecord,
} from "@/lib/buyer-profile";

/**
 * GET /api/buyer/profile — Returns the authenticated buyer's public.users and public.buyer_profiles data.
 */
export async function GET(request: NextRequest) {
  const authUser = await authenticateBuyerRequest(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  }

  let profile = await getBuyerProfileRecord(authUser.id);
  if (!profile) {
    try {
      await syncBuyerUserFromAuth(authUser);
      profile = await getBuyerProfileRecord(authUser.id);
    } catch {
      // Handled below if DB is unavailable or unmigrated.
    }
  }

  if (!profile) {
    return NextResponse.json(
      { error: "Buyer profile record not found." },
      { status: 404 },
    );
  }

  return NextResponse.json(profile, { status: 200 });
}

/**
 * PATCH /api/buyer/profile — Updates the authenticated buyer's profile and company details.
 */
export async function PATCH(request: NextRequest) {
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

  const parsed = parseBuyerProfileUpdate(body as Record<string, unknown>, {
    requireCoreFields: false,
  });

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  if (Object.keys(parsed.data).length === 0) {
    return NextResponse.json(
      { error: "No updatable profile fields were provided." },
      { status: 400 },
    );
  }

  let result = await updateBuyerProfileRecord(authUser.id, parsed.data);
  if (!result.ok && result.status === 404) {
    try {
      await syncBuyerUserFromAuth(authUser);
      result = await updateBuyerProfileRecord(authUser.id, parsed.data);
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

  revalidatePath("/buyer/profile");
  revalidatePath("/buyer");
  revalidatePath("/", "layout");

  return NextResponse.json(
    {
      updated: true,
      ...result.data,
    },
    { status: 200 },
  );
}
