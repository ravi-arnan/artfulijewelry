"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  db,
  inquiries,
  inquiryItems,
  orderItems,
  orders,
  products,
  eq,
} from "@/lib/db";
import { like } from "drizzle-orm";
import { generateOrderNumber } from "@/lib/midtrans";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/orders";
import { USD_TO_IDR_RATE } from "@/lib/currency";

export type OrderActionResult =
  | { ok: true }
  | { ok: false; error: string };

export type ConvertInquiryResult =
  | { ok: true; orderNumber: string }
  | { ok: false; error: string };

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<OrderActionResult> {
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) {
    return { ok: false, error: "Invalid order status." };
  }

  const authed = await isAdminAuthenticated();
  if (!authed) return { ok: false, error: "Not authorized." };

  try {
    await db
      .update(orders)
      .set({ status, updatedAt: new Date().toISOString() })
      .where(eq(orders.id, id));
  } catch {
    return { ok: false, error: "Database unavailable." };
  }

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  revalidatePath("/account");
  revalidatePath("/track");
  return { ok: true };
}

export async function updateOrderFulfillment(
  id: string,
  input: {
    shippingCourier: string;
    shippingTrackingNumber: string;
    status?: OrderStatus;
  },
): Promise<OrderActionResult> {
  const authed = await isAdminAuthenticated();
  if (!authed) return { ok: false, error: "Not authorized." };

  const courier = (input.shippingCourier || "").trim().slice(0, 80);
  const tracking = (input.shippingTrackingNumber || "").trim().slice(0, 120);

  const patch: {
    shippingCourier: string | null;
    shippingTrackingNumber: string | null;
    updatedAt: string;
    status?: OrderStatus;
  } = {
    shippingCourier: courier || null,
    shippingTrackingNumber: tracking || null,
    updatedAt: new Date().toISOString(),
  };

  if (input.status) {
    if (!(ORDER_STATUSES as readonly string[]).includes(input.status)) {
      return { ok: false, error: "Invalid order status." };
    }
    patch.status = input.status;
  }

  try {
    await db.update(orders).set(patch).where(eq(orders.id, id));
  } catch {
    return { ok: false, error: "Database unavailable." };
  }

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  revalidatePath("/account");
  revalidatePath("/track");
  return { ok: true };
}

export async function convertInquiryToOrder(
  inquiryId: string,
): Promise<ConvertInquiryResult> {
  const authed = await isAdminAuthenticated();
  if (!authed) return { ok: false, error: "Not authorized." };

  const cleanId = (inquiryId || "").trim();
  if (!cleanId) return { ok: false, error: "Invalid inquiry ID." };

  try {
    const marker = `Converted from inquiry ${cleanId}`;
    const existing = await db
      .select({ orderNumber: orders.orderNumber })
      .from(orders)
      .where(like(orders.notes, `%${marker}%`))
      .limit(1);

    if (existing.length > 0) {
      return {
        ok: false,
        error: `Already converted to ${existing[0].orderNumber}.`,
      };
    }

    const inqRows = await db
      .select()
      .from(inquiries)
      .where(eq(inquiries.id, cleanId))
      .limit(1);

    const inquiry = inqRows[0];
    if (!inquiry) {
      return { ok: false, error: "Inquiry not found." };
    }

    const items = await db
      .select()
      .from(inquiryItems)
      .where(eq(inquiryItems.inquiryId, cleanId));

    const orderId = crypto.randomUUID();
    const orderNumber = generateOrderNumber();
    const nowIso = new Date().toISOString();

    const lineItems =
      items.length > 0
        ? items.map((it) => {
            const unitUsd = Number(it.priceFrom ?? 0);
            const qty = Math.max(1, it.quantity);
            return {
              productId: (it.productId || "CUSTOM-INQUIRY").slice(0, 80),
              productName: it.name,
              material: it.material || "925 Sterling Silver",
              quantity: qty,
              unitPrice: Number(unitUsd.toFixed(2)),
              subtotal: Number((unitUsd * qty).toFixed(2)),
            };
          })
        : [
            {
              productId: "CUSTOM-INQUIRY",
              productName: "Custom Wholesale Inquiry",
              material: "Custom Spec",
              quantity: 1,
              unitPrice: 0,
              subtotal: 0,
            },
          ];

    const subtotalUsd = Number(
      lineItems.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2),
    );

    // Ensure referenced SKU rows exist to satisfy orderItems -> products FK constraint.
    const seenSkus = new Set<string>();
    for (const item of lineItems) {
      if (seenSkus.has(item.productId)) continue;
      seenSkus.add(item.productId);
      await db
        .insert(products)
        .values({
          id: item.productId,
          sku: item.productId,
          name: item.productName,
          slug: item.productId.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
          category: "custom",
          material: item.material,
          priceIdr: Math.max(0, Math.round(item.unitPrice * USD_TO_IDR_RATE)),
          priceUsd: Math.max(0, item.unitPrice),
          images: [],
          isActive: item.productId !== "CUSTOM-INQUIRY",
        })
        .onConflictDoNothing();
    }

    const noteParts = [marker];
    if (inquiry.company) noteParts.push(`Company: ${inquiry.company}`);
    if (inquiry.message) noteParts.push(inquiry.message);

    await db.insert(orders).values({
      id: orderId,
      orderNumber,
      customerName: inquiry.name,
      customerEmail: inquiry.email.toLowerCase(),
      customerPhone: "-",
      currency: "USD",
      subtotal: subtotalUsd,
      shippingCost: 0,
      totalAmount: subtotalUsd,
      status: "pending",
      paymentMethod: "wholesale_quote",
      shippingAddress: {
        recipientName: inquiry.name,
        phone: "-",
        addressLine: "To be confirmed with buyer",
        province: "-",
        city: "-",
        postalCode: "-",
        country: "International",
      },
      notes: noteParts.join(" · "),
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    await db.insert(orderItems).values(
      lineItems.map((item) => ({
        id: crypto.randomUUID(),
        orderId,
        productId: item.productId,
        productName: item.productName,
        variantSelected: item.material,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      })),
    );

    await db
      .update(inquiries)
      .set({ status: "closed" })
      .where(eq(inquiries.id, cleanId));

    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/account");
    return { ok: true, orderNumber };
  } catch (err) {
    console.error("convertInquiryToOrder failed:", err);
    return { ok: false, error: "Could not convert inquiry to order." };
  }
}
