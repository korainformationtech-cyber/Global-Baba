import {
  Prisma,
  type QuoteStatus,
  type RfqStatus,
} from "@prisma/client";
import {
  sendBuyerMessageEmail,
  sendBuyerQuoteEmail,
} from "@/lib/admin-rfq-email";
import {
  BUYER_SOURCING_THREAD_SELECT,
  normalizeRfqStatusFilter,
  serializeBuyerSourcingThread,
  type BuyerSourcingThreadRecord,
} from "@/lib/buyer-rfqs";
import { prisma } from "@/lib/prisma";

const ADMIN_QUOTE_SELECT = {
  id: true,
  rfqId: true,
  internalVendorCode: true,
  optionLabel: true,
  unitPrice: true,
  currency: true,
  moq: true,
  leadTimeDays: true,
  notes: true,
  status: true,
  validUntil: true,
  buyerNotifiedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

const ADMIN_ROUND_SELECT = {
  id: true,
  rfqRef: true,
  parentRfqId: true,
  revisionNumber: true,
  rejectedQuoteId: true,
  buyerId: true,
  title: true,
  categoryId: true,
  subcategory: true,
  quantity: true,
  unit: true,
  targetUnitPrice: true,
  currency: true,
  specifications: true,
  deliveryLocation: true,
  status: true,
  expiresAt: true,
  createdAt: true,
  updatedAt: true,
  quotes: {
    orderBy: { createdAt: "desc" },
    select: ADMIN_QUOTE_SELECT,
  },
} as const;

const ADMIN_RFQ_SELECT = {
  ...ADMIN_ROUND_SELECT,
  revisions: {
    orderBy: { revisionNumber: "asc" },
    select: ADMIN_ROUND_SELECT,
  },
  sourcingThreads: {
    orderBy: { createdAt: "asc" },
    select: BUYER_SOURCING_THREAD_SELECT,
  },
  buyer: {
    select: {
      id: true,
      email: true,
      phone: true,
      fullName: true,
      buyerProfile: {
        select: {
          companyName: true,
          businessType: true,
          gstNumber: true,
        },
      },
    },
  },
} as const;

export interface AdminRfqQuoteRecord {
  id: string;
  rfqId: string;
  internalVendorCode: string;
  optionLabel: string;
  unitPrice: string;
  currency: string;
  moq: number;
  leadTimeDays: number;
  notes: string | null;
  status: QuoteStatus;
  validUntil: string | null;
  buyerNotifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminRfqRoundRecord {
  id: string;
  rfqRef: string;
  parentRfqId: string | null;
  revisionNumber: number;
  rejectedQuoteId: string | null;
  title: string;
  quantity: number;
  unit: string;
  targetUnitPrice: string | null;
  currency: string;
  specifications: string | null;
  deliveryLocation: string | null;
  status: RfqStatus;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  quotes: AdminRfqQuoteRecord[];
}

export interface AdminRfqRecord {
  id: string;
  rfqRef: string;
  parentRfqId: string | null;
  revisionNumber: number;
  rejectedQuoteId: string | null;
  title: string;
  categoryId: string;
  subcategory: string | null;
  quantity: number;
  unit: string;
  targetUnitPrice: string | null;
  currency: string;
  specifications: string | null;
  deliveryLocation: string | null;
  status: RfqStatus;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  quotes: AdminRfqQuoteRecord[];
  rounds: AdminRfqRoundRecord[];
  sourcingThreads: BuyerSourcingThreadRecord[];
  buyer: {
    id: string;
    email: string;
    phone: string | null;
    fullName: string | null;
    companyName: string | null;
    businessType: string | null;
    gstNumber: string | null;
  };
}

function serializeAdminQuote(
  row: Prisma.RfqQuoteGetPayload<{ select: typeof ADMIN_QUOTE_SELECT }>,
): AdminRfqQuoteRecord {
  return {
    id: row.id,
    rfqId: row.rfqId,
    internalVendorCode: row.internalVendorCode,
    optionLabel: row.optionLabel,
    unitPrice: row.unitPrice.toFixed(2),
    currency: row.currency,
    moq: row.moq,
    leadTimeDays: row.leadTimeDays,
    notes: row.notes,
    status: row.status,
    validUntil: row.validUntil ? row.validUntil.toISOString() : null,
    buyerNotifiedAt: row.buyerNotifiedAt
      ? row.buyerNotifiedAt.toISOString()
      : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializeAdminRound(
  row: Prisma.RfqGetPayload<{ select: typeof ADMIN_ROUND_SELECT }>,
): AdminRfqRoundRecord {
  return {
    id: row.id,
    rfqRef: row.rfqRef ?? row.id.slice(-10).toUpperCase(),
    parentRfqId: row.parentRfqId,
    revisionNumber: row.revisionNumber,
    rejectedQuoteId: row.rejectedQuoteId,
    title: row.title,
    quantity: row.quantity,
    unit: row.unit,
    targetUnitPrice: row.targetUnitPrice
      ? row.targetUnitPrice.toFixed(2)
      : null,
    currency: row.currency,
    specifications: row.specifications,
    deliveryLocation: row.deliveryLocation,
    status: row.status,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    quotes: row.quotes.map(serializeAdminQuote),
  };
}

function serializeAdminRfq(
  row: Prisma.RfqGetPayload<{ select: typeof ADMIN_RFQ_SELECT }>,
): AdminRfqRecord {
  const rootRound = serializeAdminRound(row);
  const childRounds = (row.revisions ?? []).map(serializeAdminRound);
  const rounds = [rootRound, ...childRounds].sort(
    (a, b) => a.revisionNumber - b.revisionNumber,
  );
  const latestRound = rounds[rounds.length - 1] ?? rootRound;

  return {
    id: row.id,
    rfqRef: latestRound.rfqRef,
    parentRfqId: row.parentRfqId,
    revisionNumber: latestRound.revisionNumber,
    rejectedQuoteId: latestRound.rejectedQuoteId,
    title: latestRound.title,
    categoryId: row.categoryId,
    subcategory: row.subcategory,
    quantity: latestRound.quantity,
    unit: latestRound.unit,
    targetUnitPrice: latestRound.targetUnitPrice,
    currency: latestRound.currency,
    specifications: latestRound.specifications,
    deliveryLocation: latestRound.deliveryLocation,
    status: latestRound.status,
    expiresAt: latestRound.expiresAt,
    createdAt: row.createdAt.toISOString(),
    updatedAt: latestRound.updatedAt,
    quotes: latestRound.quotes,
    rounds,
    sourcingThreads: row.sourcingThreads.map(serializeBuyerSourcingThread),
    buyer: {
      id: row.buyer.id,
      email: row.buyer.email,
      phone: row.buyer.phone,
      fullName: row.buyer.fullName,
      companyName: row.buyer.buyerProfile?.companyName ?? null,
      businessType: row.buyer.buyerProfile?.businessType ?? null,
      gstNumber: row.buyer.buyerProfile?.gstNumber ?? null,
    },
  };
}

/**
 * Lists all buyer RFQs for the Admin Sourcing Desk ordered newest first.
 */
export interface ListAdminRfqsOptions {
  query?: string;
  status?: RfqStatus;
  page?: number;
  pageSize?: number;
}

export async function listAllRfqsForAdmin(
  options: ListAdminRfqsOptions = {},
): Promise<AdminRfqRecord[]> {
  if (!process.env.DATABASE_URL) {
    return [];
  }

  const normalizedQuery = options.query
    ?.trim()
    .replace(/^(?:rfq\s*ref\s*:\s*|rfq[-\s]+)/i, "")
    .trim();

  const where: Prisma.RfqWhereInput = {
    parentRfqId: null,
  };
  if (normalizedQuery) {
    where.OR = [
      { rfqRef: { contains: normalizedQuery, mode: "insensitive" } },
      { id: { contains: normalizedQuery, mode: "insensitive" } },
      { title: { contains: normalizedQuery, mode: "insensitive" } },
      { buyer: { email: { contains: normalizedQuery, mode: "insensitive" } } },
      {
        buyer: {
          fullName: { contains: normalizedQuery, mode: "insensitive" },
        },
      },
      {
        buyer: {
          buyerProfile: {
            companyName: { contains: normalizedQuery, mode: "insensitive" },
          },
        },
      },
    ];
  }

  const pageSize =
    options.pageSize && options.pageSize > 0
      ? Math.min(options.pageSize, 200)
      : undefined;
  const skip =
    pageSize && options.page && options.page > 1
      ? (options.page - 1) * pageSize
      : undefined;

  const rows = await prisma.rfq.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    select: ADMIN_RFQ_SELECT,
    ...(pageSize ? { take: pageSize } : {}),
    ...(skip ? { skip } : {}),
  });

  const serialized = rows.map(serializeAdminRfq);
  if (options.status) {
    return serialized.filter((r) => r.status === options.status);
  }
  return serialized;
}

type UpdateStatusResult =
  | { ok: true; status: RfqStatus }
  | { ok: false; error: string };

/**
 * Updates an RFQ's status in Supabase Postgres (admin-only).
 */
export async function updateRfqStatusByAdmin(
  rfqId: string,
  rawStatus: string,
): Promise<UpdateStatusResult> {
  if (!process.env.DATABASE_URL) {
    return { ok: false, error: "Database connection is not configured." };
  }

  const status = normalizeRfqStatusFilter(rawStatus);
  if (!status) {
    return { ok: false, error: "Invalid RFQ status selected." };
  }

  const trimmedId = rfqId.trim();
  if (!trimmedId) {
    return { ok: false, error: "Missing RFQ identifier." };
  }

  try {
    const updated = await prisma.rfq.update({
      where: { id: trimmedId },
      data: { status },
      select: { status: true },
    });
    return { ok: true, status: updated.status };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return { ok: false, error: "RFQ record was not found." };
    }
    return { ok: false, error: "Unable to update RFQ status right now." };
  }
}

export interface ValidatedAdminQuoteInput {
  rfqId: string;
  quoteId: string | null;
  optionLabel: string;
  internalVendorCode: string;
  unitPrice: string;
  currency: string;
  moq: number;
  leadTimeDays: number;
  validUntil: Date | null;
  notes: string | null;
}

type ParseQuoteResult =
  | { ok: true; data: ValidatedAdminQuoteInput }
  | { ok: false; error: string };

/**
 * Validates and normalizes admin quotation payloads submitted from the Admin Sourcing Desk.
 */
export function parseAdminQuoteInput(
  raw: Record<string, unknown>,
): ParseQuoteResult {
  const rfqId = typeof raw.rfqId === "string" ? raw.rfqId.trim() : "";
  if (!rfqId) {
    return {
      ok: false,
      error: "Cannot create quotation without an existing buyer RFQ.",
    };
  }

  const rawQuoteId =
    typeof raw.quoteId === "string" ? raw.quoteId.trim() : "";
  const quoteId = rawQuoteId || null;

  const rawOptionLabel =
    typeof raw.optionLabel === "string" ? raw.optionLabel.trim() : "";
  const optionLabel = (
    rawOptionLabel || "Globalbaba Official Quotation"
  ).slice(0, 120);

  const rawVendorCode =
    typeof raw.internalVendorCode === "string"
      ? raw.internalVendorCode.trim()
      : "";
  const internalVendorCode = (rawVendorCode || "GB-DESK-INTERNAL").slice(
    0,
    80,
  );

  const parsedPrice = Number(String(raw.unitPrice ?? "").trim());
  if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
    return {
      ok: false,
      error: "Quoted unit price must be a positive number.",
    };
  }
  const unitPrice = parsedPrice.toFixed(2);

  const rawCurrency =
    typeof raw.currency === "string" ? raw.currency.trim().toUpperCase() : "";
  const currency = (rawCurrency || "INR").slice(0, 8);

  const rawMoqStr = String(raw.moq ?? "").trim();
  const parsedMoq = rawMoqStr ? Number(rawMoqStr) : 1;
  if (!Number.isInteger(parsedMoq) || parsedMoq < 1 || parsedMoq > 1_000_000) {
    return {
      ok: false,
      error: "MOQ must be a whole number between 1 and 1,000,000.",
    };
  }

  const parsedLeadTime = Number(String(raw.leadTimeDays ?? "").trim());
  if (
    !Number.isInteger(parsedLeadTime) ||
    parsedLeadTime < 1 ||
    parsedLeadTime > 3650
  ) {
    return {
      ok: false,
      error: "Lead time must be a whole number of days between 1 and 3,650.",
    };
  }

  let validUntil: Date | null = null;
  if (
    raw.validUntil !== undefined &&
    raw.validUntil !== null &&
    String(raw.validUntil).trim() !== ""
  ) {
    const parsedDate = new Date(String(raw.validUntil).trim());
    if (Number.isNaN(parsedDate.getTime())) {
      return { ok: false, error: "Please enter a valid quote expiry date." };
    }
    validUntil = parsedDate;
  }

  const rawNotes = typeof raw.notes === "string" ? raw.notes.trim() : "";
  if (rawNotes.length > 4000) {
    return {
      ok: false,
      error: "Commercial terms & notes must be 4,000 characters or fewer.",
    };
  }
  const notes = rawNotes || null;

  return {
    ok: true,
    data: {
      rfqId,
      quoteId,
      optionLabel,
      internalVendorCode,
      unitPrice,
      currency,
      moq: parsedMoq,
      leadTimeDays: parsedLeadTime,
      validUntil,
      notes,
    },
  };
}

