"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { updateInquiryStatus, type InquiryStatus } from "@/app/actions/admin";
import { convertInquiryToOrder } from "@/app/actions/orders";
import {
  StatusBadge,
  STATUS_DOT,
  STATUS_LABEL,
} from "@/components/inquiry/StatusBadge";

export interface AdminInquiryItem {
  name: string;
  material: string | null;
  quantity: number;
  price_from: number | string | null;
  min_order: number | null;
}

export interface AdminInquiry {
  id: string;
  created_at: string;
  name: string;
  email: string;
  company: string | null;
  message: string | null;
  status: InquiryStatus;
  converted_order_number?: string | null;
  inquiry_items: AdminInquiryItem[];
}

const STATUSES: InquiryStatus[] = ["new", "contacted", "closed"];
type Filter = "all" | InquiryStatus;
const FILTERS: Filter[] = ["all", "new", "contacted", "closed"];

const DATE_FMT = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

function formatDate(iso: string): string {
  return `${DATE_FMT.format(new Date(iso))} UTC`;
}

function itemTotals(items: AdminInquiryItem[]): { pieces: number; estimate: number } {
  return items.reduce(
    (acc, item) => ({
      pieces: acc.pieces + item.quantity,
      estimate: acc.estimate + item.quantity * Number(item.price_from ?? 0),
    }),
    { pieces: 0, estimate: 0 },
  );
}

