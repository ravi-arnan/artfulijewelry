"use server";

import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { db, inquiries, eq } from "@/lib/db";

const STATUSES = ["new", "contacted", "closed"] as const;
export type InquiryStatus = (typeof STATUSES)[number];

export type UpdateStatusResult =
  | { ok: true }
  | { ok: false; error: string };

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
): Promise<UpdateStatusResult> {
  if (!STATUSES.includes(status)) {
    return { ok: false, error: "Invalid status." };
  }

  const authed = await isAdminAuthenticated();
  if (!authed) return { ok: false, error: "Not authorized." };

  try {
    await db.update(inquiries).set({ status }).where(eq(inquiries.id, id));
  } catch {
    return { ok: false, error: "Database unavailable." };
  }

  revalidatePath("/admin");
  return { ok: true };
}
