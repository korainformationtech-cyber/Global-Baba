import {
  Prisma,
  type MessageSenderType,
  type QuoteStatus,
  type RfqStatus,
  type ThreadStatus,
} from "@prisma/client";
import { CATEGORIES } from "@/data/shell-data";
import {
  sendAdminDealRejectedEmail,
  sendAdminNegotiationEmail,
  sendAdminNewRfqEmail,
  sendAdminQuoteAcceptedEmail,
} from "@/lib/admin-rfq-email";
import { prisma } from "@/lib/prisma";

const VALID_CATEGORY_IDS = new Set<string>(CATEGORIES.map((c) => c.id));

export const RFQ_STATUS_VALUES: readonly RfqStatus[] = [
  "OPEN",
  "QUOTED",
  "AWARDED",
  "CLOSED",
  "EXPIRED",
] as const;

const VALID_RFQ_STATUSES = new Set<string>(RFQ_STATUS_VALUES);

export const BUYER_QUOTE_SELECT = {
  id: true,
  rfqId: true,
  optionLabel: true,
  unitPrice: true,
  currency: true,
  moq: true,
  leadTimeDays: true,
  notes: true,
  status: true,
  validUntil: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const BUYER_SOURCING_MESSAGE_SELECT = {
  id: true,
  senderType: true,
  body: true,
  attachmentUrls: true,
  isRead: true,
  createdAt: true,
} as const;

export const BUYER_SOURCING_THREAD_SELECT = {
  id: true,
  rfqId: true,
  subject: true,
  deskLabel: true,
  status: true,
  unreadBuyerCount: true,
  lastMessageAt: true,
  createdAt: true,
  messages: {
    orderBy: { createdAt: "asc" },
    select: BUYER_SOURCING_MESSAGE_SELECT,
  },
} as const;

const BUYER_ROUND_SELECT = {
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
  attachmentUrls: true,
  deliveryLocation: true,
  status: true,
  expiresAt: true,
  createdAt: true,
  updatedAt: true,
  quotes: {
    orderBy: { createdAt: "desc" },
    select: BUYER_QUOTE_SELECT,
  },
  _count: {
    select: {
      quotes: true,
    },
  },
} as const;

const RFQ_SELECT = {
  ...BUYER_ROUND_SELECT,
  revisions: {
    orderBy: { revisionNumber: "asc" },
    select: BUYER_ROUND_SELECT,
  },
  sourcingThreads: {
    orderBy: { createdAt: "asc" },
    select: BUYER_SOURCING_THREAD_SELECT,
  },
} as const;

export interface BuyerSourcingMessageRecord {
  id: string;
  senderType: MessageSenderType;
  body: string;
  attachmentUrls: string[];
  isRead: boolean;
  createdAt: string;
}

export interface BuyerSourcingThreadRecord {
  id: string;
  rfqId: string | null;
  subject: string;
  deskLabel: string;
  status: ThreadStatus;
  unreadBuyerCount: number;
  lastMessageAt: string;
  createdAt: string;
  messages: BuyerSourcingMessageRecord[];
}

export interface BuyerRfqQuoteRecord {
  id: string;
  rfqId: string;
  optionLabel: string;
  unitPrice: string;
  currency: string;
  moq: number;
  leadTimeDays: number;
  notes: string | null;
  status: QuoteStatus;
  validUntil: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BuyerRfqRoundRecord {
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
  quoteCount: number;
  quotes: BuyerRfqQuoteRecord[];
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BuyerRfqRecord {
  id: string;
  rfqRef: string;
  parentRfqId: string | null;
  revisionNumber: number;
  rejectedQuoteId: string | null;
  buyerId: string;
  title: string;
  categoryId: string;
  subcategory: string | null;
  quantity: number;
  unit: string;
  targetUnitPrice: string | null;
  currency: string;
  specifications: string | null;
  attachmentUrls: string[];
  deliveryLocation: string | null;
  status: RfqStatus;
  quoteCount: number;
  quotes: BuyerRfqQuoteRecord[];
  rounds: BuyerRfqRoundRecord[];
  sourcingThreads: BuyerSourcingThreadRecord[];
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ValidatedCreateRfqInput {
  title: string;
  categoryId: string;
  subcategory: string | null;
  quantity: number;
  unit: string;
  targetUnitPrice: string | null;
  currency: string;
  specifications: string | null;
  attachmentUrls: string[];
  deliveryLocation: string | null;
  expiresAt: Date | null;
}

type ParseRfqResult =
  | { ok: true; data: ValidatedCreateRfqInput }
  | { ok: false; error: string };

export function serializeBuyerQuote(
  row: Prisma.RfqQuoteGetPayload<{ select: typeof BUYER_QUOTE_SELECT }>,
): BuyerRfqQuoteRecord {
  return {
    id: row.id,
    rfqId: row.rfqId,
    optionLabel: row.optionLabel,
    unitPrice: row.unitPrice.toFixed(2),
    currency: row.currency,
    moq: row.moq,
    leadTimeDays: row.leadTimeDays,
    notes: row.notes,
    status: row.status,
    validUntil: row.validUntil ? row.validUntil.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function serializeBuyerSourcingMessage(
  row: Prisma.SourcingMessageGetPayload<{
    select: typeof BUYER_SOURCING_MESSAGE_SELECT;
  }>,
): BuyerSourcingMessageRecord {
  return {
    id: row.id,
    senderType: row.senderType,
    body: row.body,
    attachmentUrls: row.attachmentUrls,
    isRead: row.isRead,
    createdAt: row.createdAt.toISOString(),
  };
}

export function serializeBuyerSourcingThread(
  row: Prisma.SourcingThreadGetPayload<{
    select: typeof BUYER_SOURCING_THREAD_SELECT;
  }>,
): BuyerSourcingThreadRecord {
  return {
    id: row.id,
    rfqId: row.rfqId,
    subject: row.subject,
    deskLabel: row.deskLabel,
    status: row.status,
    unreadBuyerCount: row.unreadBuyerCount,
    lastMessageAt: row.lastMessageAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    messages: row.messages.map(serializeBuyerSourcingMessage),
  };
}

function serializeBuyerRound(
  row: Prisma.RfqGetPayload<{ select: typeof BUYER_ROUND_SELECT }>,
): BuyerRfqRoundRecord {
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
    quoteCount: row._count.quotes,
    quotes: row.quotes.map(serializeBuyerQuote),
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializeRfq(
  row: Prisma.RfqGetPayload<{ select: typeof RFQ_SELECT }>,
): BuyerRfqRecord {
  const rootRound = serializeBuyerRound(row);
  const childRounds = (row.revisions ?? []).map(serializeBuyerRound);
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
    buyerId: row.buyerId,
    title: latestRound.title,
    categoryId: row.categoryId,
    subcategory: row.subcategory,
    quantity: latestRound.quantity,
    unit: latestRound.unit,
    targetUnitPrice: latestRound.targetUnitPrice,
    currency: latestRound.currency,
    specifications: latestRound.specifications,
    attachmentUrls: row.attachmentUrls,
    deliveryLocation: latestRound.deliveryLocation,
    status: latestRound.status,
    quoteCount: latestRound.quoteCount,
    quotes: latestRound.quotes,
    rounds,
    sourcingThreads: row.sourcingThreads.map(serializeBuyerSourcingThread),
    expiresAt: latestRound.expiresAt,
    createdAt: row.createdAt.toISOString(),
    updatedAt: latestRound.updatedAt,
  };
}

/**
 * Validates and normalizes RFQ creation payloads from FormData or JSON API requests.
 */
export function parseCreateRfqInput(
  raw: Record<string, unknown>,
): ParseRfqResult {
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (!title) {
    return { ok: false, error: "Equipment / requirement title is required." };
  }
  if (title.length > 200) {
    return { ok: false, error: "Title must be 200 characters or fewer." };
  }

  const categoryId =
    typeof raw.categoryId === "string" ? raw.categoryId.trim() : "";
  if (!VALID_CATEGORY_IDS.has(categoryId)) {
    return { ok: false, error: "Please select a valid equipment category." };
  }

  const rawSub =
    typeof raw.subcategory === "string" ? raw.subcategory.trim() : "";
  const subcategory = rawSub ? rawSub.slice(0, 120) : null;

  const rawQty =
    typeof raw.quantity === "number"
      ? raw.quantity
      : Number(String(raw.quantity ?? "").trim());
  if (!Number.isInteger(rawQty) || rawQty < 1 || rawQty > 1_000_000) {
    return {
      ok: false,
      error: "Quantity must be a whole number between 1 and 1,000,000.",
    };
  }

  const rawUnit = typeof raw.unit === "string" ? raw.unit.trim() : "";
  const unit = (rawUnit || "Pieces").slice(0, 40);

  let targetUnitPrice: string | null = null;
  if (
    raw.targetUnitPrice !== undefined &&
    raw.targetUnitPrice !== null &&
    String(raw.targetUnitPrice).trim() !== ""
  ) {
    const parsedPrice = Number(String(raw.targetUnitPrice).trim());
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return {
        ok: false,
        error: "Target unit price must be a positive number.",
      };
    }
    targetUnitPrice = parsedPrice.toFixed(2);
  }

  const rawCurrency =
    typeof raw.currency === "string" ? raw.currency.trim().toUpperCase() : "";
  const currency = (rawCurrency || "INR").slice(0, 8);

  const rawSpecs =
    typeof raw.specifications === "string" ? raw.specifications.trim() : "";
  if (rawSpecs.length > 4000) {
    return {
      ok: false,
      error: "Specifications must be 4,000 characters or fewer.",
    };
  }
  const specifications = rawSpecs || null;

  const attachmentUrls: string[] = [];
  if (Array.isArray(raw.attachmentUrls)) {
    for (const item of raw.attachmentUrls) {
      if (typeof item === "string" && item.trim()) {
        attachmentUrls.push(item.trim().slice(0, 500));
      }
    }
  }

  const rawLocation =
    typeof raw.deliveryLocation === "string" ? raw.deliveryLocation.trim() : "";
  const deliveryLocation = rawLocation ? rawLocation.slice(0, 200) : null;

  let expiresAt: Date | null = null;
  if (
    raw.expiresAt !== undefined &&
    raw.expiresAt !== null &&
    String(raw.expiresAt).trim() !== ""
  ) {
    const parsedDate = new Date(String(raw.expiresAt).trim());
    if (Number.isNaN(parsedDate.getTime())) {
      return { ok: false, error: "Please enter a valid quote deadline date." };
    }
    expiresAt = parsedDate;
  }

  return {
    ok: true,
    data: {
      title,
      categoryId,
      subcategory,
      quantity: rawQty,
      unit,
      targetUnitPrice,
      currency,
      specifications,
      attachmentUrls,
      deliveryLocation,
      expiresAt,
    },
  };
}

export function normalizeRfqStatusFilter(
  raw?: string | null,
): RfqStatus | undefined {
  const upper = raw?.trim().toUpperCase();
  if (upper && VALID_RFQ_STATUSES.has(upper)) {
    return upper as RfqStatus;
  }
  return undefined;
}

/**
 * Lists RFQs owned by the authenticated buyer.
 */
export async function listBuyerRfqs(
  buyerId: string,
  filters: { status?: RfqStatus; categoryId?: string } = {},
): Promise<BuyerRfqRecord[]> {
  if (!process.env.DATABASE_URL) {
    return [];
  }

  const rows = await prisma.rfq.findMany({
    where: {
      buyerId,
      parentRfqId: null,
      ...(filters.categoryId && VALID_CATEGORY_IDS.has(filters.categoryId)
        ? { categoryId: filters.categoryId }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    select: RFQ_SELECT,
  });

  const serialized = rows.map(serializeRfq);
  if (filters.status) {
    return serialized.filter((r) => r.status === filters.status);
  }
  return serialized;
}

export interface BuyerRfqQuotesResult {
  rfqId: string;
  rfqTitle: string;
  rfqStatus: RfqStatus;
  deskLabel: string;
  quotes: BuyerRfqQuoteRecord[];
}

/**
 * Lists buyer-safe quote options for a single RFQ strictly owned by the authenticated buyer.
 */
export async function listBuyerQuotesForRfq(
  buyerId: string,
  rfqId: string,
): Promise<BuyerRfqQuotesResult | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  const trimmedRfqId = rfqId.trim();
  if (!trimmedRfqId) {
    return null;
  }

  const rfq = await prisma.rfq.findFirst({
    where: {
      id: trimmedRfqId,
      buyerId,
    },
    select: {
      id: true,
      title: true,
      status: true,
      quotes: {
        orderBy: { createdAt: "desc" },
        select: BUYER_QUOTE_SELECT,
      },
    },
  });

  if (!rfq) {
    return null;
  }

  return {
    rfqId: rfq.id,
    rfqTitle: rfq.title,
    rfqStatus: rfq.status,
    deskLabel: "Globalbaba Sourcing Desk",
    quotes: rfq.quotes.map(serializeBuyerQuote),
  };
}

export interface BuyerQuotePdfContext {
  quote: BuyerRfqQuoteRecord;
  rfq: {
    id: string;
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
  };
  buyer: {
    id: string;
    fullName: string | null;
    email: string;
    phone: string | null;
    companyName: string | null;
    businessType: string | null;
    gstNumber: string | null;
    taxId: string | null;
    address: {
      addressLine1: string;
      addressLine2: string | null;
      city: string;
      state: string;
      postalCode: string;
      countryCode: string;
    } | null;
  };
}

/**
 * Loads a single quote + RFQ + buyer profile for PDF generation, strictly enforcing buyer ownership
 * and excluding internalVendorCode.
 */
export async function getBuyerQuoteForPdf(
  buyerId: string,
  rfqId: string,
  quoteId: string,
): Promise<BuyerQuotePdfContext | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  const trimmedRfqId = rfqId.trim();
  const trimmedQuoteId = quoteId.trim();
  if (!trimmedRfqId || !trimmedQuoteId) {
    return null;
  }

  const row = await prisma.rfqQuote.findFirst({
    where: {
      id: trimmedQuoteId,
      rfqId: trimmedRfqId,
      rfq: {
        buyerId,
      },
    },
    select: {
      ...BUYER_QUOTE_SELECT,
      rfq: {
        select: {
          id: true,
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
          buyer: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              buyerProfile: {
                select: {
                  companyName: true,
                  businessType: true,
                  gstNumber: true,
                  taxId: true,
                },
              },
              deliveryAddresses: {
                orderBy: [
                  { isBillingAddress: "desc" },
                  { isDefault: "desc" },
                  { createdAt: "desc" },
                ],
                take: 1,
                select: {
                  addressLine1: true,
                  addressLine2: true,
                  city: true,
                  state: true,
                  postalCode: true,
                  countryCode: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!row) {
    return null;
  }

  return {
    quote: serializeBuyerQuote(row),
    rfq: {
      id: row.rfq.id,
      title: row.rfq.title,
      categoryId: row.rfq.categoryId,
      subcategory: row.rfq.subcategory,
      quantity: row.rfq.quantity,
      unit: row.rfq.unit,
      targetUnitPrice: row.rfq.targetUnitPrice
        ? row.rfq.targetUnitPrice.toFixed(2)
        : null,
      currency: row.rfq.currency,
      specifications: row.rfq.specifications,
      deliveryLocation: row.rfq.deliveryLocation,
      status: row.rfq.status,
      expiresAt: row.rfq.expiresAt ? row.rfq.expiresAt.toISOString() : null,
      createdAt: row.rfq.createdAt.toISOString(),
    },
    buyer: {
      id: row.rfq.buyer.id,
      fullName: row.rfq.buyer.fullName,
      email: row.rfq.buyer.email,
      phone: row.rfq.buyer.phone,
      companyName: row.rfq.buyer.buyerProfile?.companyName ?? null,
      businessType: row.rfq.buyer.buyerProfile?.businessType ?? null,
      gstNumber: row.rfq.buyer.buyerProfile?.gstNumber ?? null,
      taxId: row.rfq.buyer.buyerProfile?.taxId ?? null,
      address: row.rfq.buyer.deliveryAddresses[0] ?? null,
    },
  };
}

type CreateRfqResult =
  | { ok: true; data: BuyerRfqRecord }
  | { ok: false; status: number; error: string };

/**
 * Inserts a new buyer RFQ into Supabase Postgres with server-enforced buyerId and OPEN status.
 */
export async function createBuyerRfq(
  buyerId: string,
  input: ValidatedCreateRfqInput,
): Promise<CreateRfqResult> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      status: 503,
      error: "Database connection is not configured.",
    };
  }

  try {
    let created;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const rfqRef = crypto.randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase();
      try {
        created = await prisma.rfq.create({
          data: {
            rfqRef,
            buyerId,
            title: input.title,
            categoryId: input.categoryId,
            subcategory: input.subcategory,
            quantity: input.quantity,
            unit: input.unit,
            targetUnitPrice: input.targetUnitPrice,
            currency: input.currency,
            specifications: input.specifications,
            attachmentUrls: input.attachmentUrls,
            deliveryLocation: input.deliveryLocation,
            status: "OPEN",
            expiresAt: input.expiresAt,
          },
          select: {
            ...RFQ_SELECT,
            buyer: {
              select: {
                fullName: true,
                email: true,
                phone: true,
                buyerProfile: {
                  select: {
                    companyName: true,
                    gstNumber: true,
                  },
                },
              },
            },
          },
        });
        break;
      } catch (err) {
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === "P2002" &&
          attempt < 2
        ) {
          continue;
        }
        throw err;
      }
    }

    if (!created) {
      throw new Error("Failed to generate a unique RFQ reference.");
    }

    const serialized = serializeRfq(created);

    await sendAdminNewRfqEmail({
      rfqId: serialized.id,
      title: serialized.title,
      categoryId: serialized.categoryId,
      subcategory: serialized.subcategory,
      quantity: serialized.quantity,
      unit: serialized.unit,
      targetUnitPrice: serialized.targetUnitPrice,
      currency: serialized.currency,
      deliveryLocation: serialized.deliveryLocation,
      expiresAt: serialized.expiresAt,
      specifications: serialized.specifications,
      buyerName: created.buyer.fullName,
      buyerEmail: created.buyer.email,
      buyerPhone: created.buyer.phone,
      companyName: created.buyer.buyerProfile?.companyName ?? null,
      gstNumber: created.buyer.buyerProfile?.gstNumber ?? null,
    });

    return { ok: true, data: serialized };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return {
        ok: false,
        status: 404,
        error: "Buyer account record was not found.",
      };
    }
    return {
      ok: false,
      status: 500,
      error: "Unable to submit RFQ right now. Please try again.",
    };
  }
}

class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
  }
}

export type BuyerQuoteDecisionResult =
  | {
      ok: true;
      data: {
        rfqId: string;
        quoteId: string;
        rfqStatus: RfqStatus;
        quoteStatus: QuoteStatus;
      };
    }
  | { ok: false; status: number; error: string };

/**
 * Atomically accepts a buyer-owned active, non-expired quotation:
 * - Conditional update on Rfq (QUOTED -> AWARDED) and chosen RfqQuote (SUBMITTED/SHORTLISTED -> ACCEPTED)
 * - Marks all other quotes on the same RFQ as REJECTED
 * - Marks linked SourcingThread rows as RESOLVED and clears unreadBuyerCount
 * - Notifies Admin non-blockingly via email
 */
export async function acceptBuyerQuote(
  buyerId: string,
  rfqId: string,
  quoteId: string,
): Promise<BuyerQuoteDecisionResult> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      status: 503,
      error: "Database connection is not configured.",
    };
  }

  const trimmedRfqId = rfqId.trim();
  const trimmedQuoteId = quoteId.trim();
  if (!trimmedRfqId || !trimmedQuoteId) {
    return {
      ok: false,
      status: 400,
      error: "Missing RFQ or quotation identifier.",
    };
  }

  const existing = await prisma.rfqQuote.findFirst({
    where: {
      id: trimmedQuoteId,
      rfqId: trimmedRfqId,
      rfq: { buyerId },
    },
    select: {
      id: true,
      optionLabel: true,
      unitPrice: true,
      currency: true,
      status: true,
      validUntil: true,
      rfq: {
        select: {
          id: true,
          rfqRef: true,
          title: true,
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
      },
    },
  });

  if (!existing) {
    return { ok: false, status: 404, error: "RFQ or quotation not found." };
  }

  if (existing.rfq.status === "AWARDED") {
    return {
      ok: false,
      status: 409,
      error: "This RFQ has already been awarded.",
    };
  }

  if (existing.rfq.status !== "QUOTED") {
    return {
      ok: false,
      status: 409,
      error: `Quotation cannot be accepted while RFQ status is ${existing.rfq.status}.`,
    };
  }

  if (existing.status !== "SUBMITTED" && existing.status !== "SHORTLISTED") {
    return {
      ok: false,
      status: 409,
      error: `This quotation is ${existing.status} and can no longer be accepted.`,
    };
  }

  if (existing.validUntil && existing.validUntil.getTime() < Date.now()) {
    return {
      ok: false,
      status: 409,
      error: "This quotation has expired. Please request a revised quote.",
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const rfqLock = await tx.rfq.updateMany({
        where: {
          id: trimmedRfqId,
          buyerId,
          status: "QUOTED",
        },
        data: { status: "AWARDED" },
      });

      if (rfqLock.count !== 1) {
        throw new ConflictError(
          "RFQ status changed concurrently. Please refresh and try again.",
        );
      }

      const quoteLock = await tx.rfqQuote.updateMany({
        where: {
          id: trimmedQuoteId,
          rfqId: trimmedRfqId,
          status: { in: ["SUBMITTED", "SHORTLISTED"] },
        },
        data: { status: "ACCEPTED" },
      });

      if (quoteLock.count !== 1) {
        throw new ConflictError(
          "Quotation status changed concurrently. Please refresh and try again.",
        );
      }

      await tx.rfqQuote.updateMany({
        where: {
          rfqId: trimmedRfqId,
          id: { not: trimmedQuoteId },
        },
        data: { status: "REJECTED" },
      });

      const threads = await tx.sourcingThread.findMany({
        where: { rfqId: trimmedRfqId, buyerId },
        select: { id: true },
      });

      if (threads.length > 0) {
        const threadIds = threads.map((t) => t.id);
        await tx.sourcingThread.updateMany({
          where: { id: { in: threadIds } },
          data: { status: "RESOLVED", unreadBuyerCount: 0 },
        });
        await tx.sourcingMessage.updateMany({
          where: {
            threadId: { in: threadIds },
            senderType: "SOURCING_DESK",
            isRead: false,
          },
          data: { isRead: true },
        });
      }
    });

    await sendAdminQuoteAcceptedEmail({
      rfqId: existing.rfq.id,
      rfqRef: existing.rfq.rfqRef,
      rfqTitle: existing.rfq.title,
      quoteId: existing.id,
      quoteLabel: existing.optionLabel,
      unitPrice: existing.unitPrice.toFixed(2),
      currency: existing.currency,
      quantity: existing.rfq.quantity,
      unit: existing.rfq.unit,
      buyerName: existing.rfq.buyer.fullName,
      buyerEmail: existing.rfq.buyer.email,
      companyName: existing.rfq.buyer.buyerProfile?.companyName ?? null,
    });

    return {
      ok: true,
      data: {
        rfqId: trimmedRfqId,
        quoteId: trimmedQuoteId,
        rfqStatus: "AWARDED",
        quoteStatus: "ACCEPTED",
      },
    };
  } catch (error) {
    if (error instanceof ConflictError) {
      return { ok: false, status: 409, error: error.message };
    }
    return {
      ok: false,
      status: 500,
      error: "Unable to accept quotation right now. Please try again.",
    };
  }
}

