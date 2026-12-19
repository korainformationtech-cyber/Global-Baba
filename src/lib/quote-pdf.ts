import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import { CATEGORIES } from "@/data/shell-data";
import type { BuyerQuotePdfContext } from "@/lib/buyer-rfqs";
import { getSiteUrl } from "@/lib/supabase/env";

const CATEGORY_MAP = new Map<string, string>(
  CATEGORIES.map((c) => [c.id, c.b2bLabel]),
);

const PAGE_WIDTH = 595.28; // A4 portrait
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 40;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2; // 515.28

// Template palette (Navy headers, steel-blue QUOTE title, zebra rows, highlight total)
const COLOR_NAVY = rgb(48 / 255, 77 / 255, 128 / 255); // #304D80
const COLOR_QUOTE_TITLE = rgb(123 / 255, 149 / 255, 196 / 255); // #7B95C4
const COLOR_ZEBRA = rgb(242 / 255, 244 / 255, 248 / 255); // #F2F4F8
const COLOR_TOTAL_BG = rgb(220 / 255, 228 / 255, 242 / 255); // #DCE4F2
const COLOR_BORDER = rgb(60 / 255, 72 / 255, 92 / 255);
const COLOR_INK = rgb(17 / 255, 24 / 255, 39 / 255);
const COLOR_MUTED = rgb(71 / 255, 85 / 255, 105 / 255);
const COLOR_WHITE = rgb(1, 1, 1);

/**
 * Normalizes text to WinAnsi-safe ASCII characters so StandardFonts.Helvetica never throws.
 */
function sanitizePdfText(raw: string | null | undefined): string {
  if (!raw) {
    return "";
  }
  return raw
    .replace(/\u20B9/g, "INR ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "*")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x20-\x7E\r\n]/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function formatQuoteDate(iso: string | null): string {
  if (!iso) {
    return "Open";
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return "Open";
  }
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatNumberAmount(value: string | number): string {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) {
    return sanitizePdfText(String(value));
  }
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

function formatCurrencyWithCode(value: string | number, currency: string): string {
  const code = sanitizePdfText(currency || "INR").toUpperCase() || "INR";
  return `${code} ${formatNumberAmount(value)}`;
}

function wrapTextLines(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string[] {
  const sanitized = sanitizePdfText(text);
  if (!sanitized) {
    return [];
  }

  const lines: string[] = [];
  const paragraphs = sanitized.split(/\r?\n/);

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) {
      continue;
    }

    const words = trimmed.split(/\s+/);
    let current = "";

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
        }
        if (font.widthOfTextAtSize(word, fontSize) <= maxWidth) {
          current = word;
        } else {
          let chunk = "";
          for (const ch of word) {
            if (font.widthOfTextAtSize(chunk + ch, fontSize) <= maxWidth) {
              chunk += ch;
            } else {
              if (chunk) {
                lines.push(chunk);
              }
              chunk = ch;
            }
          }
          current = chunk;
        }
      }
    }

    if (current) {
      lines.push(current);
    }
  }

  return lines;
}

async function tryEmbedBrandLogo(pdfDoc: PDFDocument) {
  try {
    const logoPath = path.join(process.cwd(), "public", "assets", "GlobalApp.jpg");
    const bytes = await readFile(logoPath);
    return await pdfDoc.embedJpg(bytes);
  } catch {
    return null;
  }
}

interface QuoteTableRow {
  description: string;
  unitPrice?: string;
  qty?: string;
  taxed?: string;
  amount: string;
  isBold?: boolean;
}

/**
 * Generates an official Globalbaba Quotation PDF matching the classic structured Quote sheet layout.
 * Strictly omits internalVendorCode.
 */
