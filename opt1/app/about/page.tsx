import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";

export const metadata: Metadata = {
  title: "About, handmade silver from Bali since 2004",
  description:
    "Artfuli Jewelry is a jewelry manufacturer in Bali producing solid 925 sterling silver beads, findings and finished jewelry at wholesale prices since 2004.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <SiteShell>
      {/* 1. Full-Bleed Heritage Banner */}
      <section className="relative h-[clamp(360px,52svh,520px)] w-full overflow-hidden bg-[#161616]">
        <img
          src="/images/banner-workshop.webp"
          alt="Artfuli Jewelry Bali silversmith workshop"
          className="h-full w-full object-cover object-[center_82%]"
        />
        <div className="absolute inset-0 bg-black/35" aria-hidden="true" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
          <p className="text-[12.5px] font-medium uppercase tracking-[0.26em] text-white/90 sm:text-[13.5px]">
            Our Story
          </p>
          <h1 className="mt-3 max-w-5xl font-display text-3xl font-normal tracking-tight sm:text-5xl lg:whitespace-nowrap lg:text-[4rem] lg:leading-[1.06]">
            Handmade Silver from Bali, Since 2004
          </h1>
          <p className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-white/90 sm:text-[17px]">
            A family-run jewelry manufacturer producing solid sterling silver
            components and finished pieces for studios and brands worldwide.
          </p>
        </div>
      </section>

      {/* 2. Split Editorial 1: Craft & Origins */}
      <section className="grid bg-paper-deep lg:grid-cols-2">
        <div className="relative aspect-[4/5] w-full overflow-hidden sm:aspect-[4/3] lg:aspect-auto lg:min-h-[540px]">
          <img
            src="/images/mega-about-craft.webp"
            alt="Artfuli Jewelry handcrafting heritage"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-20 lg:py-24">
          <h2 className="font-display text-3xl font-normal text-ink sm:text-[2.6rem] sm:leading-[1.12]">
            Two Decades at the Bench
          </h2>
          <p className="mt-5 max-w-lg text-[14.5px] leading-[1.8] text-ink-soft">
            Artfuli Jewelry began in 2004 in a small workshop on the island of
            Bali. Two decades on, the craft remains unchanged: granulation,
            filigree, and stone work finished by hand with patience and balanced
            proportion.
          </p>
        </div>
      </section>

      {/* 3. Split Editorial 2: Complete House & Standards */}
      <section className="grid bg-paper lg:grid-cols-2">
        <div className="order-2 flex flex-col justify-center px-6 py-16 sm:px-12 lg:order-1 lg:px-20 lg:py-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Standards &amp; Precision
          </p>
          <h2 className="mt-3 font-display text-3xl font-normal text-ink sm:text-[2.6rem] sm:leading-[1.12]">
            Complete Manufacturing Under One Roof
          </h2>
          <p className="mt-5 max-w-lg text-[14.5px] leading-[1.8] text-ink-soft">
            We run our own casting, plating, and finishing in-house, including
            computerized laser engraving and a dedicated second casting line. A
            design can move from pencil sketch or CAD file to a finished,
            hallmarked piece without leaving our facility.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-6">
            <Link href="/certificate" className="tf-btn tf-btn-outline">
              View Certificates
            </Link>
            <Link href="/services" className="tf-link-underline">
              Explore Services
            </Link>
          </div>
        </div>
        <div className="relative order-1 aspect-[4/5] w-full overflow-hidden sm:aspect-[4/3] lg:order-2 lg:aspect-auto lg:min-h-[540px]">
          <img
            src="/images/mega-about-standards.webp"
            alt="Verified 925 sterling silver quality standards"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* 4. Four Hairline House Pillars */}
      <section className="border-y border-line bg-paper-deep">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:py-24">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-display text-3xl font-normal text-ink sm:text-[2.4rem]">
              The Artfuli Standard
            </h2>
          </div>

          <div className="mt-14 grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            <div className="flex flex-col items-center text-center">
              <svg
                width="44"
                height="44"
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.95"
                className="mb-4 text-ink"
                aria-hidden="true"
              >
                <circle cx="24" cy="27" r="12" />
                <polygon points="18,12 24,7 30,12 24,16" />
              </svg>
              <h3 className="font-display text-[1.4rem] font-normal text-ink">
                Made by Hand
              </h3>
              <p className="mt-2.5 max-w-[28ch] text-[13.5px] leading-relaxed text-ink-soft">
                Cast, soldered, and finished by skilled Bali bench artisans.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <svg
                width="44"
                height="44"
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.95"
                strokeLinecap="square"
                className="mb-4 text-ink"
                aria-hidden="true"
              >
                <polyline points="6,22 24,9 42,22" />
                <rect x="11" y="22" width="26" height="17" />
                <rect x="20" y="29" width="8" height="10" />
              </svg>
              <h3 className="font-display text-[1.4rem] font-normal text-ink">
                One Roof
              </h3>
              <p className="mt-2.5 max-w-[28ch] text-[13.5px] leading-relaxed text-ink-soft">
                Design, casting, plating, and setting inside our own workshop.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <svg
                width="44"
                height="44"
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.95"
                strokeLinecap="square"
                strokeLinejoin="miter"
                className="mb-4 text-ink"
                aria-hidden="true"
              >
                <polygon points="15,10 33,10 42,20 24,40 6,20" />
                <line x1="6" y1="20" x2="42" y2="20" />
                <polyline points="15,10 17,20 24,40" />
                <polyline points="33,10 31,20 24,40" />
                <polyline points="15,10 24,20 33,10" />
              </svg>
              <h3 className="font-display text-[1.4rem] font-normal text-ink">
                Genuine 925
              </h3>
              <p className="mt-2.5 max-w-[28ch] text-[13.5px] leading-relaxed text-ink-soft">
                Solid sterling silver and 2.5 micron 18k gold vermeil.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <svg
                width="44"
                height="44"
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.95"
                strokeLinecap="square"
                className="mb-4 text-ink"
                aria-hidden="true"
              >
                <polygon points="24,8 40,24 24,40 8,24" />
                <circle cx="24" cy="24" r="4" />
              </svg>
              <h3 className="font-display text-[1.4rem] font-normal text-ink">
                Direct Pricing
              </h3>
              <p className="mt-2.5 max-w-[28ch] text-[13.5px] leading-relaxed text-ink-soft">
                Transparent workshop pricing open to makers and brands alike.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Calm Bottom CTA */}
      <section className="mx-auto max-w-2xl px-6 py-20 text-center lg:py-24">
        <h2 className="font-display text-3xl font-normal text-ink sm:text-[2.25rem]">
          Explore the Workshop Collection
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-ink-soft">
          Browse over 900 sterling silver, gold vermeil, brass, and bronze
          designs or start a custom project with our studio.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          <Link href="/shop" className="tf-btn tf-btn-solid">
            Shop the Collection
          </Link>
          <Link href="/#consultation" className="tf-link-underline">
            Book a Consultation
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
