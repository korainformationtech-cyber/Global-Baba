import { Prisma } from "@prisma/client";
import { CATEGORIES } from "@/data/shell-data";
import { prisma } from "@/lib/prisma";
import {
  BUSINESS_TYPE_OPTIONS,
  type BuyerBusinessType,
} from "@/types/auth";

const VALID_BUSINESS_TYPE_SET = new Set<BuyerBusinessType>(
  BUSINESS_TYPE_OPTIONS.map((option) => option.value),
);

const VALID_CATEGORY_ID_SET = new Set<string>(CATEGORIES.map((cat) => cat.id));

export const BUYER_PROFILE_RECORD_SELECT = {
  id: true,
  email: true,
  phone: true,
  fullName: true,
  avatarUrl: true,
  role: true,
  status: true,
  onboardingCompleted: true,
  preferredLanguage: true,
  preferredCurrency: true,
  countryCode: true,
  buyerProfile: {
    select: {
      id: true,
      userId: true,
      companyName: true,
      businessType: true,
      gstNumber: true,
      taxId: true,
      verificationStatus: true,
      interestedCategories: true,
      annualPurchaseRange: true,
      updatedAt: true,
    },
  },
} as const;

export interface BuyerProfilePayload {
  user: {
    id: string;
    email: string;
    phone: string | null;
    fullName: string | null;
    avatarUrl: string | null;
    role: string;
    status: string;
    onboardingCompleted: boolean;
    preferredLanguage: string;
    preferredCurrency: string;
    countryCode: string;
  };
  buyerProfile: {
    id: string;
    userId: string;
    companyName: string | null;
    businessType: BuyerBusinessType;
    gstNumber: string | null;
    taxId: string | null;
    verificationStatus: string;
    interestedCategories: string[];
    annualPurchaseRange: string | null;
    updatedAt: string;
  } | null;
}

export interface ValidatedBuyerProfileUpdate {
  fullName?: string;
  phone?: string | null;
  preferredLanguage?: string;
  preferredCurrency?: string;
  countryCode?: string;
  companyName?: string;
  businessType?: BuyerBusinessType;
  gstNumber?: string | null;
  taxId?: string | null;
  interestedCategories?: string[];
  annualPurchaseRange?: string | null;
}

type ParseResult =
  | { ok: true; data: ValidatedBuyerProfileUpdate }
  | { ok: false; error: string };

function normalizeOptionalText(
  value: unknown,
  { uppercase = false, maxLength = 64 }: { uppercase?: boolean; maxLength?: number } = {},
): { valid: true; value: string | null } | { valid: false; error: string } {
  if (value === null || value === undefined) {
    return { valid: true, value: null };
  }
  if (typeof value !== "string") {
    return { valid: false, error: "Invalid text field value." };
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return { valid: true, value: null };
  }
  if (trimmed.length > maxLength) {
    return {
      valid: false,
      error: `Field value must be ${maxLength} characters or fewer.`,
    };
  }
  return { valid: true, value: uppercase ? trimmed.toUpperCase() : trimmed };
}

/**
 * Validates and normalizes buyer profile updates from either FormData or JSON API payloads.
 */
export function parseBuyerProfileUpdate(
  raw: Record<string, unknown>,
  options: { requireCoreFields?: boolean } = {},
): ParseResult {
  const { requireCoreFields = false } = options;
  const data: ValidatedBuyerProfileUpdate = {};

  if (requireCoreFields || "fullName" in raw) {
    const rawName = typeof raw.fullName === "string" ? raw.fullName.trim() : "";
    if (!rawName) {
      return { ok: false, error: "Contact name is required." };
    }
    if (rawName.length > 120) {
      return { ok: false, error: "Contact name must be 120 characters or fewer." };
    }
    data.fullName = rawName;
  }

  if (requireCoreFields || "companyName" in raw) {
    const rawCompany =
      typeof raw.companyName === "string" ? raw.companyName.trim() : "";
    if (!rawCompany) {
      return { ok: false, error: "Company name is required." };
    }
    if (rawCompany.length > 160) {
      return { ok: false, error: "Company name must be 160 characters or fewer." };
    }
    data.companyName = rawCompany;
  }

  if (requireCoreFields || "businessType" in raw) {
    const rawBusinessType =
      typeof raw.businessType === "string"
        ? raw.businessType.trim().toUpperCase()
        : "";
    if (!VALID_BUSINESS_TYPE_SET.has(rawBusinessType as BuyerBusinessType)) {
      return { ok: false, error: "Please select a valid business type." };
    }
    data.businessType = rawBusinessType as BuyerBusinessType;
  }

  if ("phone" in raw) {
    const phone = normalizeOptionalText(raw.phone, { maxLength: 32 });
    if (!phone.valid) {
      return { ok: false, error: phone.error };
    }
    data.phone = phone.value;
  }

  if ("gstNumber" in raw) {
    const gst = normalizeOptionalText(raw.gstNumber, {
      uppercase: true,
      maxLength: 32,
    });
    if (!gst.valid) {
      return { ok: false, error: gst.error };
    }
    data.gstNumber = gst.value;
  }

  if ("taxId" in raw) {
    const tax = normalizeOptionalText(raw.taxId, {
      uppercase: true,
      maxLength: 32,
    });
    if (!tax.valid) {
      return { ok: false, error: tax.error };
    }
    data.taxId = tax.value;
  }

  if ("annualPurchaseRange" in raw) {
    const range = normalizeOptionalText(raw.annualPurchaseRange, { maxLength: 64 });
    if (!range.valid) {
      return { ok: false, error: range.error };
    }
    data.annualPurchaseRange = range.value;
  }

  if ("preferredLanguage" in raw && raw.preferredLanguage !== undefined) {
    if (typeof raw.preferredLanguage !== "string" || !raw.preferredLanguage.trim()) {
      return { ok: false, error: "Invalid preferred language." };
    }
    data.preferredLanguage = raw.preferredLanguage.trim().slice(0, 12);
  }

  if ("preferredCurrency" in raw && raw.preferredCurrency !== undefined) {
    if (typeof raw.preferredCurrency !== "string" || !raw.preferredCurrency.trim()) {
      return { ok: false, error: "Invalid preferred currency." };
    }
    data.preferredCurrency = raw.preferredCurrency.trim().toUpperCase().slice(0, 8);
  }

  if ("countryCode" in raw && raw.countryCode !== undefined) {
    if (typeof raw.countryCode !== "string" || !raw.countryCode.trim()) {
      return { ok: false, error: "Invalid country code." };
    }
    data.countryCode = raw.countryCode.trim().toUpperCase().slice(0, 8);
  }

  if ("interestedCategories" in raw) {
    if (!Array.isArray(raw.interestedCategories)) {
      return { ok: false, error: "Interested categories must be a list." };
    }
    const unique: string[] = [];
    const seen = new Set<string>();
    for (const item of raw.interestedCategories) {
      if (typeof item !== "string") {
        return { ok: false, error: "Invalid category selection." };
      }
      const slug = item.trim();
      if (!slug) continue;
      if (!VALID_CATEGORY_ID_SET.has(slug)) {
        return { ok: false, error: `Unknown category: ${slug}` };
      }
      if (!seen.has(slug)) {
        seen.add(slug);
        unique.push(slug);
      }
    }
    data.interestedCategories = unique;
  }

  return { ok: true, data };
}

