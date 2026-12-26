"use client";

import { useState } from "react";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import {
  formatOrderAmount,
  formatPaymentMethod,
  type OrderStatus,
} from "@/lib/orders";
import { CONTACT } from "@/lib/data";

interface TrackedOrder {
  orderNumber: string;
  status: OrderStatus;
  createdAt: string | null;
  updatedAt: string | null;
  currency: string;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  paymentMethod: string | null;
  shippingCourier: string | null;
  shippingTrackingNumber: string | null;
  destination: string;
  items: {
    productName: string;
    variantSelected: string | null;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
}

const PROGRESS_STEPS: { key: OrderStatus; label: string; hint: string }[] = [
  { key: "pending", label: "Order Placed", hint: "Awaiting payment" },
  { key: "paid", label: "Payment Confirmed", hint: "Verified by studio" },
  { key: "processing", label: "Crafting & QC", hint: "Prepared in Bali" },
  { key: "shipped", label: "Dispatched", hint: "In courier transit" },
  { key: "delivered", label: "Delivered", hint: "Completed" },
];

const STEP_INDEX: Record<OrderStatus, number> = {
  pending: 0,
  paid: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
  cancelled: -1,
  expired: -1,
};

const DATE_FMT = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${DATE_FMT.format(d)} UTC`;
}

export function TrackOrderClient({
  initialOrderNumber = "",
}: {
  initialOrderNumber?: string;
}) {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedOrder | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, email }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        order?: TrackedOrder;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setError(data.error || "Order not found. Please check your details.");
      } else {
        setResult(data.order);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const activeIdx = result ? STEP_INDEX[result.status] : -1;

  return (
    <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-24">
      <form
        onSubmit={handleSubmit}
        className="border border-line bg-paper p-7 sm:p-10"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
          Order Lookup
        </p>
        <h2 className="mt-2 font-display text-3xl font-normal text-ink">
          Check Fulfillment Status
        </h2>
        <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-ink-soft">
          Enter the order number from your checkout screen or confirmation email
          along with the email address used for the order.
        </p>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-soft">
              Order Number
            </span>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="ORD-20261227-ABCD"
              autoComplete="off"
              className="mt-2 h-12 w-full border border-line bg-paper px-4 font-mono text-[13.5px] uppercase text-ink placeholder:font-sans placeholder:normal-case placeholder:text-ink-soft/70 focus:border-ink focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-soft">
              Email Address
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@brand.com"
              className="mt-2 h-12 w-full border border-line bg-paper px-4 text-[14px] text-ink placeholder:text-ink-soft/70 focus:border-ink focus:outline-none"
            />
          </label>
        </div>

        {error && (
          <p className="mt-5 border-l-2 border-[#8f3d36] bg-[#f9efee] px-4 py-3 text-[13.5px] text-[#6e2d27]">
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-6">
          <button
            type="submit"
            disabled={loading}
            className="tf-btn tf-btn-solid disabled:opacity-60"
          >
            {loading ? "Checking..." : "Track Order"}
          </button>
          <Link href="/account" className="tf-link-underline">
            Signed In? View Account
          </Link>
        </div>
      </form>

      {result && (
        <div className="mt-12 border border-line bg-paper p-7 sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <OrderStatusBadge status={result.status} />
                <span className="font-mono text-[12.5px] tracking-[0.06em] text-ink">
                  {result.orderNumber}
                </span>
              </div>
              {result.createdAt && (
                <p className="mt-2 text-[12.5px] text-ink-soft">
                  Placed {formatDate(result.createdAt)}
                </p>
              )}
            </div>

            <div className="text-left sm:text-right">
              <p className="font-display text-3xl font-light text-ink tabular-nums">
                {formatOrderAmount(result.totalAmount, result.currency)}
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-ink-soft">
                {formatPaymentMethod(result.paymentMethod)}
              </p>
            </div>
          </div>

          {/* Progress Stepper */}
          {activeIdx >= 0 ? (
            <div className="mt-8 grid gap-4 border-b border-line pb-8 sm:grid-cols-5">
              {PROGRESS_STEPS.map((step, index) => {
                const done = index <= activeIdx;
                const current = index === activeIdx;
                return (
                  <div key={step.key} className="flex flex-col">
                    <div
                      className={`h-[2px] w-full ${
                        done ? "bg-ink" : "bg-line"
                      }`}
                      aria-hidden="true"
                    />
                    <p
                      className={`mt-3 text-[10.5px] font-medium uppercase tracking-[0.14em] ${
                        current
                          ? "text-[#1d6b66]"
                          : done
                            ? "text-ink"
                            : "text-ink-soft/65"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")} · {step.label}
                    </p>
                    <p className="mt-1 text-[12px] text-ink-soft">
                      {step.hint}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 border border-line bg-paper-deep px-5 py-4 text-[13.5px] text-ink-soft">
              This order is currently marked as{" "}
              <strong className="font-medium text-ink">{result.status}</strong>.
              If you believe this is an error or want to reorder, please contact
              our studio below.
            </div>
          )}

          {/* Shipping Info */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-soft">
                Courier &amp; Tracking
              </p>
              {result.shippingTrackingNumber ? (
                <div className="mt-2 space-y-1">
                  <p className="text-[14px] text-ink">
                    {result.shippingCourier || "Assigned Courier"}
                  </p>
                  <p className="font-mono text-[13px] text-[#1d6b66]">
                    {result.shippingTrackingNumber}
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-[13.5px] text-ink-soft">
                  Tracking details will appear here once your parcel is handed
                  to the courier.
                </p>
              )}
            </div>

            <div>
              <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-soft">
                Destination
              </p>
              <p className="mt-2 text-[14px] text-ink">
                {result.destination || "Confirmed on invoice"}
              </p>
            </div>
          </div>

          {/* Order Items */}
          <div className="mt-8 border-t border-line pt-6">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-soft">
              Order Summary
            </p>
            <ul className="mt-3 divide-y divide-line text-[14px]">
              {result.items.map((item, idx) => (
                <li
                  key={`${result.orderNumber}-${idx}`}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <span className="min-w-0 truncate text-ink">
                    {item.productName}
                    {item.variantSelected ? (
                      <span className="text-ink-soft">
                        {" "}
                        · {item.variantSelected}
                      </span>
                    ) : null}
                  </span>
                  <span className="shrink-0 tabular-nums text-ink-soft">
                    {item.quantity} x{" "}
                    {formatOrderAmount(item.unitPrice, result.currency)} ={" "}
                    <span className="text-ink">
                      {formatOrderAmount(item.subtotal, result.currency)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Concierge Help Box */}
      <div className="mt-12 border border-line bg-paper-deep p-8 text-center">
        <h3 className="font-display text-2xl font-normal text-ink">
          Need Assistance With an Order?
        </h3>
        <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-ink-soft">
          Share your order number with our Bali studio on WhatsApp or email{" "}
          <a
            href={`mailto:${CONTACT.emails[0].address}`}
            className="text-ink underline underline-offset-4 hover:opacity-65"
          >
            {CONTACT.emails[0].address}
          </a>
          .
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-6">
          <a
            href={CONTACT.whatsapp[0].href}
            target="_blank"
            rel="noopener noreferrer"
            className="tf-btn tf-btn-outline"
          >
            Message on WhatsApp
          </a>
          <Link href="/shipping" className="tf-link-underline">
            Shipping Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
