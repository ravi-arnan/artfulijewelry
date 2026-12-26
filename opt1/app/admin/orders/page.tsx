import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { db, orders as ordersTable, orderItems, desc, inArray } from "@/lib/db";
import {
  formatOrderAmount,
  normalizeOrderStatus,
} from "@/lib/orders";
import { OrdersBoard, type AdminOrder } from "@/components/admin/OrdersBoard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Orders · Artfuli Jewelry",
  robots: { index: false },
};

export default async function AdminOrdersPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) redirect("/admin/login?next=/admin/orders");

  let orderList: AdminOrder[] = [];
  try {
    const rows = await db
      .select()
      .from(ordersTable)
      .orderBy(desc(ordersTable.createdAt))
      .limit(150);

    const ids = rows.map((r) => r.id);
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

    orderList = rows.map((row) => ({
      id: row.id,
      orderNumber: row.orderNumber,
      createdAt: row.createdAt ?? new Date().toISOString(),
      updatedAt: row.updatedAt ?? row.createdAt ?? new Date().toISOString(),
      customerName: row.customerName,
      customerEmail: row.customerEmail,
      customerPhone: row.customerPhone,
      currency: row.currency,
      subtotal: row.subtotal,
      shippingCost: row.shippingCost,
      totalAmount: row.totalAmount,
      status: normalizeOrderStatus(row.status),
      paymentMethod: row.paymentMethod,
      midtransTransactionId: row.midtransTransactionId,
      shippingCourier: row.shippingCourier,
      shippingTrackingNumber: row.shippingTrackingNumber,
      shippingAddress: row.shippingAddress,
      notes: row.notes,
      items: (itemsByOrder.get(row.id) ?? []).map((it) => ({
        id: it.id,
        productName: it.productName,
        variantSelected: it.variantSelected,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        subtotal: it.subtotal,
      })),
    }));
  } catch {
    orderList = [];
  }

  const paidOrActive = orderList.filter(
    (o) => o.status === "paid" || o.status === "processing",
  ).length;
  const shippedCount = orderList.filter(
    (o) => o.status === "shipped" || o.status === "delivered",
  ).length;

  const revenueStatuses = new Set(["paid", "processing", "shipped", "delivered"]);
  const revenueIdr = orderList
    .filter((o) => o.currency.toUpperCase() === "IDR" && revenueStatuses.has(o.status))
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const revenueUsd = orderList
    .filter((o) => o.currency.toUpperCase() === "USD" && revenueStatuses.has(o.status))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <>
      <div className="border-b border-line pb-8">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-ink"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            aria-hidden="true"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="11 6 5 12 11 18" />
          </svg>
          Dashboard
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-normal tracking-tight text-ink sm:text-[3rem] sm:leading-none">
              Orders
            </h1>
            <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-ink-soft">
              Manage Midtrans Snap checkouts and converted wholesale quote
              orders. Update fulfillment status and assign DHL, EMS, or courier
              tracking numbers.
            </p>
          </div>
          {orderList.length > 0 && (
            <a
              href="/admin/orders/export"
              download
              className="tf-btn tf-btn-outline"
            >
              Export CSV
            </a>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-10 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
        <div className="border-b border-r border-line bg-paper p-7">
          <p className="font-display text-4xl font-light leading-none text-ink tabular-nums">
            {orderList.length.toLocaleString()}
          </p>
          <p className="mt-3 text-[10.5px] font-medium uppercase tracking-[0.2em] text-ink">
            Total Orders
          </p>
          <p className="mt-1 text-[12px] text-ink-soft">Latest 150 records</p>
        </div>

        <div
          className={`border-b border-r border-line p-7 ${
            paidOrActive > 0
              ? "border-t-2 border-t-[#1d6b66] bg-[#f3fbfa]"
              : "bg-paper"
          }`}
        >
          <p className="font-display text-4xl font-light leading-none text-ink tabular-nums">
            {paidOrActive.toLocaleString()}
          </p>
          <p className="mt-3 text-[10.5px] font-medium uppercase tracking-[0.2em] text-ink">
            Ready to Fulfill
          </p>
          <p className="mt-1 text-[12px] text-ink-soft">Paid &amp; processing</p>
        </div>

        <div className="border-b border-r border-line bg-paper p-7">
          <p className="font-display text-4xl font-light leading-none text-ink tabular-nums">
            {shippedCount.toLocaleString()}
          </p>
          <p className="mt-3 text-[10.5px] font-medium uppercase tracking-[0.2em] text-ink">
            Shipped / Delivered
          </p>
          <p className="mt-1 text-[12px] text-ink-soft">Dispatched parcels</p>
        </div>

        <div className="border-b border-r border-line bg-paper p-7">
          <p className="font-display text-3xl font-light leading-tight text-ink tabular-nums">
            {formatOrderAmount(revenueIdr, "IDR")}
          </p>
          {revenueUsd > 0 && (
            <p className="mt-1 text-[13px] font-normal text-ink-soft tabular-nums">
              + {formatOrderAmount(revenueUsd, "USD")}
            </p>
          )}
          <p className="mt-2.5 text-[10.5px] font-medium uppercase tracking-[0.2em] text-ink">
            Confirmed Revenue
          </p>
          <p className="mt-1 text-[12px] text-ink-soft">Paid through delivered</p>
        </div>
      </div>

      <OrdersBoard initial={orderList} />
    </>
  );
}
