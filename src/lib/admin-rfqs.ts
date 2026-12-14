import { Prisma, type RfqStatus } from "@prisma/client";
import { normalizeRfqStatusFilter } from "@/lib/buyer-rfqs";
import { prisma } from "@/lib/prisma";

const ADMIN_RFQ_SELECT = {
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
  deliveryLocation: true,
  status: true,
  expiresAt: true,
  createdAt: true,
  updatedAt: true,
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

export interface AdminRfqRecord {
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
  updatedAt: string;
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

function serializeAdminRfq(
  row: Prisma.RfqGetPayload<{ select: typeof ADMIN_RFQ_SELECT }>,
): AdminRfqRecord {
  return {
    id: row.id,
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
    deliveryLocation: row.deliveryLocation,
    status: row.status,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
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
export async function listAllRfqsForAdmin(): Promise<AdminRfqRecord[]> {
  if (!process.env.DATABASE_URL) {
    return [];
  }

  const rows = await prisma.rfq.findMany({
    orderBy: { createdAt: "desc" },
    select: ADMIN_RFQ_SELECT,
  });

  return rows.map(serializeAdminRfq);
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