export type BuyerDealRejectResult =
  | {
      ok: true;
      data: {
        rfqId: string;
        quoteId: string;
        rfqStatus: RfqStatus;
        quoteStatus: QuoteStatus;
      };
    }
  | { ok: false; status: 400 | 404 | 409 | 500 | 503; error: string };

/**
 * Transactionally rejects a quotation and closes the RFQ deal outright (no new revision created):
 * - Marks the chosen quote (and any other active options on the RFQ) REJECTED
 * - Sets rfqs.status = CLOSED
 * - Resolves any linked SourcingThread rows
 * - Notifies Admin non-blockingly via email
 */
export async function rejectBuyerDeal(
  buyerId: string,
  input: {
    rfqId: string;
    quoteId: string;
    reason?: string | null;
  },
): Promise<BuyerDealRejectResult> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      status: 503,
      error: "Database connection is not configured.",
    };
  }

  const trimmedRfqId = input.rfqId.trim();
  const trimmedQuoteId = input.quoteId.trim();
  if (!trimmedRfqId || !trimmedQuoteId) {
    return {
      ok: false,
      status: 400,
      error: "Missing RFQ or quotation identifier.",
    };
  }

  const cleanReason = input.reason ? input.reason.trim().slice(0, 1000) : "";

  const existing = await prisma.rfqQuote.findFirst({
    where: {
      id: trimmedQuoteId,
      rfqId: trimmedRfqId,
      rfq: { buyerId },
    },
    select: {
      id: true,
      optionLabel: true,
      status: true,
      rfq: {
        select: {
          id: true,
          rfqRef: true,
          title: true,
          status: true,
          specifications: true,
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
      },
    },
  });

  if (!existing) {
    return { ok: false, status: 404, error: "RFQ or quotation not found." };
  }

  if (existing.rfq.status === "AWARDED") {
    return {
      ok: false,
      status: 409,
      error: "This RFQ has already been awarded and cannot be rejected.",
    };
  }

  if (existing.rfq.status === "CLOSED") {
    return {
      ok: false,
      status: 409,
      error: "This RFQ has already been closed.",
    };
  }

  if (existing.rfq.status !== "QUOTED") {
    return {
      ok: false,
      status: 409,
      error: `Quotation cannot be rejected while RFQ status is ${existing.rfq.status}.`,
    };
  }

  if (existing.status !== "SUBMITTED" && existing.status !== "SHORTLISTED") {
    return {
      ok: false,
      status: 409,
      error: `This quotation is already ${existing.status}.`,
    };
  }

  const updatedSpecs = cleanReason
    ? existing.rfq.specifications
      ? `${existing.rfq.specifications}\n\n[Deal Rejected by Buyer]: ${cleanReason}`
      : `[Deal Rejected by Buyer]: ${cleanReason}`
    : undefined;

  try {
    await prisma.$transaction(async (tx) => {
      const rfqUpdate = await tx.rfq.updateMany({
        where: {
          id: trimmedRfqId,
          buyerId,
          status: "QUOTED",
        },
        data: {
          status: "CLOSED",
          ...(updatedSpecs !== undefined ? { specifications: updatedSpecs } : {}),
        },
      });
      if (rfqUpdate.count !== 1) {
        throw new ConflictError(
          "RFQ state changed while rejecting. Please refresh and try again.",
        );
      }

      const quoteUpdate = await tx.rfqQuote.updateMany({
        where: {
          id: trimmedQuoteId,
          rfqId: trimmedRfqId,
          status: { in: ["SUBMITTED", "SHORTLISTED"] },
        },
        data: { status: "REJECTED" },
      });
      if (quoteUpdate.count !== 1) {
        throw new ConflictError(
          "Quotation state changed while rejecting. Please refresh and try again.",
        );
      }

      await tx.rfqQuote.updateMany({
        where: {
          rfqId: trimmedRfqId,
          id: { not: trimmedQuoteId },
          status: { in: ["SUBMITTED", "SHORTLISTED"] },
        },
        data: { status: "REJECTED" },
      });

      const threads = await tx.sourcingThread.findMany({
        where: { rfqId: trimmedRfqId, buyerId },
        select: { id: true },
      });
      if (threads.length > 0) {
        const threadIds = threads.map((t) => t.id);
        await tx.sourcingThread.updateMany({
          where: { id: { in: threadIds } },
          data: { status: "RESOLVED", unreadBuyerCount: 0 },
        });
        await tx.sourcingMessage.updateMany({
          where: {
            threadId: { in: threadIds },
            senderType: "SOURCING_DESK",
            isRead: false,
          },
          data: { isRead: true },
        });
      }
    });

    await sendAdminDealRejectedEmail({
      rfqId: existing.rfq.id,
      rfqRef: existing.rfq.rfqRef,
      rfqTitle: existing.rfq.title,
      quoteId: existing.id,
      quoteLabel: existing.optionLabel,
      buyerName: existing.rfq.buyer.fullName,
      buyerEmail: existing.rfq.buyer.email,
      companyName: existing.rfq.buyer.buyerProfile?.companyName ?? null,
      reason: cleanReason || null,
    });

    return {
      ok: true,
      data: {
        rfqId: trimmedRfqId,
        quoteId: trimmedQuoteId,
        rfqStatus: "CLOSED",
        quoteStatus: "REJECTED",
      },
    };
  } catch (error) {
    if (error instanceof ConflictError) {
      return { ok: false, status: 409, error: error.message };
    }
    return {
      ok: false,
      status: 500,
      error: "Unable to reject quotation right now. Please try again.",
    };
  }
}

