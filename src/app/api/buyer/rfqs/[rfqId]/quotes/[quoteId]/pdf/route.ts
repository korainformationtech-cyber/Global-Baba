import { NextResponse, type NextRequest } from "next/server";
import { authenticateBuyerRequest } from "@/lib/api-auth";
import { getBuyerQuoteForPdf } from "@/lib/buyer-rfqs";
import { generateQuotationPdfBytes } from "@/lib/quote-pdf";

/**
 * GET /api/buyer/rfqs/[rfqId]/quotes/[quoteId]/pdf — Generates and serves the quotation PDF
 * strictly to the authenticated buyer who owns the RFQ.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ rfqId: string; quoteId: string }> },
) {
  const authUser = await authenticateBuyerRequest(request);
  if (!authUser) {
    return NextResponse.json(
      {
        error:
          "Authentication required. Only logged-in buyers can download quotation PDFs.",
      },
      { status: 401 },
    );
  }

  const { rfqId, quoteId } = await params;
  const quoteContext = await getBuyerQuoteForPdf(authUser.id, rfqId, quoteId);

  if (!quoteContext) {
    return NextResponse.json(
      { error: "Quotation not found." },
      { status: 404 },
    );
  }

  const pdfBytes = await generateQuotationPdfBytes(quoteContext);
  const viewMode =
    request.nextUrl.searchParams.get("view") === "1" ||
    request.nextUrl.searchParams.get("disposition") === "inline";
  const disposition = viewMode ? "inline" : "attachment";
  const safeSuffix = quoteContext.quote.id
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(-10)
    .toUpperCase();
  const filename = `Globalbaba-Quotation-${safeSuffix || "QUOTE"}.pdf`;

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="${filename}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
