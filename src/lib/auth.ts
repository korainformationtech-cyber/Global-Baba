import type { User as SupabaseAuthUser } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { BuyerBusinessType, BuyerSession } from "@/types/auth";

const VALID_BUSINESS_TYPES = new Set<BuyerBusinessType>([
  "MANUFACTURER",
  "WHOLESALER",  
  "RETAILER",
  "CONTRACTOR",
  "INSTITUTION",
  "INDIVIDUAL",
]);

export function normalizeBusinessType(raw?: string | null): BuyerBusinessType {
  const upper = raw?.trim().toUpperCase() as BuyerBusinessType | undefined;
  if (upper && VALID_BUSINESS_TYPES.has(upper)) {
    return upper;
  }
  return "INDIVIDUAL";
}

interface SyncUserOverrides {
  fullName?: string | null;
  phone?: string | null;
  companyName?: string | null;
  businessType?: string | null;
}

/**
 * Fallback/idempotent sync between verified Supabase auth user and Prisma public.users / buyer_profiles.
 */
export async function syncBuyerUserFromAuth(
  authUser: SupabaseAuthUser,
  overrides: SyncUserOverrides = {},
): Promise<void> {
  if (!process.env.DATABASE_URL) {
    return;
  }

  const metadata = (authUser.user_metadata ?? {}) as Record<string, unknown>;
  const fullName =
    overrides.fullName?.trim() ||
    (typeof metadata.full_name === "string" ? metadata.full_name.trim() : "") ||
    (typeof metadata.name === "string" ? metadata.name.trim() : "") ||
    null;
  const avatarUrl =
    (typeof metadata.avatar_url === "string" ? metadata.avatar_url.trim() : "") ||
    (typeof metadata.picture === "string" ? metadata.picture.trim() : "") ||
    null;
  const phone =
    overrides.phone?.trim() ||
    authUser.phone?.trim() ||
    (typeof metadata.phone === "string" ? metadata.phone.trim() : "") ||
    null;
  const companyName =
    overrides.companyName?.trim() ||
    (typeof metadata.company_name === "string"
      ? metadata.company_name.trim()
      : "") ||
    null;
  const businessType = normalizeBusinessType(
    overrides.businessType ??
      (typeof metadata.business_type === "string"
        ? metadata.business_type
        : null),
  );
  const email = authUser.email ?? `${authUser.id}@phone.globalbaba.local`;

  await prisma.user.upsert({
    where: { id: authUser.id },
    create: {
      id: authUser.id,
      email,
      phone,
      fullName,
      avatarUrl,
      buyerProfile: {
        create: {
          companyName,
          businessType,
        },
      },
    },
    update: {
      email,
      ...(overrides.phone?.trim() ? { phone: overrides.phone.trim() } : {}),
      ...(overrides.fullName?.trim()
        ? { fullName: overrides.fullName.trim() }
        : {}),
      ...(avatarUrl ? { avatarUrl } : {}),
      buyerProfile: {
        upsert: {
          create: {
            companyName,
            businessType,
          },
          update: {
            ...(overrides.companyName?.trim()
              ? { companyName: overrides.companyName.trim() }
              : {}),
            ...(overrides.businessType ? { businessType } : {}),
          },
        },
      },
    },
  });
}

function buildFallbackSession(authUser: SupabaseAuthUser): BuyerSession {
  const metadata = (authUser.user_metadata ?? {}) as Record<string, unknown>;
  const fullName =
    (typeof metadata.full_name === "string" ? metadata.full_name.trim() : "") ||
    (typeof metadata.name === "string" ? metadata.name.trim() : "") ||
    null;
  const avatarUrl =
    (typeof metadata.avatar_url === "string" ? metadata.avatar_url.trim() : "") ||
    (typeof metadata.picture === "string" ? metadata.picture.trim() : "") ||
    null;
  const companyName =
    (typeof metadata.company_name === "string"
      ? metadata.company_name.trim()
      : "") || null;
  const businessType = normalizeBusinessType(
    typeof metadata.business_type === "string" ? metadata.business_type : null,
  );

  return {
    id: authUser.id,
    email: authUser.email ?? "",
    phone:
      authUser.phone ??
      (typeof metadata.phone === "string" ? metadata.phone : null),
    fullName,
    avatarUrl,
    role: "BUYER",
    onboardingCompleted: false,
    preferredLanguage: "en",
    preferredCurrency: "INR",
    countryCode: "IN",
    buyerProfile: {
      companyName,
      businessType,
      gstNumber: null,
      taxId: null,
      verificationStatus: "UNVERIFIED",
      interestedCategories: [],
    },
  };
}

const USER_SESSION_SELECT = {
  id: true,
  email: true,
  phone: true,
  fullName: true,
  avatarUrl: true,
  role: true,
  onboardingCompleted: true,
  preferredLanguage: true,
  preferredCurrency: true,
  countryCode: true,
  buyerProfile: {
    select: {
      companyName: true,
      businessType: true,
      gstNumber: true,
      taxId: true,
      verificationStatus: true,
      interestedCategories: true,
    },
  },
} as const;

/**
 * Verifies the current Supabase user on the server and loads the BuyerProfile via Prisma.
 * Always waits for an incoming request and runs behind a <Suspense> boundary (cacheComponents: true).
 */
export async function getCurrentUser(): Promise<BuyerSession | null> {
  await connection();

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  const {
    data: { user: authUser },
    error,
  } = await supabase.auth.getUser();

  if (error || !authUser) {
    return null;
  }

  if (!process.env.DATABASE_URL) {
    return buildFallbackSession(authUser);
  }

  try {
    let dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: USER_SESSION_SELECT,
    });

    if (!dbUser) {
      await syncBuyerUserFromAuth(authUser);
      dbUser = await prisma.user.findUnique({
        where: { id: authUser.id },
        select: USER_SESSION_SELECT,
      });
    }

    if (!dbUser) {
      return buildFallbackSession(authUser);
    }

    return {
      id: dbUser.id,
      email: dbUser.email,
      phone: dbUser.phone,
      fullName: dbUser.fullName,
      avatarUrl: dbUser.avatarUrl,
      role: dbUser.role,
      onboardingCompleted: dbUser.onboardingCompleted,
      preferredLanguage: dbUser.preferredLanguage,
      preferredCurrency: dbUser.preferredCurrency,
      countryCode: dbUser.countryCode,
      buyerProfile: dbUser.buyerProfile
        ? {
            companyName: dbUser.buyerProfile.companyName,
            businessType: dbUser.buyerProfile.businessType,
            gstNumber: dbUser.buyerProfile.gstNumber,
            taxId: dbUser.buyerProfile.taxId,
            verificationStatus: dbUser.buyerProfile.verificationStatus,
            interestedCategories: dbUser.buyerProfile.interestedCategories,
          }
        : null,
    };
  } catch {
    return buildFallbackSession(authUser);
  }
}

/**
 * Strictly requires an authenticated buyer on the server, redirecting to /login otherwise.
 */
export async function requireBuyer(
  nextPath = "/buyer",
): Promise<BuyerSession> {
  await connection();
  const buyer = await getCurrentUser();
  if (!buyer) {
    const safeNext =
      nextPath.startsWith("/") && !nextPath.startsWith("//")
        ? nextPath
        : "/buyer";
    redirect(`/login?next=${encodeURIComponent(safeNext)}`);
  }
  return buyer;
}