type UpsertQuoteResult =
  | {
      ok: true;
      quote: AdminRfqQuoteRecord;
      rfqStatus: RfqStatus;
      isUpdate: boolean;
      emailSent: boolean;
    }
  | { ok: false; error: string };

/**
 * Creates or updates a quotation in public.rfq_quotes ONLY for an existing buyer RFQ,
 * atomically updates public.rfqs.status to QUOTED, creates an in-app notification,
 * and emails the buyer (recording buyerNotifiedAt when delivered).
 */
export async function upsertRfqQuoteByAdmin(
  input: ValidatedAdminQuoteInput,
): Promise<UpsertQuoteResult> {
  if (!process.env.DATABASE_URL) {
    return { ok: false, error: "Database connection is not configured." };
  }

  try {
    const existingRfq = await prisma.rfq.findUnique({
      where: { id: input.rfqId },
      select: {
        id: true,
        rfqRef: true,
        buyerId: true,
        title: true,
        categoryId: true,
        subcategory: true,
        quantity: true,
        unit: true,
        status: true,
        buyer: {
          select: {
            email: true,
            fullName: true,
            buyerProfile: {
              select: {
                companyName: true,
              },
            },
          },
        },
      },
    });

    if (!existingRfq) {
      return {
        ok: false,
        error: "Quotation can only be created after a buyer submits an RFQ.",
      };
    }

    if (
      existingRfq.status === "AWARDED" ||
      existingRfq.status === "CLOSED" ||
      existingRfq.status === "EXPIRED"
    ) {
      return {
        ok: false,
        error: `Cannot send or edit a quotation while the RFQ status is ${existingRfq.status}.`,
      };
    }

    if (input.quoteId) {
      const existingQuote = await prisma.rfqQuote.findFirst({
        where: { id: input.quoteId, rfqId: existingRfq.id },
        select: { id: true, status: true },
      });
      if (!existingQuote) {
        return {
          ok: false,
          error: "Existing quotation record was not found for this RFQ.",
        };
      }
      if (existingQuote.status === "REJECTED") {
        return {
          ok: false,
          error:
            "Rejected quotations are locked for audit history. Click \"Add Revision Quote\" to issue a new revision.",
        };
      }
    }

    const saved = await prisma.$transaction(async (tx) => {
      const quoteRow = input.quoteId
        ? await tx.rfqQuote.update({
            where: { id: input.quoteId },
            data: {
              internalVendorCode: input.internalVendorCode,
              optionLabel: input.optionLabel,
              unitPrice: input.unitPrice,
              currency: input.currency,
              moq: input.moq,
              leadTimeDays: input.leadTimeDays,
              validUntil: input.validUntil,
              notes: input.notes,
            },
            select: ADMIN_QUOTE_SELECT,
          })
        : await tx.rfqQuote.create({
            data: {
              rfqId: existingRfq.id,
              internalVendorCode: input.internalVendorCode,
              optionLabel: input.optionLabel,
              unitPrice: input.unitPrice,
              currency: input.currency,
              moq: input.moq,
              leadTimeDays: input.leadTimeDays,
              validUntil: input.validUntil,
              notes: input.notes,
              status: "SUBMITTED",
            },
            select: ADMIN_QUOTE_SELECT,
          });

      const updatedRfq = await tx.rfq.update({
        where: { id: existingRfq.id },
        data: { status: "QUOTED" },
        select: { status: true },
      });

      await tx.notification.create({
        data: {
          userId: existingRfq.buyerId,
          type: "QUOTE_RECEIVED",
          title: input.quoteId
            ? "Updated Quotation Available"
            : "New Quotation Received",
          body: `${input.optionLabel} (${input.currency} ${input.unitPrice} / unit) is ready for "${existingRfq.title}".`,
          href: "/buyer/rfqs",
        },
      });

      return {
        quoteRow,
        rfqStatus: updatedRfq.status,
      };
    });

    const isUpdate = Boolean(input.quoteId);
    const serializedQuote = serializeAdminQuote(saved.quoteRow);

    const emailSent = await sendBuyerQuoteEmail({
      buyerEmail: existingRfq.buyer.email,
      buyerName: existingRfq.buyer.fullName,
      companyName: existingRfq.buyer.buyerProfile?.companyName ?? null,
      rfqId: existingRfq.id,
      rfqRef: existingRfq.rfqRef,
      rfqTitle: existingRfq.title,
      categoryId: existingRfq.categoryId,
      quantity: existingRfq.quantity,
      unit: existingRfq.unit,
      quoteId: serializedQuote.id,
      isUpdate,
    });

    if (emailSent) {
      try {
        const updatedNotified = await prisma.rfqQuote.update({
          where: { id: saved.quoteRow.id },
          data: { buyerNotifiedAt: new Date() },
          select: { buyerNotifiedAt: true },
        });
        serializedQuote.buyerNotifiedAt = updatedNotified.buyerNotifiedAt
          ? updatedNotified.buyerNotifiedAt.toISOString()
          : null;
      } catch {
        // Email already sent; non-fatal if timestamp update fails.
      }
    }

    return {
      ok: true,
      quote: serializedQuote,
      rfqStatus: saved.rfqStatus,
      isUpdate,
      emailSent,
    };
  } catch {
    return {
      ok: false,
      error: "Unable to save quotation right now. Please try again.",
    };
  }
}