export type BuyerRejectNegotiateResult =
  | {
      ok: true;
      data: {
        rfqId: string;
        quoteId: string | null;
        quoteStatus: QuoteStatus | null;
        thread: BuyerSourcingThreadRecord;
      };
    }
  | { ok: false; status: number; error: string };

/**
 * Rejects an active quote (optional) and records a buyer negotiation / revision request
 * on the RFQ's SourcingThread (status = WAITING_ON_DESK), then emails Admin non-blockingly.
 */
export async function rejectAndNegotiateBuyerQuote(
  buyerId: string,
  input: { rfqId: string; quoteId?: string | null; message: string },
): Promise<BuyerRejectNegotiateResult> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      status: 503,
      error: "Database connection is not configured.",
    };
  }

  const trimmedRfqId = input.rfqId.trim();
  const trimmedQuoteId = input.quoteId?.trim() || null;
  const trimmedMessage = input.message.trim();

  if (!trimmedRfqId) {
    return { ok: false, status: 400, error: "Missing RFQ identifier." };
  }
  if (!trimmedMessage) {
    return {
      ok: false,
      status: 400,
      error: "Please enter your revision or negotiation details.",
    };
  }
  if (trimmedMessage.length > 2000) {
    return {
      ok: false,
      status: 400,
      error: "Revision message must be 2,000 characters or fewer.",
    };
  }

  const rfq = await prisma.rfq.findFirst({
    where: { id: trimmedRfqId, buyerId },
    select: {
      id: true,
      rfqRef: true,
      title: true,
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

  if (!rfq) {
    return { ok: false, status: 404, error: "RFQ not found." };
  }

  if (rfq.status !== "QUOTED") {
    return {
      ok: false,
      status: 409,
      error: `Revision requests can only be submitted while RFQ status is QUOTED (currently ${rfq.status}).`,
    };
  }

  let quoteLabel: string | null = null;
  if (trimmedQuoteId) {
    const quote = await prisma.rfqQuote.findFirst({
      where: { id: trimmedQuoteId, rfqId: trimmedRfqId },
      select: { id: true, status: true, optionLabel: true },
    });
    if (!quote) {
      return { ok: false, status: 404, error: "Quotation not found." };
    }
    if (quote.status !== "SUBMITTED" && quote.status !== "SHORTLISTED") {
      return {
        ok: false,
        status: 409,
        error: `This quotation is already ${quote.status}.`,
      };
    }
    quoteLabel = quote.optionLabel;
  }

  try {
    const now = new Date();
    const thread = await prisma.$transaction(async (tx) => {
      if (trimmedQuoteId) {
        const quoteLock = await tx.rfqQuote.updateMany({
          where: {
            id: trimmedQuoteId,
            rfqId: trimmedRfqId,
            status: { in: ["SUBMITTED", "SHORTLISTED"] },
          },
          data: { status: "REJECTED" },
        });

        if (quoteLock.count !== 1) {
          throw new ConflictError(
            "Quotation is no longer active. Please refresh and try again.",
          );
        }
      }

      const existingThread = await tx.sourcingThread.findFirst({
        where: { rfqId: trimmedRfqId, buyerId },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });

      const threadId = existingThread
        ? (
            await tx.sourcingThread.update({
              where: { id: existingThread.id },
              data: {
                status: "WAITING_ON_DESK",
                lastMessageAt: now,
                unreadBuyerCount: 0,
              },
              select: { id: true },
            })
          ).id
        : (
            await tx.sourcingThread.create({
              data: {
                buyerId,
                rfqId: trimmedRfqId,
                subject: `Negotiation: ${rfq.title}`.slice(0, 200),
                deskLabel: "Globalbaba Sourcing Desk",
                status: "WAITING_ON_DESK",
                unreadBuyerCount: 0,
                lastMessageAt: now,
              },
              select: { id: true },
            })
          ).id;

      await tx.sourcingMessage.updateMany({
        where: {
          threadId,
          senderType: "SOURCING_DESK",
          isRead: false,
        },
        data: { isRead: true },
      });

      await tx.sourcingMessage.create({
        data: {
          threadId,
          senderType: "BUYER",
          senderUserId: buyerId,
          body: trimmedMessage,
          isRead: true,
        },
      });

      return tx.sourcingThread.findUniqueOrThrow({
        where: { id: threadId },
        select: BUYER_SOURCING_THREAD_SELECT,
      });
    });

    await sendAdminNegotiationEmail({
      rfqId: rfq.id,
      rfqRef: rfq.rfqRef,
      rfqTitle: rfq.title,
      quoteLabel,
      buyerName: rfq.buyer.fullName,
      buyerEmail: rfq.buyer.email,
      companyName: rfq.buyer.buyerProfile?.companyName ?? null,
      message: trimmedMessage,
    });

    return {
      ok: true,
      data: {
        rfqId: trimmedRfqId,
        quoteId: trimmedQuoteId,
        quoteStatus: trimmedQuoteId ? "REJECTED" : null,
        thread: serializeBuyerSourcingThread(thread),
      },
    };
  } catch (error) {
    if (error instanceof ConflictError) {
      return { ok: false, status: 409, error: error.message };
    }
    return {
      ok: false,
      status: 500,
      error: "Unable to submit revision request right now. Please try again.",
    };
  }
}

export interface BuyerSourcingThreadListItem {
  id: string;
  buyerId: string;
  rfqId: string | null;
  subject: string;
  deskLabel: string;
  status: ThreadStatus;
  unreadBuyerCount: number;
  lastMessageAt: string;
  createdAt: string;
  latestMessage: BuyerSourcingMessageRecord | null;
}

/**
 * Lists all Globalbaba Sourcing Desk threads owned by the authenticated buyer, newest activity first.
 */
export async function listBuyerSourcingThreads(
  buyerId: string,
): Promise<BuyerSourcingThreadListItem[]> {
  if (!process.env.DATABASE_URL) {
    return [];
  }

  const rows = await prisma.sourcingThread.findMany({
    where: { buyerId },
    orderBy: { lastMessageAt: "desc" },
    select: {
      id: true,
      buyerId: true,
      rfqId: true,
      subject: true,
      deskLabel: true,
      status: true,
      unreadBuyerCount: true,
      lastMessageAt: true,
      createdAt: true,
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: BUYER_SOURCING_MESSAGE_SELECT,
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    buyerId: row.buyerId,
    rfqId: row.rfqId,
    subject: row.subject,
    deskLabel: row.deskLabel,
    status: row.status,
    unreadBuyerCount: row.unreadBuyerCount,
    lastMessageAt: row.lastMessageAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    latestMessage: row.messages[0]
      ? serializeBuyerSourcingMessage(row.messages[0])
      : null,
  }));
}

export type SendBuyerThreadMessageResult =
  | {
      ok: true;
      data: {
        message: BuyerSourcingMessageRecord & {
          threadId: string;
          senderUserId: string | null;
        };
        threadStatus: ThreadStatus;
      };
    }
  | { ok: false; status: number; error: string };

/**
 * Appends a buyer message to an owned SourcingThread, sets status = WAITING_ON_DESK,
 * resets unreadBuyerCount = 0, and marks prior SOURCING_DESK messages as read.
 */
export async function sendBuyerSourcingMessage(
  buyerId: string,
  threadId: string,
  body: string,
  attachmentUrls: string[] = [],
): Promise<SendBuyerThreadMessageResult> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      status: 503,
      error: "Database connection is not configured.",
    };
  }

  const trimmedThreadId = threadId.trim();
  const trimmedBody = body.trim();
  if (!trimmedThreadId) {
    return { ok: false, status: 400, error: "Missing thread identifier." };
  }
  if (!trimmedBody) {
    return { ok: false, status: 400, error: "Message body cannot be empty." };
  }
  if (trimmedBody.length > 2000) {
    return {
      ok: false,
      status: 400,
      error: "Message must be 2,000 characters or fewer.",
    };
  }

  const sanitizedAttachments = attachmentUrls
    .filter((u): u is string => typeof u === "string" && u.trim().length > 0)
    .map((u) => u.trim().slice(0, 500))
    .slice(0, 10);

  const thread = await prisma.sourcingThread.findFirst({
    where: { id: trimmedThreadId, buyerId },
    select: {
      id: true,
      status: true,
      rfq: {
        select: {
          id: true,
          rfqRef: true,
          title: true,
          status: true,
        },
      },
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

  if (!thread) {
    return { ok: false, status: 404, error: "Sourcing thread not found." };
  }

  if (
    thread.status === "RESOLVED" ||
    thread.rfq?.status === "AWARDED" ||
    thread.rfq?.status === "CLOSED" ||
    thread.rfq?.status === "EXPIRED"
  ) {
    return {
      ok: false,
      status: 409,
      error: "This sourcing thread is resolved and no longer accepts messages.",
    };
  }

  try {
    const now = new Date();
    const created = await prisma.$transaction(async (tx) => {
      await tx.sourcingThread.update({
        where: { id: thread.id },
        data: {
          status: "WAITING_ON_DESK",
          unreadBuyerCount: 0,
          lastMessageAt: now,
        },
      });

      await tx.sourcingMessage.updateMany({
        where: {
          threadId: thread.id,
          senderType: "SOURCING_DESK",
          isRead: false,
        },
        data: { isRead: true },
      });

      return tx.sourcingMessage.create({
        data: {
          threadId: thread.id,
          senderType: "BUYER",
          senderUserId: buyerId,
          body: trimmedBody,
          attachmentUrls: sanitizedAttachments,
          isRead: true,
        },
        select: {
          ...BUYER_SOURCING_MESSAGE_SELECT,
          threadId: true,
          senderUserId: true,
        },
      });
    });

    if (thread.rfq) {
      await sendAdminNegotiationEmail({
        rfqId: thread.rfq.id,
        rfqRef: thread.rfq.rfqRef,
        rfqTitle: thread.rfq.title,
        buyerName: thread.buyer.fullName,
        buyerEmail: thread.buyer.email,
        companyName: thread.buyer.buyerProfile?.companyName ?? null,
        message: trimmedBody,
        kind: "MESSAGE",
      });
    }

    return {
      ok: true,
      data: {
        message: {
          ...serializeBuyerSourcingMessage(created),
          threadId: created.threadId,
          senderUserId: created.senderUserId,
        },
        threadStatus: "WAITING_ON_DESK",
      },
    };
  } catch {
    return {
      ok: false,
      status: 500,
      error: "Unable to send message right now. Please try again.",
    };
  }
}

/**
 * Resets unreadBuyerCount = 0 and marks unread SOURCING_DESK messages as read for a buyer-owned thread.
 */
export async function markBuyerThreadRead(
  buyerId: string,
  threadId: string,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      status: 503,
      error: "Database connection is not configured.",
    };
  }

  const trimmedThreadId = threadId.trim();
  if (!trimmedThreadId) {
    return { ok: false, status: 400, error: "Missing thread identifier." };
  }

  const thread = await prisma.sourcingThread.findFirst({
    where: { id: trimmedThreadId, buyerId },
    select: { id: true },
  });

  if (!thread) {
    return { ok: false, status: 404, error: "Sourcing thread not found." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.sourcingThread.update({
      where: { id: thread.id },
      data: { unreadBuyerCount: 0 },
    });
    await tx.sourcingMessage.updateMany({
      where: {
        threadId: thread.id,
        senderType: "SOURCING_DESK",
        isRead: false,
      },
      data: { isRead: true },
    });
  });

  return { ok: true };
}

