"use client";

import Link from "next/link";
import type { InquiryStatus } from "@/app/actions/admin";
import { StatusBadge } from "@/components/inquiry/StatusBadge";
import { useCurrency } from "@/context/CurrencyContext";

export interface AccountInquiryItem {
  name: string;
  quantity: number;
  price_from: number | string | null;
}

export interface AccountInquiry {
  id: string;
  created_at: string;
  status: InquiryStatus;
  inquiry_items: AccountInquiryItem[];
}

const DATE_FMT = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function totals(items: AccountInquiryItem[]): { pieces: number; estimate: number } {
  return items.reduce(
    (acc, item) => ({
      pieces: acc.pieces + item.quantity,
      estimate: acc.estimate + item.quantity * Number(item.price_from ?? 0),
    }),
    { pieces: 0, estimate: 0 },
  );
}

export function InquiryHistory({ inquiries }: { inquiries: AccountInquiry[] }) {
  const { resolvePrice } = useCurrency();

  if (inquiries.length === 0) {
    return (
      <div className="border border-line bg-paper-deep px-6 py-14 text-center">
        <p className="font-display text-2xl font-normal text-ink">
          No inquiries yet
        </p>
        <p className="mx-auto mt-2 max-w-sm text-[13.5px] text-ink-soft">
          Add pieces to your bag and submit a quote request to track it here.
        </p>
        <Link href="/shop" className="tf-btn tf-btn-outline mt-6">
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-line border border-line bg-paper">
      {inquiries.map((inquiry) => {
        const { pieces, estimate } = totals(inquiry.inquiry_items);
        const names = inquiry.inquiry_items
          .map((i) => i.name)
          .slice(0, 3)
          .join(", ");
        const extra = inquiry.inquiry_items.length - 3;
        return (
          <li key={inquiry.id} className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <StatusBadge status={inquiry.status} />
                <time className="text-[12px] text-ink-soft">
                  {DATE_FMT.format(new Date(inquiry.created_at))}
                </time>
              </div>
              <span className="text-[12.5px] tabular-nums text-ink-soft">
                {inquiry.inquiry_items.length} item
                {inquiry.inquiry_items.length === 1 ? "" : "s"} · {pieces.toLocaleString()} pcs · est.{" "}
                {resolvePrice({ priceUsd: estimate }).formatted}
              </span>
            </div>
            {names && (
              <p className="mt-3 truncate text-[14px] text-ink">
                {names}
                {extra > 0 ? `, +${extra} more` : ""}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
