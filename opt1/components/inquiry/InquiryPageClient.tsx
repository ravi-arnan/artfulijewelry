"use client";

import { useState } from "react";
import Link from "next/link";
import { useInquiry } from "@/context/InquiryContext";
import { useCurrency } from "@/context/CurrencyContext";
import { inquiryEstimateFrom, inquiryTotalPieces } from "@/lib/inquiry";
import { InquiryLineItem } from "./InquiryLineItem";
import { InquiryContactForm } from "./InquiryContactForm";
import { CheckoutForm } from "./CheckoutForm";

type BagMode = "checkout" | "inquiry";

export function InquiryPageClient() {
  const { items, hydrated, clear } = useInquiry();
  const { resolvePrice } = useCurrency();
  const [mode, setMode] = useState<BagMode>("checkout");
  const [orderResult, setOrderResult] = useState<{
    orderNumber: string;
    state: "paid" | "pending";
  } | null>(null);

  if (!hydrated) {
    return <div className="mx-auto min-h-[60vh] max-w-[1440px] px-5 py-16 sm:px-10" />;
  }

  if (orderResult) {
    return (
      <div className="mx-auto max-w-xl px-6 py-28 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#1d6b66]">
          {orderResult.state === "paid" ? "Payment Received" : "Awaiting Payment"}
        </p>
        <h1 className="mt-3 font-display text-4xl font-normal text-ink">
          Order {orderResult.orderNumber}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[14.5px] leading-relaxed text-ink-soft">
          {orderResult.state === "paid"
            ? "Thank you for your order. Our Bali studio has received your payment and will follow up with dispatch details."
            : "Your order has been created and is waiting for payment confirmation via Midtrans."}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          <Link href="/shop" className="tf-btn tf-btn-solid">
            Continue Shopping
          </Link>
          <Link href="/contact" className="tf-link-underline">
            Contact Studio
          </Link>
        </div>
      </div>
    );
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
          Browse the collection and add pieces you would like to order or
          request a wholesale quote for.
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
            Order &amp; Checkout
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

      <div className="mt-10 grid gap-14 lg:grid-cols-[1fr_25rem]">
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
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="font-display text-xl text-ink">
                  {resolvePrice({ priceUsd: inquiryEstimateFrom(items) }).formatted}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[12px] leading-relaxed text-ink-soft">
              Free DHL / EMS shipping on orders over $2,000. Below that, final
              shipping is confirmed separately.
            </p>

            <div
              className="mt-6 grid grid-cols-2 border border-line"
              role="tablist"
              aria-label="Checkout method"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "checkout"}
                onClick={() => setMode("checkout")}
                className={`py-2.5 text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  mode === "checkout"
                    ? "bg-ink text-white"
                    : "bg-paper text-ink-soft hover:text-ink"
                }`}
              >
                Pay Online
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "inquiry"}
                onClick={() => setMode("inquiry")}
                className={`border-l border-line py-2.5 text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  mode === "inquiry"
                    ? "bg-ink text-white"
                    : "bg-paper text-ink-soft hover:text-ink"
                }`}
              >
                Request Quote
              </button>
            </div>

            <div className="mt-6">
              {mode === "checkout" ? (
                <CheckoutForm
                  items={items}
                  onPaid={(orderNumber, state) => {
                    clear();
                    setOrderResult({ orderNumber, state });
                  }}
                />
              ) : (
                <InquiryContactForm items={items} />
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
