import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { BRAND, CONTACT } from "@/lib/data";

export const metadata: Metadata = {
  title: "Shipping, worldwide via DHL & EMS",
  description:
    "We ship wholesale orders worldwide via DHL and EMS, with free shipping on orders over $2,000 to major regions.",
  alternates: { canonical: "/shipping" },
};

const FREE_REGIONS = [
  "United States",
  "Canada",
  "Mexico",
  "Europe",
  "Australia & New Zealand",
  "Japan & South Korea",
  "China, Hong Kong & Taiwan",
  "Singapore",
];

export default function ShippingPage() {
  return (
    <SiteShell>
      {/* 1. Split Editorial Hero */}
      <section className="grid bg-paper-deep lg:grid-cols-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden lg:aspect-auto lg:min-h-[520px]">
          <img
            src="/images/duo-delivery.webp"
            alt="Artfuli Jewelry turquoise gift box and navy travel pouch"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center sm:px-12 lg:px-20 lg:py-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Delivery &amp; Care
          </p>
          <h1 className="mt-3 font-display text-4xl font-normal tracking-tight text-ink sm:text-[3.4rem] sm:leading-[1.08]">
            Shipping Worldwide
          </h1>
          <p className="mt-5 max-w-md text-[14.5px] leading-relaxed text-ink-soft">
            Dispatched directly from our Bali workshop via{" "}
            {CONTACT.shipping.join(" and ")} with full tracking, complimentary on
            orders over {BRAND.freeShippingThreshold} to major regions.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
            <a
              href={CONTACT.whatsapp[0].href}
              target="_blank"
              rel="noopener noreferrer"
              className="tf-btn tf-btn-solid"
            >
              Contact Studio
            </a>
            <Link href="/shop" className="tf-link-underline">
              Explore Collection
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Three Hairline Experience Pillars */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:py-28">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-display text-3xl font-normal text-ink sm:text-[2.5rem]">
            The Artfuli Delivery Standard
          </h2>
        </div>

        <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          <div className="flex flex-col items-center text-center">
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.95"
              className="mb-4 text-ink"
              aria-hidden="true"
            >
              <circle cx="24" cy="24" r="16" />
              <ellipse cx="24" cy="24" rx="7.5" ry="16" />
              <line x1="8" y1="24" x2="40" y2="24" />
              <path d="M11 16h26M11 32h26" />
            </svg>
            <h3 className="font-display text-2xl font-normal text-ink">
              {CONTACT.shipping.join(" & ")} Couriers
            </h3>
            <p className="mt-3 max-w-[36ch] text-[13.5px] leading-relaxed text-ink-soft">
              Fully tracked from our Bali studio to your door. Express dispatch
              options are available on request.
            </p>
          </div>

          <div className="flex flex-col items-center text-center">
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.95"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mb-4 text-ink"
              aria-hidden="true"
            >
              <rect x="9" y="21" width="30" height="20" />
              <rect x="6.5" y="15.5" width="35" height="5.5" />
              <line x1="21.5" y1="15.5" x2="21.5" y2="41" />
              <line x1="26.5" y1="15.5" x2="26.5" y2="41" />
              <path d="M24 15.5 C20 8, 12 9.5, 14 14 C15.2 16.5, 20.5 15.5, 24 15.5 Z" />
              <path d="M24 15.5 C28 8, 36 9.5, 34 14 C32.8 16.5, 27.5 15.5, 24 15.5 Z" />
            </svg>
            <h3 className="font-display text-2xl font-normal text-ink">
              Complimentary Over {BRAND.freeShippingThreshold}
            </h3>
            <p className="mt-3 max-w-[36ch] text-[13.5px] leading-relaxed text-ink-soft">
              Free shipping applies automatically on orders over{" "}
              {BRAND.freeShippingThreshold} to listed major regions.
            </p>
          </div>

          <div className="flex flex-col items-center text-center">
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.95"
              strokeLinecap="square"
              className="mb-4 text-ink"
              aria-hidden="true"
            >
              <rect x="11" y="7" width="26" height="34" />
              <line x1="17" y1="16" x2="31" y2="16" />
              <line x1="17" y1="22" x2="31" y2="22" />
              <line x1="17" y1="28" x2="25" y2="28" />
              <circle cx="30" cy="33" r="4" />
            </svg>
            <h3 className="font-display text-2xl font-normal text-ink">
              Customs &amp; Duties
            </h3>
            <p className="mt-3 max-w-[36ch] text-[13.5px] leading-relaxed text-ink-soft">
              Import duties are set by your destination country. We prepare clear,
              accurate documentation for every parcel.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Free-Shipping Regions Editorial Split */}
      <section className="grid border-y border-line bg-paper-deep lg:grid-cols-2">
        <div className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-20 lg:py-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Global Destinations
          </p>
          <h2 className="mt-3 font-display text-3xl font-normal text-ink sm:text-[2.5rem]">
            Complimentary Shipping Regions
          </h2>
          <p className="mt-3 max-w-md text-[14px] leading-relaxed text-ink-soft">
            Eligible orders above {BRAND.freeShippingThreshold} ship free to the
            destinations below. Other regions ship at transparent quoted rates.
          </p>

          <ul className="mt-8 grid border-t border-line sm:grid-cols-2 sm:gap-x-8">
            {FREE_REGIONS.map((region) => (
              <li
                key={region}
                className="flex items-center justify-between border-b border-line py-3.5 text-[14px] text-ink"
              >
                <span>{region}</span>
                <span className="h-1.5 w-1.5 bg-gold" aria-hidden="true" />
              </li>
            ))}
          </ul>

          <p className="mt-7 text-[13px] text-ink-soft">
            Shipping to another destination? Reach us on WhatsApp at{" "}
            <a
              href={CONTACT.whatsapp[0].href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline underline-offset-4 hover:opacity-65"
            >
              {CONTACT.whatsapp[0].number}
            </a>{" "}
            for a custom rate.
          </p>
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden lg:aspect-auto lg:min-h-[480px]">
          <img
            src="/images/mega-shipping.webp"
            alt="Insured international jewelry packaging prepared for dispatch"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* 4. Calm Client Care CTA */}
      <section className="mx-auto max-w-2xl px-6 py-20 text-center lg:py-24">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
          Client Care
        </p>
        <h2 className="mt-3 font-display text-3xl font-normal text-ink sm:text-[2.25rem]">
          Questions About Your Shipment?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-ink-soft">
          Our Bali studio team can confirm lead times, courier options, and
          export paperwork before your order leaves the bench.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          <a
            href={CONTACT.whatsapp[0].href}
            target="_blank"
            rel="noopener noreferrer"
            className="tf-btn tf-btn-outline"
          >
            Message on WhatsApp
          </a>
          <Link href="/help" className="tf-link-underline">
            Help &amp; FAQ
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
