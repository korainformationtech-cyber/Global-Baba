import nodemailer from "nodemailer";
import { CATEGORIES } from "@/data/shell-data";
import { getSiteUrl } from "@/lib/supabase/env";

const LOGO_URL =
  "https://zqqagfeebgwzzviawzvk.supabase.co/storage/v1/object/public/brand-assets/GlobalApp.jpg";

const CATEGORY_MAP = new Map<string, string>(
  CATEGORIES.map((c) => [c.id, c.b2bLabel]),
);

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createSmtpContext(contextLabel: string) {
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (!smtpPass) {
    console.warn(
      `[${contextLabel}] SMTP_PASS is not set in .env.local; skipping email notification.`,
    );
    return null;
  }

  const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT?.trim() || "587");
  const smtpUser =
    process.env.SMTP_USER?.trim() || "globalbabatravels@gmail.com";
  const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser;
  const adminTo =
    process.env.ADMIN_NOTIFY_EMAIL?.trim() || "globalbabatravels@gmail.com";

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  return { transporter, smtpFrom, adminTo };
}

export interface AdminRfqEmailPayload {
  rfqId: string;
  title: string;
  categoryId: string;
  subcategory: string | null;
  quantity: number;
  unit: string;
  targetUnitPrice: string | null;
  currency: string;
  deliveryLocation: string | null;
  expiresAt: string | null;
  specifications: string | null;
  buyerName: string | null;
  buyerEmail: string;
  buyerPhone: string | null;
  companyName: string | null;
  gstNumber: string | null;
}

/**
 * Sends a notification email to globalbabatravels@gmail.com when a buyer submits a new RFQ.
 * Never throws so RFQ creation always succeeds even if SMTP is unconfigured or unavailable.
 */
