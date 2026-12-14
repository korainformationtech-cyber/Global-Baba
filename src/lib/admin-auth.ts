import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

const ADMIN_COOKIE_NAME = "gb_admin_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export interface AdminSession {
  email: string;
  exp: number;
}

function getAdminConfig() {
  const email = (
    process.env.ADMIN_EMAIL?.trim() || "admin@globalbaba.com"
  ).toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Globalbaba@Admin2026";
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "globalbaba-local-admin-secret-key";

  return { email, password, secret };
}

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

/**
 * Verifies admin email and password using constant-time digest comparison.
 */
export function verifyAdminCredentials(
  emailInput: string,
  passwordInput: string,
): boolean {
  const { email, password } = getAdminConfig();
  const normalizedInputEmail = emailInput.trim().toLowerCase();

  const emailMatches = timingSafeEqual(
    sha256Buffer(normalizedInputEmail),
    sha256Buffer(email),
  );
  const passwordMatches = timingSafeEqual(
    sha256Buffer(passwordInput),
    sha256Buffer(password),
  );

  return emailMatches && passwordMatches;
}

/**
 * Sets an HMAC-signed httpOnly cookie for the authenticated admin session.
 */
export async function setAdminSessionCookie(email: string): Promise<void> {
  const { secret } = getAdminConfig();
  const payload: AdminSession = {
    email: email.trim().toLowerCase(),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const signature = signPayload(encodedPayload, secret);
  const token = `${encodedPayload}.${signature}`;

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

/**
 * Reads and verifies the HMAC-signed admin session cookie on the server.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  await connection();
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  const parts = rawToken.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, providedSig] = parts;
  const { secret, email: expectedEmail } = getAdminConfig();
  const expectedSig = signPayload(encodedPayload, secret);

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as Partial<AdminSession>;
    if (
      typeof parsed.email !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now() ||
      parsed.email !== expectedEmail
    ) {
      return null;
    }
    return { email: parsed.email, exp: parsed.exp };
  } catch {
    return null;
  }
}

/**
 * Requires an authenticated admin session, redirecting to /admin/login otherwise.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}
