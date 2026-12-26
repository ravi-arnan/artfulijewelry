import { isAdminAuthenticated } from "@/lib/adminAuth";
import { db, orders, orderItems, desc, inArray } from "@/lib/db";
import { ordersToCsv, type ExportOrder } from "@/lib/order-export";

export const dynamic = "force-dynamic";

const MAX_EXPORT_ROWS = 1000;

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) return new Response("Unauthorized", { status: 401 });

  let rows: ExportOrder[] = [];
  try {
    const orderRows = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(MAX_EXPORT_ROWS);

    const ids = orderRows.map((r) => r.id);
    const itemsByOrder = new Map<string, (typeof orderItems.$inferSelect)[]>();
    if (ids.length > 0) {
      const allItems = await db
        .select()
        .from(orderItems)
        .where(inArray(orderItems.orderId, ids));
      for (const it of allItems) {
        const list = itemsByOrder.get(it.orderId) ?? [];
        list.push(it);
        itemsByOrder.set(it.orderId, list);
      }
    }

    rows = orderRows.map((order) => ({
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      status: order.status,
      currency: order.currency,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      paymentMethod: order.paymentMethod,
      subtotal: order.subtotal,
      shippingCost: order.shippingCost,
      totalAmount: order.totalAmount,
      shippingCourier: order.shippingCourier,
      shippingTrackingNumber: order.shippingTrackingNumber,
      shippingAddress: order.shippingAddress,
      notes: order.notes,
      items: (itemsByOrder.get(order.id) ?? []).map((it) => ({
        productName: it.productName,
        variantSelected: it.variantSelected,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        subtotal: it.subtotal,
      })),
    }));
  } catch {
    rows = [];
  }

  const csv = ordersToCsv(rows);
  const date = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="orders-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
