import crypto from "node:crypto";

export const ADMIN_COOKIE_NAME = "bh_admin_token";
export const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours

export function getAdminPassword(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  return typeof pw === "string" && pw.length > 0 ? pw : null;
}

export function getAdminSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return typeof secret === "string" && secret.length >= 16 ? secret : null;
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email || typeof email !== "string") return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  const allowed = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(normalized);
}

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminPassword(candidate: string): boolean {
  if (typeof candidate !== "string" || !candidate) return false;
  const target = getAdminPassword();
  if (!target) return false;
  return timingSafeEquals(candidate, target);
}

export function createAdminToken(now = Date.now()): string {
  const secret = getAdminSessionSecret();
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET must be set (minimum 16 characters).");
  }
  const expiry = now + SESSION_DURATION_MS;
  const sig = crypto.createHmac("sha256", secret).update(String(expiry)).digest("hex");
  return `${expiry}.${sig}`;
}

export function verifyAdminToken(token: string | null | undefined, now = Date.now()): boolean {
  if (!token || typeof token !== "string") return false;
  const secret = getAdminSessionSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [expiryStr, sig] = parts;
  const expiry = Number(expiryStr);
  if (!Number.isFinite(expiry) || expiry <= now) return false;

  const expectedSig = crypto.createHmac("sha256", secret).update(expiryStr).digest("hex");
  return timingSafeEquals(sig, expectedSig);
}
