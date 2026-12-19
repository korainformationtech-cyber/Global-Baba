import { NextResponse, type NextRequest } from "next/server";
import { authenticateBuyerRequest } from "@/lib/api-auth";
import { createNegotiationRevisionRfq } from "@/lib/buyer-rfqs";

/**
 * POST /api/buyer/rfqs/[rfqId]/quotes/[quoteId]/reject
 * Marks the quote REJECTED, marks the old RFQ CLOSED, and creates a new OPEN Revision RFQ (Rev N+1).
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

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const { rfqId, quoteId } = await params;

  const rawQty =
    typeof body.quantity === "number"
      ? body.quantity
      : Number(String(body.quantity ?? "").trim());
  if (!Number.isInteger(rawQty) || rawQty < 1 || rawQty > 1_000_000) {
    return NextResponse.json(
      { error: "Quantity must be a whole number between 1 and 1,000,000." },
      { status: 400 },
    );
  }

  let targetUnitPrice: string | null = null;
  if (
    body.targetUnitPrice !== undefined &&
    body.targetUnitPrice !== null &&
    String(body.targetUnitPrice).trim() !== ""
  ) {
    const parsedPrice = Number(String(body.targetUnitPrice).trim());
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return NextResponse.json(
        { error: "Target unit price must be a positive number." },
        { status: 400 },
      );
    }
    targetUnitPrice = parsedPrice.toFixed(2);
  }

  let expiresAt: Date | null = null;
  if (
    body.expiresAt !== undefined &&
    body.expiresAt !== null &&
    String(body.expiresAt).trim() !== ""
  ) {
    const parsedDate = new Date(String(body.expiresAt).trim());
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { error: "Please provide a valid quote deadline date." },
        { status: 400 },
      );
    }
    expiresAt = parsedDate;
  }

  const result = await createNegotiationRevisionRfq(authUser.id, {
    rfqId,
    quoteId,
    title: typeof body.title === "string" ? body.title : null,
    quantity: rawQty,
    targetUnitPrice,
    currency:
      (typeof body.currency === "string"
        ? body.currency.trim().toUpperCase()
        : "") || "INR",
    deliveryLocation:
      typeof body.deliveryLocation === "string"
        ? body.deliveryLocation.trim().slice(0, 200) || null
        : null,
    expiresAt,
    specifications:
      typeof body.specifications === "string" ? body.specifications : null,
    reason:
      typeof body.reason === "string"
        ? body.reason
        : typeof body.message === "string"
          ? body.message
          : null,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json(result.data, { status: 201 });
}