function serializeBuyerRecord(
  record: Prisma.UserGetPayload<{ select: typeof BUYER_PROFILE_RECORD_SELECT }>,
): BuyerProfilePayload {
  return {
    user: {
      id: record.id,
      email: record.email,
      phone: record.phone,
      fullName: record.fullName,
      avatarUrl: record.avatarUrl,
      role: record.role,
      status: record.status,
      onboardingCompleted: record.onboardingCompleted,
      preferredLanguage: record.preferredLanguage,
      preferredCurrency: record.preferredCurrency,
      countryCode: record.countryCode,
    },
    buyerProfile: record.buyerProfile
      ? {
          id: record.buyerProfile.id,
          userId: record.buyerProfile.userId,
          companyName: record.buyerProfile.companyName,
          businessType: record.buyerProfile.businessType,
          gstNumber: record.buyerProfile.gstNumber,
          taxId: record.buyerProfile.taxId,
          verificationStatus: record.buyerProfile.verificationStatus,
          interestedCategories: record.buyerProfile.interestedCategories,
          annualPurchaseRange: record.buyerProfile.annualPurchaseRange,
          updatedAt: record.buyerProfile.updatedAt.toISOString(),
        }
      : null,
  };
}

/**
 * Fetches the buyer's combined public.users and public.buyer_profiles record.
 */
export async function getBuyerProfileRecord(
  userId: string,
): Promise<BuyerProfilePayload | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  const record = await prisma.user.findUnique({
    where: { id: userId },
    select: BUYER_PROFILE_RECORD_SELECT,
  });

  return record ? serializeBuyerRecord(record) : null;
}

type UpdateResult =
  | { ok: true; data: BuyerProfilePayload }
  | { ok: false; status: number; error: string };

/**
 * Atomically updates public.users and upserts public.buyer_profiles in Supabase Postgres via Prisma.
 */
export async function updateBuyerProfileRecord(
  userId: string,
  input: ValidatedBuyerProfileUpdate,
): Promise<UpdateResult> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      status: 503,
      error: "Database connection is not configured.",
    };
  }

  const profileId = `bp_${userId.replace(/-/g, "")}`;

  try {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.preferredLanguage !== undefined
          ? { preferredLanguage: input.preferredLanguage }
          : {}),
        ...(input.preferredCurrency !== undefined
          ? { preferredCurrency: input.preferredCurrency }
          : {}),
        ...(input.countryCode !== undefined
          ? { countryCode: input.countryCode }
          : {}),
        buyerProfile: {
          upsert: {
            create: {
              id: profileId,
              companyName: input.companyName ?? null,
              businessType: input.businessType ?? "INDIVIDUAL",
              gstNumber: input.gstNumber ?? null,
              taxId: input.taxId ?? null,
              interestedCategories: input.interestedCategories ?? [],
              annualPurchaseRange: input.annualPurchaseRange ?? null,
            },
            update: {
              ...(input.companyName !== undefined
                ? { companyName: input.companyName }
                : {}),
              ...(input.businessType !== undefined
                ? { businessType: input.businessType }
                : {}),
              ...(input.gstNumber !== undefined
                ? { gstNumber: input.gstNumber }
                : {}),
              ...(input.taxId !== undefined ? { taxId: input.taxId } : {}),
              ...(input.interestedCategories !== undefined
                ? { interestedCategories: input.interestedCategories }
                : {}),
              ...(input.annualPurchaseRange !== undefined
                ? { annualPurchaseRange: input.annualPurchaseRange }
                : {}),
            },
          },
        },
      },
      select: BUYER_PROFILE_RECORD_SELECT,
    });

    return { ok: true, data: serializeBuyerRecord(updated) };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          ok: false,
          status: 409,
          error: "That phone number is already linked to another account.",
        };
      }
      if (error.code === "P2025") {
        return {
          ok: false,
          status: 404,
          error: "Buyer account record was not found.",
        };
      }
    }
    return {
      ok: false,
      status: 500,
      error: "Unable to save profile changes right now. Please try again.",
    };
  }
}
