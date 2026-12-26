"use client";

import Link from "next/link";
import { useInquiry } from "@/context/InquiryContext";
import { useCurrency } from "@/context/CurrencyContext";
import { inquiryEstimateFrom, inquiryTotalPieces } from "@/lib/inquiry";
import { InquiryLineItem } from "./InquiryLineItem";
import { InquiryContactForm } from "./InquiryContactForm";

export function InquiryPageClient() {
  const { items, hydrated, clear } = useInquiry();
  const { resolvePrice } = useCurrency();

  if (!hydrated) {
    return <div className="mx-auto min-h-[60vh] max-w-[1440px] px-5 py-16 sm:px-10" />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-28 text-center">
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.95"
          className="mx-auto mb-6 text-ink"
          aria-hidden="true"
        >
          <path d="M12 17h24l2 24H10l2-24Z" />
          <path d="M18 17v-3a6 6 0 0 1 12 0v3" />
        </svg>
        <h1 className="font-display text-4xl font-normal text-ink">
          Your Shopping Bag Is Empty
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[14.5px] leading-relaxed text-ink-soft">
          Browse the collection and add pieces you would like a quote for. Our
          Bali studio will confirm availability and shipping.
        </p>
        <Link href="/shop" className="tf-btn tf-btn-solid mt-8">
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-12 sm:px-10 lg:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Order &amp; Quote Request
          </p>
          <h1 className="mt-2 font-display text-4xl font-normal tracking-tight text-ink sm:text-[3rem]">
            Your Shopping Bag
          </h1>
        </div>
        <button
          type="button"
          onClick={clear}
          className="cursor-pointer text-[11px] uppercase tracking-[0.14em] text-ink-soft underline underline-offset-4 transition-colors hover:text-ink"
        >
          Clear list
        </button>
      </div>

      <div className="mt-10 grid gap-14 lg:grid-cols-[1fr_24rem]">
        <ul className="divide-y divide-line border-b border-line">
          {items.map((item) => (
            <InquiryLineItem key={item.productId} item={item} />
          ))}
        </ul>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="border border-line bg-paper-deep p-7">
            <h2 className="font-display text-2xl font-normal text-ink">
              Order Summary
            </h2>
            <dl className="mt-5 space-y-2.5 text-[13.5px]">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Items</dt>
                <dd className="text-ink">{items.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Total pieces</dt>
                <dd className="text-ink">{inquiryTotalPieces(items)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3">
                <dt className="text-ink-soft">Estimate from</dt>
                <dd className="font-display text-xl text-ink">
                  {resolvePrice({ priceUsd: inquiryEstimateFrom(items) }).formatted}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[12px] leading-relaxed text-ink-soft">
              Indicative only. Final pricing and shipping are confirmed by our
              studio on reply.
            </p>
            <div className="mt-6">
              <InquiryContactForm items={items} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
