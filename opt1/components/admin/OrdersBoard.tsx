"use client";

import { useMemo, useState, useTransition } from "react";
import {
  updateOrderFulfillment,
  updateOrderStatus,
} from "@/app/actions/orders";
import {
  OrderStatusBadge,
  ORDER_STATUS_DOT,
} from "@/components/orders/OrderStatusBadge";
import {
  COURIER_SUGGESTIONS,
  formatOrderAmount,
  formatPaymentMethod,
  ORDER_STATUS_LABEL,
  ORDER_STATUSES,
  type OrderStatus,
} from "@/lib/orders";
import type { ShippingAddressData } from "@/lib/db/schema";

export interface AdminOrderItem {
  id: string;
  productName: string;
  variantSelected: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  currency: string;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: string | null;
  midtransTransactionId: string | null;
  shippingCourier: string | null;
  shippingTrackingNumber: string | null;
  shippingAddress: ShippingAddressData | null;
  notes: string | null;
  items: AdminOrderItem[];
}

type Filter = "all" | OrderStatus;
const FILTERS: Filter[] = ["all", ...ORDER_STATUSES];

const DATE_FMT = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${DATE_FMT.format(d)} UTC`;
}

function formatAddress(addr: ShippingAddressData | null): string {
  if (!addr) return "No shipping address recorded";
  const parts = [
    addr.addressLine,
    addr.city,
    addr.province,
    addr.postalCode,
    addr.country,
  ].filter((p) => p && p !== "-");
  return parts.length > 0 ? parts.join(", ") : "To be confirmed with buyer";
}

export function OrdersBoard({ initial }: { initial: AdminOrder[] }) {
  const [orders, setOrders] = useState(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<
    Record<string, { type: "ok" | "error"; text: string }>
  >({});
  const [drafts, setDrafts] = useState<
    Record<string, { courier: string; tracking: string }>
  >(() =>
    Object.fromEntries(
      initial.map((o) => [
        o.id,
        {
          courier: o.shippingCourier ?? "",
          tracking: o.shippingTrackingNumber ?? "",
        },
      ]),
    ),
  );
  const [, startTransition] = useTransition();

  const counts = useMemo(() => {
    const base: Record<Filter, number> = {
      all: orders.length,
      pending: 0,
      paid: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      expired: 0,
    };
    for (const order of orders) base[order.status] += 1;
    return base;
  }, [orders]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter !== "all" && order.status !== filter) return false;
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerEmail.toLowerCase().includes(q) ||
        (order.shippingTrackingNumber?.toLowerCase().includes(q) ?? false) ||
        (order.midtransTransactionId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [orders, filter, query]);

  function handleStatusChange(id: string, next: OrderStatus) {
    const previous = orders.find((o) => o.id === id)?.status;
    if (!previous || previous === next) return;

    setBusyId(id);
    setFeedback((cur) => {
      const copy = { ...cur };
      delete copy[id];
      return copy;
    });
    setOrders((cur) =>
      cur.map((o) => (o.id === id ? { ...o, status: next } : o)),
    );

    startTransition(async () => {
      const result = await updateOrderStatus(id, next);
      if (!result.ok) {
        setOrders((cur) =>
          cur.map((o) => (o.id === id ? { ...o, status: previous } : o)),
        );
        setFeedback((cur) => ({
          ...cur,
          [id]: { type: "error", text: result.error },
        }));
      } else {
        setFeedback((cur) => ({
          ...cur,
          [id]: {
            type: "ok",
            text: `Status updated to ${ORDER_STATUS_LABEL[next]}.`,
          },
        }));
      }
      setBusyId(null);
    });
  }

  function handleSaveTracking(order: AdminOrder, markShipped: boolean) {
    const draft = drafts[order.id] ?? {
      courier: order.shippingCourier ?? "",
      tracking: order.shippingTrackingNumber ?? "",
    };
    const nextStatus: OrderStatus | undefined = markShipped
      ? "shipped"
      : undefined;

    setBusyId(order.id);
    setFeedback((cur) => {
      const copy = { ...cur };
      delete copy[order.id];
      return copy;
    });

    startTransition(async () => {
      const result = await updateOrderFulfillment(order.id, {
        shippingCourier: draft.courier,
        shippingTrackingNumber: draft.tracking,
        status: nextStatus,
      });

      if (!result.ok) {
        setFeedback((cur) => ({
          ...cur,
          [order.id]: { type: "error", text: result.error },
        }));
      } else {
        setOrders((cur) =>
          cur.map((o) =>
            o.id === order.id
              ? {
                  ...o,
                  shippingCourier: draft.courier.trim() || null,
                  shippingTrackingNumber: draft.tracking.trim() || null,
                  ...(nextStatus ? { status: nextStatus } : {}),
                }
              : o,
          ),
        );
        setFeedback((cur) => ({
          ...cur,
          [order.id]: {
            type: "ok",
            text: markShipped
              ? "Tracking saved and marked as Shipped."
              : "Tracking details saved.",
          },
        }));
      }
      setBusyId(null);
    });
  }

  if (orders.length === 0) {
    return (
      <div className="mt-8 border border-line bg-paper-deep px-6 py-20 text-center">
        <svg
          width="40"
          height="40"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.95"
          className="mx-auto text-ink-soft"
          aria-hidden="true"
        >
          <rect x="8" y="14" width="32" height="24" />
          <path d="M16 14v-3a8 8 0 0 1 16 0v3" />
          <line x1="16" y1="24" x2="32" y2="24" />
        </svg>
        <p className="mt-5 font-display text-2xl font-normal text-ink">
          No Orders Yet
        </p>
        <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-ink-soft">
          Online Midtrans checkouts and inquiries converted from the Dashboard
          will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <datalist id="courier-suggestions">
        {COURIER_SUGGESTIONS.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <div className="flex flex-col gap-5 border-b border-line pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter orders by status"
        >
          {FILTERS.map((value) => {
            const active = filter === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(value)}
                className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-[10.5px] font-medium uppercase tracking-[0.15em] transition-colors ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-paper text-ink-soft hover:border-ink hover:text-ink"
                }`}
              >
                <span>{value === "all" ? "All" : ORDER_STATUS_LABEL[value]}</span>
                <span className="tabular-nums opacity-75">({counts[value]})</span>
              </button>
            );
          })}
        </div>

        <label className="relative block lg:w-72">
          <span className="sr-only">Search orders</span>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="16.5" y1="16.5" x2="21" y2="21" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Order #, buyer, email, tracking..."
            autoComplete="off"
            data-1p-ignore
            data-lpignore="true"
            data-protonpass-ignore="true"
            className="h-10 w-full border border-line bg-paper pl-9 pr-3 text-[13px] text-ink placeholder:text-ink-soft/75 focus:border-ink focus:outline-none"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="py-12 text-center text-[13.5px] text-ink-soft">
          No orders match this view.
        </p>
      ) : (
        <ul className="mt-8 space-y-6">
          {visible.map((order) => {
            const draft = drafts[order.id] ?? {
              courier: order.shippingCourier ?? "",
              tracking: order.shippingTrackingNumber ?? "",
            };
            const msg = feedback[order.id];
            const isBusy = busyId === order.id;

            return (
              <li
                key={order.id}
                className="relative border border-line bg-paper"
              >
                <div
                  className={`absolute bottom-0 left-0 top-0 w-[3px] ${ORDER_STATUS_DOT[order.status]}`}
                  aria-hidden="true"
                />
                <div className="p-6 pl-7 sm:p-8 sm:pl-9">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <OrderStatusBadge status={order.status} />
                        <span className="font-mono text-[12px] tracking-[0.06em] text-ink">
                          {order.orderNumber}
                        </span>
                        <span className="text-[11.5px] uppercase tracking-[0.12em] text-ink-soft">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>

                      <p className="mt-3 font-display text-2xl font-normal text-ink">
                        {order.customerName}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-soft">
                        <a
                          href={`mailto:${order.customerEmail}`}
                          className="text-ink underline underline-offset-4 transition-opacity hover:opacity-65"
                        >
                          {order.customerEmail}
                        </a>
                        {order.customerPhone && order.customerPhone !== "-" && (
                          <span>{order.customerPhone}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-2 sm:items-end">
                      <p className="font-display text-3xl font-light leading-none text-ink tabular-nums">
                        {formatOrderAmount(order.totalAmount, order.currency)}
                      </p>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-ink-soft">
                        {formatPaymentMethod(order.paymentMethod)}
                        {order.midtransTransactionId
                          ? ` · ${order.midtransTransactionId.slice(0, 12)}`
                          : ""}
                      </p>
                      <label className="mt-1 flex items-center gap-2">
                        <span className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink-soft">
                          Status
                        </span>
                        <select
                          value={order.status}
                          disabled={isBusy}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value as OrderStatus,
                            )
                          }
                          aria-label={`Order status for ${order.orderNumber}`}
                          className="h-9 border border-line bg-paper px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-ink focus:border-ink focus:outline-none disabled:opacity-50"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {ORDER_STATUS_LABEL[st]}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>

                  {/* Shipping & Tracking Controls */}
                  <div className="mt-6 grid gap-5 border-t border-line pt-5 lg:grid-cols-2">
                    <div className="space-y-1.5 text-[13px]">
                      <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-soft">
                        Shipping Destination
                      </p>
                      <p className="leading-relaxed text-ink">
                        {formatAddress(order.shippingAddress)}
                      </p>
                      {order.notes && (
                        <p className="mt-2 border-l-2 border-line bg-paper-deep px-3 py-2 text-[12.5px] text-ink-soft">
                          {order.notes}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-soft">
                        Fulfillment &amp; Tracking
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <input
                          type="text"
                          list="courier-suggestions"
                          value={draft.courier}
                          onChange={(e) =>
                            setDrafts((cur) => ({
                              ...cur,
                              [order.id]: { ...draft, courier: e.target.value },
                            }))
                          }
                          placeholder="Courier (e.g. DHL Express)"
                          className="h-10 border border-line bg-paper px-3 text-[13px] text-ink placeholder:text-ink-soft/75 focus:border-ink focus:outline-none"
                        />
                        <input
                          type="text"
                          value={draft.tracking}
                          onChange={(e) =>
                            setDrafts((cur) => ({
                              ...cur,
                              [order.id]: {
                                ...draft,
                                tracking: e.target.value,
                              },
                            }))
                          }
                          placeholder="Tracking number / AWB"
                          className="h-10 border border-line bg-paper px-3 font-mono text-[12.5px] text-ink placeholder:font-sans placeholder:text-ink-soft/75 focus:border-ink focus:outline-none"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveTracking(order, false)}
                          className="border border-line bg-paper px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.15em] text-ink transition-colors hover:border-ink disabled:opacity-50"
                        >
                          Save Tracking
                        </button>
                        {order.status !== "shipped" &&
                          order.status !== "delivered" && (
                            <button
                              type="button"
                              disabled={isBusy || !draft.tracking.trim()}
                              onClick={() => handleSaveTracking(order, true)}
                              className="border border-ink bg-ink px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.15em] text-white transition-colors hover:bg-transparent hover:text-ink disabled:opacity-40"
                            >
                              Save &amp; Mark Shipped
                            </button>
                          )}
                        {msg && (
                          <span
                            className={`text-[12px] ${
                              msg.type === "error"
                                ? "text-[#8f3d36]"
                                : "text-[#1d6b66]"
                            }`}
                          >
                            {msg.text}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Line Items */}
                  <div className="mt-6 border-t border-line pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-soft">
                      <span>
                        {order.items.length} line item
                        {order.items.length === 1 ? "" : "s"}
                      </span>
                      <span className="tabular-nums text-ink">
                        Subtotal:{" "}
                        {formatOrderAmount(order.subtotal, order.currency)}
                        {order.shippingCost > 0
                          ? ` · Shipping: ${formatOrderAmount(
                              order.shippingCost,
                              order.currency,
                            )}`
                          : ""}
                      </span>
                    </div>
                    <ul className="mt-3 divide-y divide-line text-[13.5px]">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-4 py-2.5"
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
                            {item.quantity.toLocaleString()} x{" "}
                            {formatOrderAmount(item.unitPrice, order.currency)} ={" "}
                            <span className="text-ink">
                              {formatOrderAmount(item.subtotal, order.currency)}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