export async function sendAdminNewRfqEmail(
  payload: AdminRfqEmailPayload,
): Promise<void> {
  const smtp = createSmtpContext("RFQ Email");
  if (!smtp) {
    return;
  }

  const categoryLabel =
    CATEGORY_MAP.get(payload.categoryId) ?? payload.categoryId;
  const adminUrl = `${getSiteUrl()}/admin`;

  const senderDisplay =
    payload.companyName || payload.buyerName || payload.buyerEmail;
  const subject = `[RFQ Notification] New RFQ from ${senderDisplay} — ${payload.title} (${payload.quantity} ${payload.unit})`;

  const html = `
<div style="background-color:#f4f5f7;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="padding:20px 28px;border-bottom:1px solid #f1f5f9;background-color:#ffffff;">
        <img src="${LOGO_URL}" alt="Globalbaba" height="44" style="display:block;height:44px;width:auto;border:0;" />
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#1d4ed8;">
          RFQ Notification · New Buyer RFQ Submitted
        </p>
        <h2 style="margin:0 0 8px;font-size:20px;line-height:1.3;color:#111827;">
          ${escapeHtml(payload.title)}
        </h2>
        <p style="margin:0 0 18px;font-size:13px;color:#475569;">
          Sent by: <strong style="color:#0f172a;">${escapeHtml(senderDisplay)}</strong> (${escapeHtml(payload.buyerEmail)})
        </p>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e5e7eb;border-radius:8px;margin-bottom:18px;font-size:13px;">
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;color:#64748b;width:36%;">Category</td>
            <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;font-weight:600;color:#111827;">
              ${escapeHtml(categoryLabel)}${payload.subcategory ? ` · ${escapeHtml(payload.subcategory)}` : ""}
            </td>
          </tr>
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;color:#64748b;">Quantity</td>
            <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;font-weight:600;color:#111827;">
              ${payload.quantity} ${escapeHtml(payload.unit)}
            </td>
          </tr>
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;color:#64748b;">Target Price</td>
            <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;font-weight:600;color:#111827;">
              ${payload.targetUnitPrice ? `${escapeHtml(payload.currency)} ${escapeHtml(payload.targetUnitPrice)} / unit` : "Open to quotes"}
            </td>
          </tr>
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;color:#64748b;">Delivery Location</td>
            <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;color:#111827;">
              ${payload.deliveryLocation ? escapeHtml(payload.deliveryLocation) : "Not specified"}
            </td>
          </tr>
          <tr>
            <td style="padding:10px 14px;color:#64748b;">Quote Needed By</td>
            <td style="padding:10px 14px;color:#111827;">
              ${payload.expiresAt ? escapeHtml(payload.expiresAt.slice(0, 10)) : "Not specified"}
            </td>
          </tr>
        </table>

        ${
          payload.specifications
            ? `<div style="margin:0 0 18px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;line-height:1.5;color:#334155;">
                <strong style="display:block;margin-bottom:4px;color:#111827;">Technical Specifications</strong>
                ${escapeHtml(payload.specifications)}
              </div>`
            : ""
        }

        <div style="margin:0 0 22px;padding:12px 14px;background:#eff6ff;border:1px solid #dbeafe;border-radius:8px;font-size:13px;line-height:1.6;color:#1e293b;">
          <strong style="display:block;margin-bottom:4px;color:#1d4ed8;">Buyer Contact Details</strong>
          Company: <strong>${escapeHtml(payload.companyName || "Not set")}</strong><br/>
          Contact: ${escapeHtml(payload.buyerName || "Not set")}<br/>
          Email: ${escapeHtml(payload.buyerEmail)}<br/>
          Phone: ${escapeHtml(payload.buyerPhone || "Not provided")}${
            payload.gstNumber
              ? `<br/>GSTIN: ${escapeHtml(payload.gstNumber)}`
              : ""
          }
        </div>

        <p style="margin:0;">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background-color:#1d4ed8;color:#ffffff;text-decoration:none;font-size:13.5px;font-weight:600;padding:11px 22px;border-radius:8px;">
            Open Admin Panel to Update Status
          </a>
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:14px 28px;background-color:#f9fafb;border-top:1px solid #f1f5f9;font-size:12px;color:#64748b;">
        Globalbaba Sourcing Desk Notification · RFQ ID: ${escapeHtml(payload.rfqId)}
      </td>
    </tr>
  </table>
</div>`;

  const text = [
    `RFQ Notification: New Buyer RFQ Submitted`,
    `Title: ${payload.title}`,
    `Sent by: ${senderDisplay} (${payload.buyerEmail})`,
    `Category: ${categoryLabel}${payload.subcategory ? ` · ${payload.subcategory}` : ""}`,
    `Quantity: ${payload.quantity} ${payload.unit}`,
    `Target Price: ${payload.targetUnitPrice ? `${payload.currency} ${payload.targetUnitPrice} / unit` : "Open to quotes"}`,
    `Delivery Location: ${payload.deliveryLocation || "Not specified"}`,
    `Quote Needed By: ${payload.expiresAt ? payload.expiresAt.slice(0, 10) : "Not specified"}`,
    payload.specifications ? `Specifications: ${payload.specifications}` : "",
    `Open Admin Panel: ${adminUrl}`,
    `RFQ ID: ${payload.rfqId}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const info = await smtp.transporter.sendMail({
      from: `"Globalbaba RFQ Alerts" <${smtp.smtpFrom}>`,
      to: smtp.adminTo,
      replyTo: payload.buyerEmail,
      subject,
      text,
      html,
    });
    console.info("[RFQ Email] Sent admin RFQ notification:", {
      messageId: info.messageId,
      accepted: info.accepted,
    });
  } catch (error) {
    console.error("[RFQ Email] Failed to send admin RFQ notification:", error);
  }
}

export interface BuyerQuoteEmailPayload {
  buyerEmail: string;
  buyerName: string | null;
  companyName: string | null;
  rfqId: string;
  rfqRef?: string | null;
  rfqTitle: string;
  categoryId: string;
  quantity: number;
  unit: string;
  quoteId: string;
  isUpdate: boolean;
}

/**
 * Sends a concise, professional B2B email notification to the buyer when Admin creates
 * or updates a quotation. Pricing and PDF download remain gated inside the buyer portal.
 * Never throws so quote persistence never fails on SMTP issues.
 */
export async function sendBuyerQuoteEmail(
  payload: BuyerQuoteEmailPayload,
): Promise<boolean> {
  const recipientEmail = payload.buyerEmail?.trim();
  if (!recipientEmail) {
    return false;
  }

  const smtp = createSmtpContext("Buyer Quote Email");
  if (!smtp) {
    return false;
  }

  const categoryLabel =
    CATEGORY_MAP.get(payload.categoryId) ?? payload.categoryId;
  const buyerPortalUrl = `${getSiteUrl()}/buyer/rfqs`;
  const rfqRef =
    payload.rfqRef?.trim().toUpperCase() ||
    payload.rfqId.slice(-10).toUpperCase();
  const quoteRef = payload.quoteId.slice(-10).toUpperCase();
  const greetingName = payload.buyerName?.trim() || "Valued Partner";

  const subject = payload.isUpdate
    ? `[Quotation Notification] Updated Quotation from Globalbaba Sourcing Desk — "${payload.rfqTitle}" (${rfqRef})`
    : `[Quotation Notification] New Quotation from Globalbaba Sourcing Desk — "${payload.rfqTitle}" (${rfqRef})`;

  const headline = payload.isUpdate
    ? "An updated quotation is ready for your review"
    : "Your official quotation is ready for review";

  const actionPhrase = payload.isUpdate
    ? "issued an updated quotation"
    : "prepared an official quotation";

  const text = [
    `Dear ${greetingName},`,
    "",
    `Thank you for submitting your Request for Quotation${payload.companyName ? ` on behalf of ${payload.companyName}` : ""} with Globalbaba.`,
    "",
    `Our Sourcing Desk has ${actionPhrase} for your requirement "${payload.rfqTitle}" (${categoryLabel} · ${payload.quantity} ${payload.unit}). Your RFQ status has been updated to QUOTED.`,
    "",
    "To review the complete quotation details, commercial terms, and download your official PDF copy, please sign in to your Globalbaba Buyer Portal:",
    buyerPortalUrl,
    "",
    "For your security, detailed pricing and PDF quotation downloads are accessible only after signing in to your Globalbaba buyer account.",
    "",
    "Best regards,",
    "Globalbaba Sourcing Desk",
    `RFQ Ref: ${rfqRef} | Quote Ref: ${quoteRef}`,
  ].join("\n");

  const html = `
<div style="background-color:#f4f5f7;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="padding:20px 28px;border-bottom:1px solid #f1f5f9;background-color:#ffffff;">
        <img src="${LOGO_URL}" alt="Globalbaba" height="42" style="display:block;height:42px;width:auto;border:0;" />
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <p style="margin:0 0 8px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#047857;">
          Quotation Notification · Sent by Globalbaba Sourcing Desk
        </p>
        <h2 style="margin:0 0 18px;font-size:20px;line-height:1.35;color:#0f172a;">
          ${escapeHtml(headline)}
        </h2>

        <p style="margin:0 0 14px;font-size:14px;line-height:1.65;color:#334155;">
          Dear ${escapeHtml(greetingName)},
        </p>

        <p style="margin:0 0 14px;font-size:14px;line-height:1.65;color:#334155;">
          Thank you for submitting your Request for Quotation${payload.companyName ? ` on behalf of <strong>${escapeHtml(payload.companyName)}</strong>` : ""} through Globalbaba.
        </p>

        <p style="margin:0 0 14px;font-size:14px;line-height:1.65;color:#334155;">
          Our Sourcing Desk has ${escapeHtml(actionPhrase)} for <strong>${escapeHtml(payload.rfqTitle)}</strong> (${escapeHtml(categoryLabel)}, ${payload.quantity} ${escapeHtml(payload.unit)}). Your RFQ status has been updated to <strong>QUOTED</strong>.
        </p>

        <p style="margin:0 0 22px;font-size:14px;line-height:1.65;color:#334155;">
          Please sign in to your Globalbaba Buyer Portal to review the complete quotation, commercial terms, and download your official quotation PDF.
        </p>

        <p style="margin:0 0 20px;">
          <a href="${escapeHtml(buyerPortalUrl)}" style="display:inline-block;background-color:#b91c1c;color:#ffffff;text-decoration:none;font-size:13.5px;font-weight:600;padding:12px 24px;border-radius:6px;">
            View Quotation &amp; Download PDF
          </a>
        </p>

        <p style="margin:0 0 18px;font-size:12.5px;line-height:1.55;color:#64748b;">
          For account security, quotation pricing and PDF downloads are accessible only after signing in to your registered buyer account. If you need any clarification, simply reply to this email.
        </p>

        <p style="margin:0;font-size:13.5px;line-height:1.6;color:#334155;">
          Best regards,<br/>
          <strong style="color:#0f172a;">Globalbaba Sourcing Desk</strong>
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:14px 28px;background-color:#f8fafc;border-top:1px solid #f1f5f9;font-size:12px;color:#64748b;">
        Globalbaba B2B Procurement · RFQ Ref: ${escapeHtml(rfqRef)} · Quote Ref: ${escapeHtml(quoteRef)}
      </td>
    </tr>
  </table>
</div>`;

  try {
    await smtp.transporter.sendMail({
      from: `"Globalbaba Sourcing Desk" <${smtp.smtpFrom}>`,
      to: recipientEmail,
      replyTo: smtp.adminTo,
      subject,
      text,
      html,
    });
    return true;
  } catch (error) {
    console.error(
      "[Buyer Quote Email] Failed to send buyer quotation email:",
      error,
    );
    return false;
  }
}

export interface AdminNegotiationEmailPayload {
  rfqId: string;
  rfqRef?: string | null;
  rfqTitle: string;
  quoteLabel?: string | null;
  buyerName: string | null;
  buyerEmail: string;
  companyName: string | null;
  message: string;
  kind?: "NEGOTIATION" | "MESSAGE";
}

/**
 * Non-blocking admin alert when a buyer rejects a quote, requests a revision, or sends a direct chat message.
 */
export async function sendAdminNegotiationEmail(
  payload: AdminNegotiationEmailPayload,
): Promise<boolean> {
  const smtp = createSmtpContext("Admin Negotiation Email");
  if (!smtp) {
    return false;
  }

  const adminUrl = `${getSiteUrl()}/admin`;
  const rfqRef =
    payload.rfqRef?.trim().toUpperCase() ||
    payload.rfqId.slice(-10).toUpperCase();
  const senderDisplay =
    payload.companyName || payload.buyerName || payload.buyerEmail;
  const isMessage = payload.kind === "MESSAGE";

  const subject = isMessage
    ? `[Message Notification] Message from ${senderDisplay} — "${payload.rfqTitle}" (${rfqRef})`
    : `[RFQ Notification · Negotiation] Revision requested by ${senderDisplay} — "${payload.rfqTitle}" (${rfqRef})`;

  const badgeText = isMessage
    ? "Message Notification · Buyer Direct Chat"
    : "RFQ Notification · Counter-Offer / Revision Requested";

  const badgeColor = isMessage ? "#0369a1" : "#b45309";
  const boxStyle = isMessage
    ? "background:#f0f9ff;border:1px solid #bae6fd;"
    : "background:#fffbeb;border:1px solid #fde68a;";
  const actionVerb = isMessage
    ? "sent a direct message"
    : "requested a revision";
  const ctaLabel = isMessage
    ? "Reply in Admin Chat"
    : "Review Revision in Admin";

  const html = `
<div style="background-color:#f4f5f7;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="padding:20px 28px;border-bottom:1px solid #f1f5f9;background-color:#ffffff;">
        <img src="${LOGO_URL}" alt="Globalbaba" height="42" style="display:block;height:42px;width:auto;border:0;" />
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${badgeColor};">
          ${badgeText}
        </p>
        <h2 style="margin:0 0 10px;font-size:19px;line-height:1.35;color:#0f172a;">
          ${escapeHtml(payload.rfqTitle)}
        </h2>
        <p style="margin:0 0 14px;font-size:13.5px;line-height:1.6;color:#334155;">
          Sent by: <strong>${escapeHtml(senderDisplay)}</strong> (${escapeHtml(payload.buyerEmail)}) — ${actionVerb}${payload.quoteLabel ? ` on <strong>${escapeHtml(payload.quoteLabel)}</strong>` : ""}.
        </p>
        <div style="margin:0 0 20px;padding:12px 14px;${boxStyle}border-radius:8px;font-size:13.5px;line-height:1.55;color:#1e293b;white-space:pre-line;">
          ${escapeHtml(payload.message)}
        </div>
        <p style="margin:0;">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background-color:#b91c1c;color:#ffffff;text-decoration:none;font-size:13.5px;font-weight:600;padding:11px 22px;border-radius:6px;">
            ${ctaLabel}
          </a>
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:14px 28px;background-color:#f8fafc;border-top:1px solid #f1f5f9;font-size:12px;color:#64748b;">
        Globalbaba Sourcing Desk · RFQ Ref: ${escapeHtml(rfqRef)}
      </td>
    </tr>
  </table>
</div>`;

  try {
    await smtp.transporter.sendMail({
      from: `"Globalbaba RFQ Alerts" <${smtp.smtpFrom}>`,
      to: smtp.adminTo,
      replyTo: payload.buyerEmail,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error(
      "[Admin Negotiation Email] Failed to send negotiation alert:",
      error,
    );
    return false;
  }
}

export interface AdminQuoteAcceptedEmailPayload {
  rfqId: string;
  rfqRef?: string | null;
  rfqTitle: string;
  quoteId: string;
  quoteLabel: string;
  unitPrice: string;
  currency: string;
  quantity: number;
  unit: string;
  buyerName: string | null;
  buyerEmail: string;
  companyName: string | null;
}

/**
 * Non-blocking admin alert when a buyer accepts a quotation and the RFQ transitions to AWARDED.
 */
export async function sendAdminQuoteAcceptedEmail(
  payload: AdminQuoteAcceptedEmailPayload,
): Promise<boolean> {
  const smtp = createSmtpContext("Admin Quote Accepted Email");
  if (!smtp) {
    return false;
  }

  const adminUrl = `${getSiteUrl()}/admin`;
  const rfqRef =
    payload.rfqRef?.trim().toUpperCase() ||
    payload.rfqId.slice(-10).toUpperCase();
  const quoteRef = payload.quoteId.slice(-10).toUpperCase();
  const senderDisplay =
    payload.companyName || payload.buyerName || payload.buyerEmail;
  const subject = `[RFQ Notification · Deal Awarded] Accepted by ${senderDisplay} — "${payload.rfqTitle}" (${rfqRef})`;

  const html = `
<div style="background-color:#f4f5f7;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="padding:20px 28px;border-bottom:1px solid #f1f5f9;background-color:#ffffff;">
        <img src="${LOGO_URL}" alt="Globalbaba" height="42" style="display:block;height:42px;width:auto;border:0;" />
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#047857;">
          RFQ Notification · Deal Awarded
        </p>
        <h2 style="margin:0 0 10px;font-size:19px;line-height:1.35;color:#0f172a;">
          ${escapeHtml(payload.rfqTitle)}
        </h2>
        <p style="margin:0 0 14px;font-size:13.5px;line-height:1.6;color:#334155;">
          Accepted by: <strong>${escapeHtml(senderDisplay)}</strong> (${escapeHtml(payload.buyerEmail)}) — <strong>${escapeHtml(payload.quoteLabel)}</strong> at <strong>${escapeHtml(payload.currency)} ${escapeHtml(payload.unitPrice)} / unit</strong> for ${payload.quantity} ${escapeHtml(payload.unit)}.
        </p>
        <p style="margin:0 0 20px;font-size:13px;color:#047857;font-weight:600;">
          RFQ status is now AWARDED and locked from further quote edits.
        </p>
        <p style="margin:0;">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background-color:#047857;color:#ffffff;text-decoration:none;font-size:13.5px;font-weight:600;padding:11px 22px;border-radius:6px;">
            View Awarded RFQ in Admin
          </a>
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:14px 28px;background-color:#f8fafc;border-top:1px solid #f1f5f9;font-size:12px;color:#64748b;">
        Globalbaba Sourcing Desk · RFQ Ref: ${escapeHtml(rfqRef)} · Quote Ref: ${escapeHtml(quoteRef)}
      </td>
    </tr>
  </table>
</div>`;

  try {
    await smtp.transporter.sendMail({
      from: `"Globalbaba RFQ Alerts" <${smtp.smtpFrom}>`,
      to: smtp.adminTo,
      replyTo: payload.buyerEmail,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error(
      "[Admin Quote Accepted Email] Failed to send accepted alert:",
      error,
    );
    return false;
  }
}

export interface AdminDealRejectedEmailPayload {
  rfqId: string;
  rfqRef?: string | null;
  rfqTitle: string;
  quoteId: string;
  quoteLabel: string;
  buyerName: string | null;
  buyerEmail: string;
  companyName: string | null;
  reason?: string | null;
}

/**
 * Non-blocking email alert sent to Admin when a buyer rejects a quotation and closes the RFQ deal.
 */
export async function sendAdminDealRejectedEmail(
  payload: AdminDealRejectedEmailPayload,
): Promise<boolean> {
  const smtp = createSmtpContext("Admin Deal Rejected Email");
  if (!smtp) {
    return false;
  }

  const rfqRef = payload.rfqRef || payload.rfqId.slice(-8).toUpperCase();
  const quoteRef = payload.quoteId.slice(-8).toUpperCase();
  const adminUrl = `${getSiteUrl()}/admin#admin-rfq-${payload.rfqId}`;
  const senderDisplay =
    payload.companyName || payload.buyerName || payload.buyerEmail;
  const subject = `[RFQ Notification · Deal Rejected] Declined by ${senderDisplay} — "${payload.rfqTitle}" (${rfqRef})`;
  const reasonBlock = payload.reason
    ? `<div style="margin:0 0 18px;padding:12px 14px;background-color:#fef2f2;border:1px solid #fecaca;border-radius:6px;font-size:13px;line-height:1.55;color:#7f1d1d;"><strong>Buyer Reason:</strong> ${escapeHtml(payload.reason)}</div>`
    : "";

  const html = `
<div style="background-color:#f4f5f7;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="padding:20px 28px;border-bottom:1px solid #f1f5f9;background-color:#ffffff;">
        <img src="${LOGO_URL}" alt="Globalbaba" height="42" style="display:block;height:42px;width:auto;border:0;" />
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#b91c1c;">
          RFQ Notification · Deal Rejected &amp; Closed
        </p>
        <h2 style="margin:0 0 10px;font-size:19px;line-height:1.35;color:#0f172a;">
          ${escapeHtml(payload.rfqTitle)}
        </h2>
        <p style="margin:0 0 14px;font-size:13.5px;line-height:1.6;color:#334155;">
          Rejected by: <strong>${escapeHtml(senderDisplay)}</strong> (${escapeHtml(payload.buyerEmail)}) — declined <strong>${escapeHtml(payload.quoteLabel)}</strong> and closed the RFQ.
        </p>
        ${reasonBlock}
        <p style="margin:0;">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background-color:#b91c1c;color:#ffffff;text-decoration:none;font-size:13.5px;font-weight:600;padding:11px 22px;border-radius:6px;">
            View Closed RFQ in Admin
          </a>
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:14px 28px;background-color:#f8fafc;border-top:1px solid #f1f5f9;font-size:12px;color:#64748b;">
        Globalbaba Sourcing Desk · RFQ Ref: ${escapeHtml(rfqRef)} · Quote Ref: ${escapeHtml(quoteRef)}
      </td>
    </tr>
  </table>
</div>`;

  try {
    await smtp.transporter.sendMail({
      from: `"Globalbaba RFQ Alerts" <${smtp.smtpFrom}>`,
      to: smtp.adminTo,
      replyTo: payload.buyerEmail,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error(
      "[Admin Deal Rejected Email] Failed to send rejected alert:",
      error,
    );
    return false;
  }
}

export interface BuyerMessageEmailPayload {
  rfqId: string;
  rfqRef?: string | null;
  rfqTitle: string;
  buyerName: string | null;
  buyerEmail: string;
  message: string;
}

/**
 * Non-blocking email alert sent to Buyer when Globalbaba Sourcing Desk sends a direct chat reply.
 */
export async function sendBuyerMessageEmail(
  payload: BuyerMessageEmailPayload,
): Promise<boolean> {
  const recipientEmail = payload.buyerEmail?.trim();
  if (!recipientEmail) {
    return false;
  }

  const smtp = createSmtpContext("Buyer Message Email");
  if (!smtp) {
    return false;
  }

  const buyerPortalUrl = `${getSiteUrl()}/buyer/rfqs?rfq=${encodeURIComponent(payload.rfqId)}`;
  const rfqRef =
    payload.rfqRef?.trim().toUpperCase() ||
    payload.rfqId.slice(-10).toUpperCase();
  const greetingName = payload.buyerName?.trim() || "Valued Partner";
  const subject = `[Message Notification] Message from Globalbaba Sourcing Desk — "${payload.rfqTitle}" (${rfqRef})`;

  const html = `
<div style="background-color:#f4f5f7;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="padding:20px 28px;border-bottom:1px solid #f1f5f9;background-color:#ffffff;">
        <img src="${LOGO_URL}" alt="Globalbaba" height="42" style="display:block;height:42px;width:auto;border:0;" />
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#0369a1;">
          Message Notification · Globalbaba Sourcing Desk
        </p>
        <h2 style="margin:0 0 10px;font-size:19px;line-height:1.35;color:#0f172a;">
          ${escapeHtml(payload.rfqTitle)}
        </h2>
        <p style="margin:0 0 14px;font-size:13.5px;line-height:1.6;color:#334155;">
          Dear ${escapeHtml(greetingName)},<br/>
          Sent by: <strong style="color:#0f172a;">Globalbaba Sourcing Desk</strong>
        </p>
        <div style="margin:0 0 20px;padding:12px 14px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;font-size:13.5px;line-height:1.55;color:#1e293b;white-space:pre-line;">
          ${escapeHtml(payload.message)}
        </div>
        <p style="margin:0;">
          <a href="${escapeHtml(buyerPortalUrl)}" style="display:inline-block;background-color:#0284c7;color:#ffffff;text-decoration:none;font-size:13.5px;font-weight:600;padding:11px 22px;border-radius:6px;">
            Reply in Buyer Portal
          </a>
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:14px 28px;background-color:#f8fafc;border-top:1px solid #f1f5f9;font-size:12px;color:#64748b;">
        Globalbaba Sourcing Desk · RFQ Ref: ${escapeHtml(rfqRef)}
      </td>
    </tr>
  </table>
</div>`;

  const text = [
    `Message Notification from Globalbaba Sourcing Desk`,
    `RFQ: ${payload.rfqTitle} (${rfqRef})`,
    `Sent by: Globalbaba Sourcing Desk`,
    "",
    payload.message,
    "",
    `Reply in Buyer Portal: ${buyerPortalUrl}`,
  ].join("\n");

  try {
    const info = await smtp.transporter.sendMail({
      from: `"Globalbaba Message Notification" <${smtp.smtpFrom}>`,
      to: recipientEmail,
      replyTo: smtp.adminTo,
      subject,
      text,
      html,
    });
    console.info("[Buyer Message Email] Sent message notification:", {
      messageId: info.messageId,
      accepted: info.accepted,
    });
    return true;
  } catch (error) {
    console.error(
      "[Buyer Message Email] Failed to send message notification:",
      error,
    );
    return false;
  }
}
