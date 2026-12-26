"use client";

import Image from "next/image";
import Link from "next/link";
import type { InquiryItem } from "@/lib/inquiry";
import { useInquiry } from "@/context/InquiryContext";
import { useCurrency } from "@/context/CurrencyContext";

interface InquiryLineItemProps {
  item: InquiryItem;
}

export function InquiryLineItem({ item }: InquiryLineItemProps) {
  const { setQuantity, remove } = useInquiry();
  const { resolvePrice } = useCurrency();
  const step = Math.max(1, Math.round(item.minOrder / 4));

  return (
    <li className="flex gap-5 py-6">
      <Link
        href={`/shop/${item.productId}`}
        aria-hidden
        tabIndex={-1}
        className="relative h-24 w-24 shrink-0 overflow-hidden border border-line bg-white"
      >
        {item.image && (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="96px"
            className="object-contain p-2"
          />
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.14em] text-ink-soft">
              {item.material}
            </p>
            <Link
              href={`/shop/${item.productId}`}
              className="mt-0.5 block font-display text-xl font-normal leading-snug text-ink transition-opacity hover:opacity-65"
            >
              {item.name}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => remove(item.productId)}
            aria-label={`Remove ${item.name}`}
            className="shrink-0 cursor-pointer p-1 text-ink-soft transition-colors hover:text-ink"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center border border-line">
            <button
              type="button"
              onClick={() => setQuantity(item.productId, item.quantity - step)}
              disabled={item.quantity <= item.minOrder}
              aria-label="Decrease quantity"
              className="flex h-9 w-9 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-paper-deep disabled:cursor-not-allowed disabled:opacity-35"
            >
              -
            </button>
            <input
              type="number"
              value={item.quantity}
              min={item.minOrder}
              step={step}
              max={100000}
              onChange={(e) => setQuantity(item.productId, Number(e.target.value))}
              aria-label={`Quantity for ${item.name}, minimum ${item.minOrder} pieces`}
              className="w-14 bg-transparent text-center text-[13px] text-ink focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              type="button"
              onClick={() => setQuantity(item.productId, item.quantity + step)}
              aria-label="Increase quantity"
              className="flex h-9 w-9 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-paper-deep"
            >
              +
            </button>
          </div>

          <div className="text-right">
            <p className="text-[11px] uppercase tracking-[0.1em] text-ink-soft">
              min {item.minOrder} pcs
            </p>
            <p className="font-display text-xl text-ink">
              {resolvePrice({ priceUsd: item.quantity * item.priceFrom }).formatted}
            </p>
          </div>
        </div>
      </div>
    </li>
  );
}
