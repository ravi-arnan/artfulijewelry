"use client";

import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { formatOrderAmount, formatPaymentMethod } from "@/lib/orders";

export interface AccountOrderItem {
  productName: string;
  variantSelected: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface AccountOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: string;
  currency: string;
  totalAmount: number;
  paymentMethod: string | null;
  shippingCourier: string | null;
  shippingTrackingNumber: string | null;
  items: AccountOrderItem[];
}

const DATE_FMT = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return DATE_FMT.format(d);
}

export function OrderHistory({ orders }: { orders: AccountOrder[] }) {
  if (orders.length === 0) {
    return (
      <div className="border border-line bg-paper-deep px-6 py-14 text-center">
        <p className="font-display text-2xl font-normal text-ink">
          No orders yet
        </p>
        <p className="mx-auto mt-2 max-w-sm text-[13.5px] text-ink-soft">
          Completed Midtrans checkouts and approved wholesale quote orders will
          appear here with live tracking updates.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <Link href="/shop" className="tf-btn tf-btn-outline">
            Explore Collection
          </Link>
          <Link href="/track" className="tf-link-underline">
            Track by Order Number
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-line border border-line bg-paper">
      {orders.map((order) => {
        const pieceCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
        const names = order.items
          .map((i) => i.productName)
          .slice(0, 3)
          .join(", ");
        const extra = order.items.length - 3;

        return (
          <li key={order.id} className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <OrderStatusBadge status={order.status} />
                <span className="font-mono text-[12px] tracking-[0.06em] text-ink">
                  {order.orderNumber}
                </span>
                <time className="text-[12px] text-ink-soft">
                  {formatDate(order.createdAt)}
                </time>
              </div>
              <span className="font-display text-xl font-normal tabular-nums text-ink">
                {formatOrderAmount(order.totalAmount, order.currency)}
              </span>
            </div>

            {names && (
              <p className="mt-3 text-[14px] text-ink">
                {names}
                {extra > 0 ? `, +${extra} more` : ""}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-ink-soft">
              <span>
                {pieceCount.toLocaleString()} pcs ·{" "}
                {formatPaymentMethod(order.paymentMethod)}
              </span>
              <div className="flex flex-wrap items-center gap-4">
                {order.shippingTrackingNumber && (
                  <span className="font-mono text-[11.5px] text-ink">
                    {order.shippingCourier ? `${order.shippingCourier}: ` : ""}
                    {order.shippingTrackingNumber}
                  </span>
                )}
                <Link
                  href={`/track?order=${encodeURIComponent(order.orderNumber)}`}
                  className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink underline underline-offset-4 hover:opacity-65"
                >
                  Track Details
                </Link>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
