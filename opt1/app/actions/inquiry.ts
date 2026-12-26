"use server";

import crypto from "node:crypto";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, inquiries, inquiryItems } from "@/lib/db";
import { escapeHtml, getNotifyRecipient, sendEmail } from "@/lib/email";
import { getProductById } from "@/lib/products";

// Payload sent from the inquiry page. Mirrors lib/inquiry.ts InquiryItem, but is
// re-validated here because a Server Action is a public, untrusted boundary.
export interface InquiryItemInput {
  productId: string;
  name: string;
  material?: string;
  priceFrom?: number;
  minOrder?: number;
  quantity: number;
}

export interface InquiryInput {
  name: string;
  email: string;
  company?: string;
  message?: string;
  items: InquiryItemInput[];
}

export type SubmitInquiryResult =
  | { ok: true; id: string | null; persisted: boolean }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_ITEMS = 200;
const MAX_QTY = 100_000;

function validate(input: unknown): InquiryInput | null {
  if (typeof input !== "object" || input === null) return null;
  const v = input as Record<string, unknown>;

  const name = typeof v.name === "string" ? v.name.trim() : "";
  const email = typeof v.email === "string" ? v.email.trim() : "";
  if (name.length < 1 || name.length > 120) return null;
  if (!EMAIL_RE.test(email) || email.length > 160) return null;

  const company =
    typeof v.company === "string" ? v.company.trim().slice(0, 160) : "";
  const message =
    typeof v.message === "string" ? v.message.trim().slice(0, 2000) : "";

  if (!Array.isArray(v.items) || v.items.length < 1 || v.items.length > MAX_ITEMS)
    return null;

  const items: InquiryItemInput[] = [];
  for (const raw of v.items) {
    if (typeof raw !== "object" || raw === null) return null;
    const it = raw as Record<string, unknown>;
    const productId =
      typeof it.productId === "string" ? it.productId.trim().slice(0, 120) : "";
    const itemName = typeof it.name === "string" ? it.name.trim() : "";
    const quantity = Number(it.quantity);
    if (!itemName || !Number.isFinite(quantity) || quantity < 1 || quantity > MAX_QTY)
      return null;

    items.push({
      productId,
      name: itemName.slice(0, 200),
      material:
        typeof it.material === "string"
          ? it.material.trim().slice(0, 120)
          : undefined,
      quantity: Math.round(quantity),
    });
  }

  return { name, email, company, message, items };
}

export async function submitInquiry(
  input: InquiryInput,
): Promise<SubmitInquiryResult> {
  const parsed = validate(input);
  if (!parsed) {
    return { ok: false, error: "Please check your name, email and item list." };
  }

  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const inquiryId = crypto.randomUUID();

    // Re-derive pricing, material, and MOQ from the server-side catalog so
    // client-supplied numbers cannot spoof stored inquiry totals.
    const resolvedItems = await Promise.all(
      parsed.items.map(async (item) => {
        const product = item.productId
          ? await getProductById(item.productId)
          : null;
        return {
          id: crypto.randomUUID(),
          inquiryId,
          productId: product ? product.id : item.productId,
          name: product ? product.name : item.name,
          material: product ? product.material : (item.material ?? ""),
          priceFrom: product ? product.priceFrom : null,
          minOrder: product ? product.minOrder : null,
          quantity: product
            ? Math.max(item.quantity, product.minOrder)
            : item.quantity,
        };
      }),
    );

    await db.insert(inquiries).values({
      id: inquiryId,
      userId: session?.user?.id ?? null,
      name: parsed.name,
      email: parsed.email,
      company: parsed.company ?? "",
      message: parsed.message ?? "",
      status: "new",
    });

    if (resolvedItems.length > 0) {
      await db.insert(inquiryItems).values(resolvedItems);
    }

    // Best-effort notification email to info@artfulijewelry.id (never fails the saved inquiry).
    const summaryLines = resolvedItems.map(
      (i) =>
        `- ${i.name}${i.material ? ` (${i.material})` : ""} x${i.quantity}${
          i.priceFrom != null ? ` @ from $${i.priceFrom.toFixed(2)}` : ""
        }`,
    );
    const htmlItems = resolvedItems
      .map(
        (i) =>
          `<li>${escapeHtml(i.name)}${i.material ? ` (${escapeHtml(i.material)})` : ""} &times; ${i.quantity}${
            i.priceFrom != null ? ` @ from $${i.priceFrom.toFixed(2)}` : ""
          }</li>`,
      )
      .join("");
    await sendEmail({
      to: getNotifyRecipient(),
      replyTo: parsed.email,
      subject: `New Inquiry: ${parsed.name}${parsed.company ? ` (${parsed.company})` : ""}`,
      text: [
        `New inquiry received (${inquiryId})`,
        `Name: ${parsed.name}`,
        `Email: ${parsed.email}`,
        `Company: ${parsed.company || "-"}`,
        "",
        "Items:",
        ...summaryLines,
        "",
        "Message:",
        parsed.message || "-",
      ].join("\n"),
      html: `
        <div style="font-family:Inter,Arial,sans-serif;color:#111111;max-width:560px;margin:0 auto;padding:24px;line-height:1.5;">
          <h2 style="font-family:Georgia,serif;font-weight:400;margin:0 0 12px;">New Inquiry Received</h2>
          <p style="margin:0 0 12px;font-size:14px;">
            <strong>Name:</strong> ${escapeHtml(parsed.name)}<br/>
            <strong>Email:</strong> ${escapeHtml(parsed.email)}<br/>
            <strong>Company:</strong> ${escapeHtml(parsed.company || "-")}
          </p>
          <p style="margin:16px 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:0.12em;color:#595959;">Items</p>
          <ul style="margin:0 0 16px;padding-left:18px;font-size:14px;">${htmlItems}</ul>
          <p style="margin:0 0 4px;font-size:13px;text-transform:uppercase;letter-spacing:0.12em;color:#595959;">Message</p>
          <p style="margin:0;font-size:14px;white-space:pre-line;">${escapeHtml(parsed.message || "-")}</p>
        </div>
      `,
    }).catch(() => {});

    return { ok: true, id: inquiryId, persisted: true };
  } catch {
    return {
      ok: false,
      error:
        "Something went wrong saving your inquiry. Please try WhatsApp or email.",
    };
  }
}