export async function generateQuotationPdfBytes(
  ctx: BuyerQuotePdfContext,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`Globalbaba Quote - ${sanitizePdfText(ctx.rfq.title)}`);
  pdfDoc.setAuthor("Globalbaba Sourcing Desk");
  pdfDoc.setSubject("Official B2B Equipment Quotation");

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
  const fontBoldItalic = await pdfDoc.embedFont(
    StandardFonts.HelveticaBoldOblique,
  );
  const logoImage = await tryEmbedBrandLogo(pdfDoc);

  const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

  const supportEmail = sanitizePdfText(
    process.env.ADMIN_NOTIFY_EMAIL?.trim() || "globalbabatravels@gmail.com",
  );
  const siteUrl = sanitizePdfText(getSiteUrl().replace(/^https?:\/\//i, ""));

  // =========================================================================
  // 1. TOP HEADER: Left (Logo + Company Info) & Right (QUOTE + Metadata Grid)
  // =========================================================================
  const topY = PAGE_HEIGHT - 36;

  // Left: Logo + Company Name
  let companyInfoStartY = topY - 50;
  if (logoImage) {
    const scaled = logoImage.scaleToFit(96, 44);
    page.drawImage(logoImage, {
      x: MARGIN_X,
      y: topY - scaled.height,
      width: scaled.width,
      height: scaled.height,
    });
    page.drawText("Globalbaba", {
      x: MARGIN_X + scaled.width + 10,
      y: topY - 26,
      size: 19,
      font: fontBold,
      color: COLOR_NAVY,
    });
    companyInfoStartY = topY - scaled.height - 14;
  } else {
    page.drawText("Globalbaba", {
      x: MARGIN_X,
      y: topY - 24,
      size: 20,
      font: fontBold,
      color: COLOR_NAVY,
    });
    companyInfoStartY = topY - 46;
  }

  const companyLines = [
    "Globalbaba Sourcing Desk",
    "Managed B2B Equipment Procurement",
    `Website: ${siteUrl || "globalbaba.com"}`,
    `Email: ${supportEmail}`,
    "Prepared by: Globalbaba Sourcing Desk",
  ];
  companyLines.forEach((line, idx) => {
    page.drawText(line, {
      x: MARGIN_X,
      y: companyInfoStartY - idx * 12.5,
      size: 9,
      font: idx === 0 ? fontBold : fontRegular,
      color: COLOR_INK,
    });
  });

  // Right: Large "QUOTE" Title + 4-row Metadata Grid
  const quoteTitle = "QUOTE";
  const quoteTitleWidth = fontBold.widthOfTextAtSize(quoteTitle, 25);
  page.drawText(quoteTitle, {
    x: PAGE_WIDTH - MARGIN_X - quoteTitleWidth,
    y: topY - 22,
    size: 25,
    font: fontBold,
    color: COLOR_QUOTE_TITLE,
  });

  const metaBoxW = 108;
  const metaRowH = 15;
  const metaBoxX = PAGE_WIDTH - MARGIN_X - metaBoxW;
  const metaStartY = topY - 34;

  const metaRows = [
    { label: "DATE", value: formatQuoteDate(ctx.quote.updatedAt) },
    { label: "QUOTE #", value: ctx.quote.id.slice(-10).toUpperCase() },
    { label: "CUSTOMER ID", value: ctx.buyer.id.slice(0, 8).toUpperCase() },
    {
      label: "VALID UNTIL",
      value: ctx.quote.validUntil
        ? formatQuoteDate(ctx.quote.validUntil)
        : "Open",
    },
  ];

  metaRows.forEach((item, idx) => {
    const rowTop = metaStartY - idx * metaRowH;
    const rowBottom = rowTop - metaRowH;

    // Label to the left of the box
    const labelW = fontRegular.widthOfTextAtSize(item.label, 8.5);
    page.drawText(item.label, {
      x: metaBoxX - 8 - labelW,
      y: rowBottom + 4.5,
      size: 8.5,
      font: fontRegular,
      color: COLOR_INK,
    });

    // Value box
    page.drawRectangle({
      x: metaBoxX,
      y: rowBottom,
      width: metaBoxW,
      height: metaRowH,
      color: COLOR_WHITE,
      borderColor: COLOR_BORDER,
      borderWidth: 0.7,
    });

    const valText = sanitizePdfText(item.value);
    const valW = fontRegular.widthOfTextAtSize(valText, 8.5);
    page.drawText(valText, {
      x: metaBoxX + (metaBoxW - valW) / 2,
      y: rowBottom + 4.5,
      size: 8.5,
      font: idx === 1 ? fontBold : fontRegular,
      color: COLOR_INK,
    });
  });

  // =========================================================================
  // 2. CUSTOMER SECTION (Navy Bar + Buyer Contact & Company Lines)
  // =========================================================================
  const customerBarY = companyInfoStartY - companyLines.length * 12.5 - 12;
  const customerBarW = 250;
  const customerBarH = 17;

  page.drawRectangle({
    x: MARGIN_X,
    y: customerBarY - customerBarH,
    width: customerBarW,
    height: customerBarH,
    color: COLOR_NAVY,
  });
  page.drawText("CUSTOMER", {
    x: MARGIN_X + 6,
    y: customerBarY - 12,
    size: 9.5,
    font: fontBold,
    color: COLOR_WHITE,
  });

  const customerLines: string[] = [];
  customerLines.push(
    sanitizePdfText(ctx.buyer.fullName) || "Procurement Contact",
  );
  customerLines.push(
    sanitizePdfText(ctx.buyer.companyName) || "Registered Buyer Account",
  );

  if (ctx.buyer.address) {
    const addr1 = sanitizePdfText(
      [ctx.buyer.address.addressLine1, ctx.buyer.address.addressLine2]
        .filter(Boolean)
        .join(", "),
    );
    const addr2 = sanitizePdfText(
      `${ctx.buyer.address.city}, ${ctx.buyer.address.state} ${ctx.buyer.address.postalCode}`,
    );
    if (addr1) {
      customerLines.push(addr1.slice(0, 56));
    }
    if (addr2) {
      customerLines.push(addr2.slice(0, 56));
    }
  } else if (ctx.rfq.deliveryLocation) {
    customerLines.push(
      `Delivery: ${sanitizePdfText(ctx.rfq.deliveryLocation).slice(0, 48)}`,
    );
  }

  if (ctx.buyer.gstNumber) {
    customerLines.push(`GSTIN: ${sanitizePdfText(ctx.buyer.gstNumber)}`);
  }
  customerLines.push(
    `Email: ${sanitizePdfText(ctx.buyer.email)} | Phone: ${sanitizePdfText(ctx.buyer.phone) || "N/A"}`,
  );

  const customerCursorY = customerBarY - customerBarH - 12;
  customerLines.forEach((line, idx) => {
    page.drawText(line, {
      x: MARGIN_X,
      y: customerCursorY - idx * 12.5,
      size: 9,
      font: idx === 1 ? fontBold : fontRegular,
      color: COLOR_INK,
    });
  });

  // =========================================================================
  // 3. ITEMIZED QUOTATION TABLE (Navy Header + Zebra-Striped Rows)
  // =========================================================================
  const tableTopY = customerCursorY - customerLines.length * 12.5 - 14;
  const tableHeaderH = 18;
  const rowH = 16.5;

  // Column geometry totaling CONTENT_WIDTH (515.28)
  const colDescW = 235;
  const colUnitW = 78;
  const colQtyW = 54;
  const colTaxW = 48;
  const colAmtW = CONTENT_WIDTH - (colDescW + colUnitW + colQtyW + colTaxW); // ~100.28

  const xDesc = MARGIN_X;
  const xUnit = xDesc + colDescW;
  const xQty = xUnit + colUnitW;
  const xTax = xQty + colQtyW;
  const xAmt = xTax + colTaxW;
  const xRight = MARGIN_X + CONTENT_WIDTH;

  // Header bar
  page.drawRectangle({
    x: MARGIN_X,
    y: tableTopY - tableHeaderH,
    width: CONTENT_WIDTH,
    height: tableHeaderH,
    color: COLOR_NAVY,
  });

  const drawCenteredHeader = (text: string, colX: number, colW: number) => {
    const w = fontBold.widthOfTextAtSize(text, 8.5);
    page.drawText(text, {
      x: colX + (colW - w) / 2,
      y: tableTopY - 12.5,
      size: 8.5,
      font: fontBold,
      color: COLOR_WHITE,
    });
  };

  page.drawText("DESCRIPTION", {
    x: xDesc + 6,
    y: tableTopY - 12.5,
    size: 8.5,
    font: fontBold,
    color: COLOR_WHITE,
  });
  drawCenteredHeader("UNIT PRICE", xUnit, colUnitW);
  drawCenteredHeader("QTY", xQty, colQtyW);
  drawCenteredHeader("TAXED", xTax, colTaxW);
  drawCenteredHeader("AMOUNT", xAmt, colAmtW);

  // Build populated rows from RFQ & Quote values
  const estTotalNum = Number(ctx.quote.unitPrice) * ctx.rfq.quantity;
  const currencyCode = sanitizePdfText(ctx.quote.currency || "INR").toUpperCase();
  const categoryName =
    CATEGORY_MAP.get(ctx.rfq.categoryId) ?? sanitizePdfText(ctx.rfq.categoryId);

  const tableRows: QuoteTableRow[] = [];

  // Primary item line(s)
  const titleLines = wrapTextLines(
    `${ctx.rfq.title} (${ctx.quote.optionLabel})`,
    fontBold,
    8.5,
    colDescW - 12,
  );
  titleLines.slice(0, 3).forEach((line, idx) => {
    if (idx === 0) {
      tableRows.push({
        description: line,
        unitPrice: formatNumberAmount(ctx.quote.unitPrice),
        qty: `${ctx.rfq.quantity} ${sanitizePdfText(ctx.rfq.unit)}`.slice(0, 12),
        taxed: "Excl.",
        amount: formatNumberAmount(estTotalNum),
        isBold: true,
      });
    } else {
      tableRows.push({
        description: line,
        amount: "",
      });
    }
  });

  // Category & Subcategory detail row
  tableRows.push({
    description: `Category: ${sanitizePdfText(categoryName)}${ctx.rfq.subcategory ? ` - ${sanitizePdfText(ctx.rfq.subcategory)}` : ""}`.slice(0, 58),
    amount: "",
  });

  // MOQ & Lead Time detail row
  tableRows.push({
    description: `MOQ: ${ctx.quote.moq} ${sanitizePdfText(ctx.rfq.unit)} | Lead: ${ctx.quote.leadTimeDays} days | ${currencyCode}`,
    amount: "",
  });

  // Buyer specifications lines (capped cleanly so table stays proportional)
  if (ctx.rfq.specifications) {
    const specLines = wrapTextLines(
      `Specs: ${ctx.rfq.specifications}`,
      fontRegular,
      8.5,
      colDescW - 12,
    );
    specLines.slice(0, 4).forEach((line) => {
      tableRows.push({
        description: line,
        amount: "",
      });
    });
  }

  // Pad to minimum 13 rows to preserve the clean template ledger aesthetic
  const totalRowCount = Math.max(13, tableRows.length);
  while (tableRows.length < totalRowCount) {
    tableRows.push({ description: "", amount: "-" });
  }

  let rowTopY = tableTopY - tableHeaderH;
  for (let i = 0; i < tableRows.length; i++) {
    const row = tableRows[i];
    const rowBottomY = rowTopY - rowH;
    const isEven = i % 2 === 1;

    page.drawRectangle({
      x: MARGIN_X,
      y: rowBottomY,
      width: CONTENT_WIDTH,
      height: rowH,
      color: isEven ? COLOR_ZEBRA : COLOR_WHITE,
    });

    if (row.description) {
      page.drawText(row.description, {
        x: xDesc + 6,
        y: rowBottomY + 5,
        size: 8.5,
        font: row.isBold ? fontBold : fontRegular,
        color: COLOR_INK,
      });
    }

    if (row.unitPrice) {
      const upW = fontRegular.widthOfTextAtSize(row.unitPrice, 8.5);
      page.drawText(row.unitPrice, {
        x: xQty - 6 - upW,
        y: rowBottomY + 5,
        size: 8.5,
        font: fontRegular,
        color: COLOR_INK,
      });
    }

    if (row.qty) {
      const qW = fontRegular.widthOfTextAtSize(row.qty, 8.2);
      page.drawText(row.qty, {
        x: xQty + (colQtyW - qW) / 2,
        y: rowBottomY + 5,
        size: 8.2,
        font: fontRegular,
        color: COLOR_INK,
      });
    }

    if (row.taxed) {
      const tW = fontRegular.widthOfTextAtSize(row.taxed, 8.2);
      page.drawText(row.taxed, {
        x: xTax + (colTaxW - tW) / 2,
        y: rowBottomY + 5,
        size: 8.2,
        font: fontRegular,
        color: COLOR_MUTED,
      });
    }

    if (row.amount) {
      const amtFont = row.isBold ? fontBold : fontRegular;
      const aW = amtFont.widthOfTextAtSize(row.amount, 8.5);
      page.drawText(row.amount, {
        x: xRight - 6 - aW,
        y: rowBottomY + 5,
        size: 8.5,
        font: amtFont,
        color: COLOR_INK,
      });
    }

    rowTopY = rowBottomY;
  }

  const tableBottomY = rowTopY;

  // Outer border + internal vertical column dividers across the entire table
  page.drawRectangle({
    x: MARGIN_X,
    y: tableBottomY,
    width: CONTENT_WIDTH,
    height: tableTopY - tableBottomY,
    borderColor: COLOR_BORDER,
    borderWidth: 0.85,
  });

  [xUnit, xQty, xTax, xAmt].forEach((colLineX) => {
    page.drawLine({
      start: { x: colLineX, y: tableTopY },
      end: { x: colLineX, y: tableBottomY },
      thickness: 0.75,
      color: COLOR_BORDER,
    });
  });

  // =========================================================================
  // 4. BOTTOM SPLIT: Left (TERMS AND CONDITIONS) | Right (Totals Summary)
  // =========================================================================
  const bottomSectionTopY = tableBottomY - 14;

  // Left: Terms and Conditions Box
  const termsBoxW = 315;
  const termsHeaderH = 17;
  const termsBodyH = 122;

  page.drawRectangle({
    x: MARGIN_X,
    y: bottomSectionTopY - termsHeaderH,
    width: termsBoxW,
    height: termsHeaderH,
    color: COLOR_NAVY,
  });
  page.drawText("TERMS AND CONDITIONS", {
    x: MARGIN_X + 6,
    y: bottomSectionTopY - 12,
    size: 8.5,
    font: fontBold,
    color: COLOR_WHITE,
  });

  const termsBoxBottomY = bottomSectionTopY - termsHeaderH - termsBodyH;
  page.drawRectangle({
    x: MARGIN_X,
    y: termsBoxBottomY,
    width: termsBoxW,
    height: termsBodyH,
    color: COLOR_WHITE,
    borderColor: COLOR_BORDER,
    borderWidth: 0.8,
  });

  const termLines: string[] = [];
  termLines.push(
    `1. Quotation issued for RFQ #${ctx.rfq.id.slice(-8).toUpperCase()} via Globalbaba Sourcing Desk.`,
  );
  termLines.push(
    `2. MOQ: ${ctx.quote.moq} ${sanitizePdfText(ctx.rfq.unit)} | Estimated Lead Time: ${ctx.quote.leadTimeDays} days.`,
  );
  if (ctx.quote.notes) {
    const wrappedNotes = wrapTextLines(
      `3. ${ctx.quote.notes}`,
      fontRegular,
      8.2,
      termsBoxW - 14,
    );
    wrappedNotes.slice(0, 4).forEach((l) => termLines.push(l));
  } else {
    termLines.push(
      "3. Applicable GST, freight, and payment milestones confirmed at order issue.",
    );
  }

  let termCursorY = bottomSectionTopY - termsHeaderH - 13;
  termLines.slice(0, 6).forEach((line) => {
    page.drawText(line, {
      x: MARGIN_X + 7,
      y: termCursorY,
      size: 8.2,
      font: fontRegular,
      color: COLOR_INK,
    });
    termCursorY -= 11;
  });

  // Customer Acceptance signature lines inside bottom of Terms box
  const acceptLabelY = termsBoxBottomY + 42;
  page.drawText("Customer Acceptance (sign below):", {
    x: MARGIN_X + 7,
    y: acceptLabelY,
    size: 8.5,
    font: fontItalic,
    color: COLOR_INK,
  });

  const sigLineY = termsBoxBottomY + 20;
  page.drawText("x", {
    x: MARGIN_X + 7,
    y: sigLineY,
    size: 9,
    font: fontRegular,
    color: COLOR_INK,
  });
  page.drawLine({
    start: { x: MARGIN_X + 15, y: sigLineY - 1 },
    end: { x: MARGIN_X + 255, y: sigLineY - 1 },
    thickness: 0.75,
    color: COLOR_INK,
  });
  page.drawText("Print Name:", {
    x: MARGIN_X + 7,
    y: termsBoxBottomY + 7,
    size: 8.5,
    font: fontRegular,
    color: COLOR_INK,
  });

  // Right: Totals Breakdown aligned under AMOUNT column
  const summaryLabelX = xQty + 6;
  const summaryBoxX = xAmt;
  const summaryBoxW = colAmtW;
  const summaryRowH = 16;

  const estTotalFormatted = formatNumberAmount(estTotalNum);
  const summaryRows = [
    { label: "Subtotal", value: estTotalFormatted, boxed: false, showCurrency: true },
    { label: "Taxable", value: "-", boxed: false, showCurrency: true },
    { label: "Tax rate", value: "As applicable", boxed: true, showCurrency: false },
    { label: "Tax due", value: "-", boxed: false, showCurrency: true },
    { label: "Other", value: "-", boxed: true, showCurrency: true },
  ];

  let summaryTopY = bottomSectionTopY + 4;
  summaryRows.forEach((item) => {
    const rowBottomY = summaryTopY - summaryRowH;

    page.drawText(item.label, {
      x: summaryLabelX,
      y: rowBottomY + 4.5,
      size: 8.5,
      font: fontRegular,
      color: COLOR_INK,
    });

    if (item.boxed) {
      page.drawRectangle({
        x: summaryBoxX,
        y: rowBottomY + 1,
        width: summaryBoxW,
        height: summaryRowH - 2,
        color: COLOR_WHITE,
        borderColor: COLOR_BORDER,
        borderWidth: 0.7,
      });
    }

    if (item.showCurrency) {
      page.drawText(currencyCode, {
        x: summaryBoxX + 4,
        y: rowBottomY + 4.5,
        size: 7.5,
        font: fontRegular,
        color: COLOR_MUTED,
      });
    }

    const vW = fontRegular.widthOfTextAtSize(item.value, 8.5);
    page.drawText(item.value, {
      x: xRight - 5 - vW,
      y: rowBottomY + 4.5,
      size: 8.5,
      font: fontRegular,
      color: COLOR_INK,
    });

    summaryTopY = rowBottomY;
  });

  // Double top divider + Highlighted TOTAL row
  const totalRowTop = summaryTopY - 2;
  const totalRowH = 18;
  const totalRowBottom = totalRowTop - totalRowH;

  page.drawLine({
    start: { x: summaryLabelX, y: totalRowTop + 2 },
    end: { x: xRight, y: totalRowTop + 2 },
    thickness: 0.75,
    color: COLOR_BORDER,
  });
  page.drawLine({
    start: { x: summaryLabelX, y: totalRowTop },
    end: { x: xRight, y: totalRowTop },
    thickness: 0.75,
    color: COLOR_BORDER,
  });

  page.drawRectangle({
    x: summaryBoxX,
    y: totalRowBottom,
    width: summaryBoxW,
    height: totalRowH,
    color: COLOR_TOTAL_BG,
  });

  page.drawText("TOTAL", {
    x: summaryLabelX,
    y: totalRowBottom + 5,
    size: 9.5,
    font: fontBold,
    color: COLOR_INK,
  });

  const totalText = formatCurrencyWithCode(estTotalNum, currencyCode);
  const totalTextW = fontBold.widthOfTextAtSize(totalText, 8.8);
  page.drawText(totalText, {
    x: xRight - 5 - totalTextW,
    y: totalRowBottom + 5,
    size: 8.8,
    font: fontBold,
    color: COLOR_INK,
  });

  // =========================================================================
  // 5. CENTERED FOOTER (Contact + Thank You For Your Business!)
  // =========================================================================
  const footerLine1 =
    "If you have any questions about this price quote, please contact";
  const footerLine2 = `Globalbaba Sourcing Desk  |  ${supportEmail}`;
  const footerLine3 = "Thank You For Your Business!";

  const drawCenteredFooter = (
    text: string,
    y: number,
    font: PDFFont,
    size: number,
  ) => {
    const w = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: (PAGE_WIDTH - w) / 2,
      y,
      size,
      font,
      color: COLOR_INK,
    });
  };

  drawCenteredFooter(footerLine1, 66, fontRegular, 8.5);
  drawCenteredFooter(footerLine2, 54, fontRegular, 8.5);
  drawCenteredFooter(footerLine3, 36, fontBoldItalic, 10.5);

  return pdfDoc.save();
}