/**
 * Loads a single buyer-owned RFQ (and optional quote) for the dedicated negotiation / revision page.
 */
export async function getBuyerRfqForNegotiation(
  buyerId: string,
  rfqId: string,
  quoteId?: string | null,
): Promise<{
  rfq: BuyerRfqRecord;
  targetQuote: BuyerRfqQuoteRecord | null;
} | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  const trimmedRfqId = rfqId.trim();
  if (!trimmedRfqId) {
    return null;
  }

  const row = await prisma.rfq.findFirst({
    where: { id: trimmedRfqId, buyerId },
    select: RFQ_SELECT,
  });

  if (!row) {
    return null;
  }

  const rfq = serializeRfq(row);
  const trimmedQuoteId = quoteId?.trim();
  const targetQuote = trimmedQuoteId
    ? (rfq.quotes.find((q) => q.id === trimmedQuoteId) ?? null)
    : (rfq.quotes.find(
        (q) => q.status === "SUBMITTED" || q.status === "SHORTLISTED",
      ) ?? null);

  return { rfq, targetQuote };
}

export interface CreateNegotiationRevisionInput {
  rfqId: string;
  quoteId?: string | null;
  title?: string | null;
  quantity: number;
  targetUnitPrice: string | null;
  currency: string;
  deliveryLocation: string | null;
  expiresAt: Date | null;
  specifications: string | null;
  reason?: string | null;
}

