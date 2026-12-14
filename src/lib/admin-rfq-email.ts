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
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (!smtpPass) {
    console.warn(
      "[RFQ Email] SMTP_PASS is not set in .env.local; skipping admin RFQ notification email.",
    );
    return;
  }

  const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT?.trim() || "587");
  const smtpUser =
    process.env.SMTP_USER?.trim() || "globalbabatravels@gmail.com";
  const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser;
  const adminTo =
    process.env.ADMIN_NOTIFY_EMAIL?.trim() || "globalbabatravels@gmail.com";

  const categoryLabel =
    CATEGORY_MAP.get(payload.categoryId) ?? payload.categoryId;
  const adminUrl = `${getSiteUrl()}/admin`;

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const subject = `New Buyer RFQ: ${payload.title} (${payload.quantity} ${payload.unit})`;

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
          New Buyer RFQ Submitted
        </p>
        <h2 style="margin:0 0 18px;font-size:20px;line-height:1.3;color:#111827;">
          ${escapeHtml(payload.title)}
        </h2>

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

  try {
    await transporter.sendMail({
      from: `"Globalbaba RFQ Alerts" <${smtpFrom}>`,
      to: adminTo,
      replyTo: payload.buyerEmail,
      subject,
      html,
    });
  } catch (error) {
    console.error("[RFQ Email] Failed to send admin RFQ notification:", error);
  }
}