export function InquiryBoard({ initial }: { initial: AdminInquiry[] }) {
  const [inquiries, setInquiries] = useState(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);
  const [convertedMap, setConvertedMap] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initial
        .filter((i) => i.converted_order_number)
        .map((i) => [i.id, i.converted_order_number as string]),
    ),
  );
  const [convertErrors, setConvertErrors] = useState<Record<string, string>>({});
  const [, startTransition] = useTransition();

  const counts = useMemo(() => {
    const base: Record<Filter, number> = {
      all: inquiries.length,
      new: 0,
      contacted: 0,
      closed: 0,
    };
    for (const inquiry of inquiries) base[inquiry.status] += 1;
    return base;
  }, [inquiries]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inquiries.filter((inquiry) => {
      if (filter !== "all" && inquiry.status !== filter) return false;
      if (!q) return true;
      return (
        inquiry.name.toLowerCase().includes(q) ||
        inquiry.email.toLowerCase().includes(q) ||
        (inquiry.company?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [inquiries, filter, query]);

  function handleStatus(id: string, next: InquiryStatus) {
    const previous = inquiries.find((i) => i.id === id)?.status;
    if (!previous || previous === next) return;

    setErrorId(null);
    setBusyId(id);
    setInquiries((cur) =>
      cur.map((i) => (i.id === id ? { ...i, status: next } : i)),
    );

    startTransition(async () => {
      const result = await updateInquiryStatus(id, next);
      if (!result.ok) {
        setInquiries((cur) =>
          cur.map((i) => (i.id === id ? { ...i, status: previous } : i)),
        );
        setErrorId(id);
      }
      setBusyId(null);
    });
  }

  function handleConvert(inquiry: AdminInquiry) {
    setConvertErrors((cur) => {
      const next = { ...cur };
      delete next[inquiry.id];
      return next;
    });
    setBusyId(inquiry.id);

    startTransition(async () => {
      const result = await convertInquiryToOrder(inquiry.id);
      if (!result.ok) {
        setConvertErrors((cur) => ({ ...cur, [inquiry.id]: result.error }));
      } else {
        setConvertedMap((cur) => ({ ...cur, [inquiry.id]: result.orderNumber }));
        setInquiries((cur) =>
          cur.map((i) => (i.id === inquiry.id ? { ...i, status: "closed" } : i)),
        );
      }
      setBusyId(null);
    });
  }

  if (inquiries.length === 0) {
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
          <path d="M8 26h9l3.5 6h7L31 26h9" />
          <path d="M12 10h24l4 16v12H8V26l4-16Z" />
        </svg>
        <p className="mt-5 font-display text-2xl font-normal text-ink">
          No Inquiries Yet
        </p>
        <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-ink-soft">
          Wholesale quote requests will appear here as buyers submit them from
          the storefront.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-5 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter inquiries by status"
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
                className={`inline-flex items-center gap-2 border px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-paper text-ink-soft hover:border-ink hover:text-ink"
                }`}
              >
                <span>{value}</span>
                <span className="tabular-nums opacity-75">
                  ({counts[value]})
                </span>
              </button>
            );
          })}
        </div>

        <label className="relative block sm:w-72">
          <span className="sr-only">Search inquiries</span>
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
            placeholder="Search name, email, company..."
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
          No inquiries match this view.
        </p>
      ) : (
        <ul className="mt-8 space-y-5">
          {visible.map((inquiry) => {
            const { pieces, estimate } = itemTotals(inquiry.inquiry_items);
            return (
              <li
                key={inquiry.id}
                className="relative border border-line bg-paper"
              >
                <div
                  className={`absolute bottom-0 left-0 top-0 w-[3px] ${STATUS_DOT[inquiry.status]}`}
                  aria-hidden="true"
                />
                <div className="p-6 pl-7 sm:p-8 sm:pl-9">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <StatusBadge status={inquiry.status} />
                        <span className="text-[11.5px] uppercase tracking-[0.12em] text-ink-soft">
                          {formatDate(inquiry.created_at)}
                        </span>
                      </div>
                      <p className="mt-3 font-display text-2xl font-normal text-ink">
                        {inquiry.name}
                        {inquiry.company ? (
                          <span className="text-ink-soft"> · {inquiry.company}</span>
                        ) : null}
                      </p>
                      <a
                        href={`mailto:${inquiry.email}`}
                        className="mt-1 inline-block text-[13px] text-ink underline underline-offset-4 transition-opacity hover:opacity-65"
                      >
                        {inquiry.email}
                      </a>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <div
                        className="inline-flex border border-line"
                        role="group"
                        aria-label={`Set status for ${inquiry.name}`}
                      >
                        {STATUSES.map((option) => {
                          const active = inquiry.status === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => handleStatus(inquiry.id, option)}
                              disabled={busyId === inquiry.id}
                              aria-pressed={active}
                              className={`border-r border-line px-3.5 py-2 text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors last:border-r-0 disabled:opacity-50 ${
                                active
                                  ? "bg-ink text-white"
                                  : "bg-paper text-ink-soft hover:bg-paper-deep hover:text-ink"
                              }`}
                            >
                              {STATUS_LABEL[option]}
                            </button>
                          );
                        })}
                      </div>
                      {convertedMap[inquiry.id] ? (
                        <Link
                          href="/admin/orders"
                          className="border border-[#1d6b66]/40 bg-[#e6f5f3] px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#144d49] transition-colors hover:border-[#1d6b66]"
                        >
                          View Order {convertedMap[inquiry.id]}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleConvert(inquiry)}
                          disabled={busyId === inquiry.id}
                          className="border border-line bg-paper px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white disabled:opacity-50"
                        >
                          Convert to Order
                        </button>
                      )}
                      {errorId === inquiry.id && (
                        <span className="text-[12px] text-red-700">
                          Update failed. Try again.
                        </span>
                      )}
                      {convertErrors[inquiry.id] && (
                        <span className="text-[12px] text-[#8f3d36]">
                          {convertErrors[inquiry.id]}
                        </span>
                      )}
                    </div>
                  </div>

                  {inquiry.message && (
                    <p className="mt-5 border-l-2 border-line bg-paper-deep px-4 py-3 text-[13.5px] leading-relaxed text-ink-soft">
                      {inquiry.message}
                    </p>
                  )}

                  <div className="mt-6 border-t border-line pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-soft">
                      <span>
                        {inquiry.inquiry_items.length} item
                        {inquiry.inquiry_items.length === 1 ? "" : "s"}
                      </span>
                      <span className="tabular-nums text-ink">
                        {pieces.toLocaleString()} pcs · est. $
                        {estimate.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <ul className="mt-3 divide-y divide-line text-[13.5px]">
                      {inquiry.inquiry_items.map((item, index) => (
                        <li
                          key={`${inquiry.id}-${index}`}
                          className="flex items-center justify-between gap-4 py-2.5"
                        >
                          <span className="min-w-0 truncate text-ink">
                            {item.name}
                            {item.material ? (
                              <span className="text-ink-soft"> · {item.material}</span>
                            ) : null}
                          </span>
                          <span className="shrink-0 tabular-nums text-ink-soft">
                            qty {item.quantity.toLocaleString()}
                            {item.price_from != null
                              ? ` · from $${Number(item.price_from).toFixed(2)}`
                              : ""}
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