export type CreateNegotiationRevisionResult =
  | {
      ok: true;
      data: {
        newRfq: BuyerRfqRecord;
        oldRfqId: string;
        oldRfqStatus: RfqStatus;
        rejectedQuoteId: string | null;
      };
    }
  | { ok: false; status: number; error: string };

/**
 * Rejects an active quote on a QUOTED RFQ, marks the old RFQ CLOSED, and creates
 * a brand-new OPEN Revision RFQ (Rev N+1) linked via parentRfqId for Admin to quote.
 * Does NOT touch sourcing_threads (direct chat remains separate).
 */
export async function createNegotiationRevisionRfq(
  buyerId: string,
  input: CreateNegotiationRevisionInput,
): Promise<CreateNegotiationRevisionResult> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      status: 503,
      error: "Database connection is not configured.",
    };
  }

  const trimmedRfqId = input.rfqId.trim();
  const trimmedQuoteId = input.quoteId?.trim() || null;
  if (!trimmedRfqId) {
    return { ok: false, status: 400, error: "Missing RFQ identifier." };
  }

  if (
    !Number.isInteger(input.quantity) ||
    input.quantity < 1 ||
    input.quantity > 1_000_000
  ) {
    return {
      ok: false,
      status: 400,
      error: "Quantity must be a whole number between 1 and 1,000,000.",
    };
  }

  const oldRfq = await prisma.rfq.findFirst({
    where: { id: trimmedRfqId, buyerId },
    select: {
      id: true,
      rfqRef: true,
      parentRfqId: true,
      revisionNumber: true,
      title: true,
      categoryId: true,
      subcategory: true,
      unit: true,
      attachmentUrls: true,
      status: true,
      buyer: {
        select: {
          fullName: true,
          email: true,
          phone: true,
          buyerProfile: {
            select: {
              companyName: true,
              gstNumber: true,
            },
          },
        },
      },
    },
  });

  if (!oldRfq) {
    return { ok: false, status: 404, error: "RFQ not found." };
  }

  if (oldRfq.status !== "QUOTED") {
    return {
      ok: false,
      status: 409,
      error: `A negotiated revision can only be created from a QUOTED RFQ (currently ${oldRfq.status}).`,
    };
  }

  if (trimmedQuoteId) {
    const quote = await prisma.rfqQuote.findFirst({
      where: { id: trimmedQuoteId, rfqId: oldRfq.id },
      select: { id: true, status: true },
    });
    if (!quote) {
      return { ok: false, status: 404, error: "Quotation not found." };
    }
    if (quote.status !== "SUBMITTED" && quote.status !== "SHORTLISTED") {
      return {
        ok: false,
        status: 409,
        error: `This quotation is already ${quote.status}.`,
      };
    }
  }

  const rootRfqId = oldRfq.parentRfqId ?? oldRfq.id;

  const [maxRevAgg, awardedCheck] = await Promise.all([
    prisma.rfq.aggregate({
      where: { OR: [{ id: rootRfqId }, { parentRfqId: rootRfqId }] },
      _max: { revisionNumber: true },
    }),
    prisma.rfq.findFirst({
      where: {
        OR: [{ id: rootRfqId }, { parentRfqId: rootRfqId }],
        status: "AWARDED",
      },
      select: { id: true },
    }),
  ]);

  if (awardedCheck) {
    return {
      ok: false,
      status: 409,
      error: "This RFQ has already been awarded and cannot be negotiated.",
    };
  }

  const nextRevisionNumber =
    (maxRevAgg._max.revisionNumber ?? oldRfq.revisionNumber) + 1;
  const cleanTitle = (input.title?.trim() || oldRfq.title).slice(0, 200);
  const cleanReason = input.reason?.trim() || "";
  const baseSpecs = input.specifications?.trim() || "";
  const mergedSpecs = cleanReason
    ? baseSpecs
      ? `${baseSpecs}\n\n[Negotiation / Counter-Offer Note (Rev ${nextRevisionNumber})]: ${cleanReason}`
      : `[Negotiation / Counter-Offer Note (Rev ${nextRevisionNumber})]: ${cleanReason}`
    : baseSpecs || null;

  try {
    const createdRow = await prisma.$transaction(async (tx) => {
      if (trimmedQuoteId) {
        const quoteLock = await tx.rfqQuote.updateMany({
          where: {
            id: trimmedQuoteId,
            rfqId: oldRfq.id,
            status: { in: ["SUBMITTED", "SHORTLISTED"] },
          },
          data: { status: "REJECTED" },
        });
        if (quoteLock.count !== 1) {
          throw new ConflictError(
            "Quotation is no longer active. Please refresh and try again.",
          );
        }
      }

      // Keep the parent RFQ in QUOTED status (do not close it until its validUntil/expiry passes).
      const parentCheck = await tx.rfq.findFirst({
        where: {
          id: oldRfq.id,
          buyerId,
          status: "QUOTED",
        },
        select: { id: true },
      });
      if (!parentCheck) {
        throw new ConflictError(
          "RFQ status changed concurrently. Please refresh and try again.",
        );
      }

      let newRfqRow;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const rfqRef = crypto
          .randomUUID()
          .replace(/-/g, "")
          .slice(0, 10)
          .toUpperCase();
        try {
          newRfqRow = await tx.rfq.create({
            data: {
              rfqRef,
              parentRfqId: rootRfqId,
              revisionNumber: nextRevisionNumber,
              rejectedQuoteId: trimmedQuoteId,
              buyerId,
              title: cleanTitle,
              categoryId: oldRfq.categoryId,
              subcategory: oldRfq.subcategory,
              quantity: input.quantity,
              unit: oldRfq.unit,
              targetUnitPrice: input.targetUnitPrice,
              currency: input.currency,
              specifications: mergedSpecs ? mergedSpecs.slice(0, 4000) : null,
              attachmentUrls: oldRfq.attachmentUrls,
              deliveryLocation: input.deliveryLocation,
              status: "OPEN",
              expiresAt: input.expiresAt,
            },
            select: RFQ_SELECT,
          });
          break;
        } catch (err) {
          if (
            err instanceof Prisma.PrismaClientKnownRequestError &&
            err.code === "P2002" &&
            attempt < 2
          ) {
            continue;
          }
          throw err;
        }
      }

      if (!newRfqRow) {
        throw new Error("Failed to create revision RFQ.");
      }

      return newRfqRow;
    });

    const serializedNewRfq = serializeRfq(createdRow);

    await sendAdminNewRfqEmail({
      rfqId: serializedNewRfq.id,
      title: `[Rev ${nextRevisionNumber} · Negotiated] ${serializedNewRfq.title}`,
      categoryId: serializedNewRfq.categoryId,
      subcategory: serializedNewRfq.subcategory,
      quantity: serializedNewRfq.quantity,
      unit: serializedNewRfq.unit,
      targetUnitPrice: serializedNewRfq.targetUnitPrice,
      currency: serializedNewRfq.currency,
      deliveryLocation: serializedNewRfq.deliveryLocation,
      expiresAt: serializedNewRfq.expiresAt,
      specifications: serializedNewRfq.specifications,
      buyerName: oldRfq.buyer.fullName,
      buyerEmail: oldRfq.buyer.email,
      buyerPhone: oldRfq.buyer.phone,
      companyName: oldRfq.buyer.buyerProfile?.companyName ?? null,
      gstNumber: oldRfq.buyer.buyerProfile?.gstNumber ?? null,
    });

    return {
      ok: true,
      data: {
        newRfq: serializedNewRfq,
        oldRfqId: oldRfq.id,
        oldRfqStatus: oldRfq.status,
        rejectedQuoteId: trimmedQuoteId,
      },
    };
  } catch (error) {
    if (error instanceof ConflictError) {
      return { ok: false, status: 409, error: error.message };
    }
    return {
      ok: false,
      status: 500,
      error: "Unable to submit negotiated revision RFQ right now.",
    };
  }
}

