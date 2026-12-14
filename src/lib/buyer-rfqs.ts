import { Prisma, type RfqStatus } from "@prisma/client";
import { CATEGORIES } from "@/data/shell-data";
import { sendAdminNewRfqEmail } from "@/lib/admin-rfq-email";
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

const RFQ_SELECT = {
  id: true,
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
  _count: {
    select: {
      quotes: true,
    },
  },
} as const;

export interface BuyerRfqRecord {
  id: string;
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

function serializeRfq(
  row: Prisma.RfqGetPayload<{ select: typeof RFQ_SELECT }>,
): BuyerRfqRecord {
  return {
    id: row.id,
    buyerId: row.buyerId,
    title: row.title,
    categoryId: row.categoryId,
    subcategory: row.subcategory,
    quantity: row.quantity,
    unit: row.unit,
    targetUnitPrice: row.targetUnitPrice
      ? row.targetUnitPrice.toFixed(2)
      : null,
    currency: row.currency,
    specifications: row.specifications,
    attachmentUrls: row.attachmentUrls,
    deliveryLocation: row.deliveryLocation,
    status: row.status,
    quoteCount: row._count.quotes,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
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
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.categoryId && VALID_CATEGORY_IDS.has(filters.categoryId)
        ? { categoryId: filters.categoryId }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    select: RFQ_SELECT,
  });

  return rows.map(serializeRfq);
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
    const created = await prisma.rfq.create({
      data: {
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
