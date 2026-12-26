"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  verifyAdminPassword,
  setAdminSession,
  clearAdminSession,
  getAdminPassword,
  getAdminSessionSecret,
} from "@/lib/adminAuth";

export type AdminLoginResult =
  | { ok: true }
  | { ok: false; error: string };

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attemptBuckets = new Map<string, { count: number; resetAt: number }>();

function getClientKey(hdrs: Headers): string {
  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return hdrs.get("x-real-ip")?.trim() || "unknown";
}

function pruneExpired(now: number) {
  if (attemptBuckets.size < 200) return;
  for (const [k, v] of attemptBuckets) {
    if (v.resetAt <= now) attemptBuckets.delete(k);
  }
}

export async function loginAdminAction(password: string): Promise<AdminLoginResult> {
  if (typeof password !== "string" || !password.trim()) {
    return { ok: false, error: "Password wajib diisi." };
  }

  if (!getAdminPassword() || !getAdminSessionSecret()) {
    return {
      ok: false,
      error: "Admin password login belum dikonfigurasi di server.",
    };
  }

  const now = Date.now();
  pruneExpired(now);
  const key = getClientKey(await headers());
  const entry = attemptBuckets.get(key);

  if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
    const mins = Math.max(1, Math.ceil((entry.resetAt - now) / 60000));
    return {
      ok: false,
      error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${mins} menit.`,
    };
  }

  const isValid = verifyAdminPassword(password.trim());
  if (!isValid) {
    const nextCount = entry && entry.resetAt > now ? entry.count + 1 : 1;
    const resetAt = entry && entry.resetAt > now ? entry.resetAt : now + WINDOW_MS;
    attemptBuckets.set(key, { count: nextCount, resetAt });
    return { ok: false, error: "Password administrator salah." };
  }

  attemptBuckets.delete(key);
  await setAdminSession();
  return { ok: true };
}

export async function logoutAdminAction(): Promise<void> {
  await clearAdminSession();
  redirect("/admin/login");
}