export type BuyerRfqChatResult =
  | {
      ok: true;
      data: {
        rfqId: string;
        rfqTitle: string;
        rfqStatus: RfqStatus;
        thread: BuyerSourcingThreadRecord;
      };
    }
  | { ok: false; status: number; error: string };

/**
 * Opens (or creates) the dedicated per-RFQ Direct Chat thread for a buyer-owned RFQ
 * and marks any unread SOURCING_DESK messages as read.
 */
export async function getOrCreateBuyerRfqChatThread(
  buyerId: string,
  rfqId: string,
): Promise<BuyerRfqChatResult> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      status: 503,
      error: "Database connection is not configured.",
    };
  }

  const trimmedRfqId = rfqId.trim();
  if (!trimmedRfqId) {
    return { ok: false, status: 400, error: "Missing RFQ identifier." };
  }

  const rfq = await prisma.rfq.findFirst({
    where: { id: trimmedRfqId, buyerId },
    select: { id: true, parentRfqId: true, title: true, status: true },
  });

  if (!rfq) {
    return { ok: false, status: 404, error: "RFQ not found." };
  }

  const chatRfqId = rfq.parentRfqId ?? rfq.id;

  const thread = await prisma.$transaction(async (tx) => {
    const existing = await tx.sourcingThread.findFirst({
      where: { rfqId: chatRfqId, buyerId },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    const threadId = existing
      ? existing.id
      : (
          await tx.sourcingThread.create({
            data: {
              buyerId,
              rfqId: chatRfqId,
              subject: `Direct Chat: ${rfq.title}`.slice(0, 200),
              deskLabel: "Globalbaba Sourcing Desk",
              status: "OPEN",
              unreadBuyerCount: 0,
            },
            select: { id: true },
          })
        ).id;

    await tx.sourcingThread.update({
      where: { id: threadId },
      data: { unreadBuyerCount: 0 },
    });
    await tx.sourcingMessage.updateMany({
      where: {
        threadId,
        senderType: "SOURCING_DESK",
        isRead: false,
      },
      data: { isRead: true },
    });

    return tx.sourcingThread.findUniqueOrThrow({
      where: { id: threadId },
      select: BUYER_SOURCING_THREAD_SELECT,
    });
  });

  return {
    ok: true,
    data: {
      rfqId: rfq.id,
      rfqTitle: rfq.title,
      rfqStatus: rfq.status,
      thread: serializeBuyerSourcingThread(thread),
    },
  };
}

/**
 * Sends a direct buyer message on a specific RFQ's chat thread (creates thread if needed).
 */
export async function sendBuyerRfqChatMessage(
  buyerId: string,
  rfqId: string,
  body: string,
  attachmentUrls: string[] = [],
): Promise<SendBuyerThreadMessageResult> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      status: 503,
      error: "Database connection is not configured.",
    };
  }

  const trimmedRfqId = rfqId.trim();
  const trimmedBody = body.trim();
  if (!trimmedRfqId) {
    return { ok: false, status: 400, error: "Missing RFQ identifier." };
  }
  if (!trimmedBody) {
    return { ok: false, status: 400, error: "Message body cannot be empty." };
  }
  if (trimmedBody.length > 2000) {
    return {
      ok: false,
      status: 400,
      error: "Message must be 2,000 characters or fewer.",
    };
  }

  const chatInit = await getOrCreateBuyerRfqChatThread(buyerId, trimmedRfqId);
  if (!chatInit.ok) {
    return chatInit;
  }

  return sendBuyerSourcingMessage(
    buyerId,
    chatInit.data.thread.id,
    trimmedBody,
    attachmentUrls,
  );
}