export type ReplyAdminThreadResult =
  | { ok: true; thread: BuyerSourcingThreadRecord }
  | { ok: false; error: string };

/**
 * Appends a Globalbaba Sourcing Desk reply to an RFQ's SourcingThread, sets status = WAITING_ON_BUYER,
 * increments unreadBuyerCount, and inserts a MESSAGE_RECEIVED notification for the buyer.
 */
export async function replyAdminSourcingThread(
  rfqId: string,
  rawBody: string,
): Promise<ReplyAdminThreadResult> {
  if (!process.env.DATABASE_URL) {
    return { ok: false, error: "Database connection is not configured." };
  }

  const trimmedRfqId = rfqId.trim();
  const trimmedBody = rawBody.trim();
  if (!trimmedRfqId) {
    return { ok: false, error: "Missing RFQ identifier." };
  }
  if (!trimmedBody) {
    return { ok: false, error: "Reply message cannot be empty." };
  }
  if (trimmedBody.length > 2000) {
    return {
      ok: false,
      error: "Reply message must be 2,000 characters or fewer.",
    };
  }

  const rfq = await prisma.rfq.findUnique({
    where: { id: trimmedRfqId },
    select: {
      id: true,
      rfqRef: true,
      buyerId: true,
      title: true,
      status: true,
      buyer: {
        select: {
          email: true,
          fullName: true,
        },
      },
    },
  });

  if (!rfq) {
    return { ok: false, error: "RFQ record was not found." };
  }

  if (
    rfq.status === "AWARDED" ||
    rfq.status === "CLOSED" ||
    rfq.status === "EXPIRED"
  ) {
    return {
      ok: false,
      error: `Cannot reply to sourcing thread while RFQ status is ${rfq.status}.`,
    };
  }

  try {
    const now = new Date();
    const thread = await prisma.$transaction(async (tx) => {
      const existingThread = await tx.sourcingThread.findFirst({
        where: { rfqId: rfq.id, buyerId: rfq.buyerId },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });

      const threadId = existingThread
        ? (
            await tx.sourcingThread.update({
              where: { id: existingThread.id },
              data: {
                status: "WAITING_ON_BUYER",
                unreadBuyerCount: { increment: 1 },
                lastMessageAt: now,
              },
              select: { id: true },
            })
          ).id
        : (
            await tx.sourcingThread.create({
              data: {
                buyerId: rfq.buyerId,
                rfqId: rfq.id,
                subject: `Negotiation: ${rfq.title}`.slice(0, 200),
                deskLabel: "Globalbaba Sourcing Desk",
                status: "WAITING_ON_BUYER",
                unreadBuyerCount: 1,
                lastMessageAt: now,
              },
              select: { id: true },
            })
          ).id;

      await tx.sourcingMessage.create({
        data: {
          threadId,
          senderType: "SOURCING_DESK",
          senderUserId: null,
          body: trimmedBody,
          isRead: false,
        },
      });

      await tx.notification.create({
        data: {
          userId: rfq.buyerId,
          type: "MESSAGE_RECEIVED",
          title: "New message from Globalbaba Sourcing Desk",
          body: `Regarding "${rfq.title}": ${trimmedBody.slice(0, 140)}`,
          href: "/buyer/rfqs",
        },
      });

      return tx.sourcingThread.findUniqueOrThrow({
        where: { id: threadId },
        select: BUYER_SOURCING_THREAD_SELECT,
      });
    });

    await sendBuyerMessageEmail({
      rfqId: rfq.id,
      rfqRef: rfq.rfqRef,
      rfqTitle: rfq.title,
      buyerName: rfq.buyer.fullName,
      buyerEmail: rfq.buyer.email,
      message: trimmedBody,
    });

    return { ok: true, thread: serializeBuyerSourcingThread(thread) };
  } catch {
    return {
      ok: false,
      error: "Unable to send Sourcing Desk reply right now. Please try again.",
    };
  }
}
