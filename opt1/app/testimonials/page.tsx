import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { BRAND, CONTACT, TESTIMONIALS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Testimonials, what wholesale buyers say",
  description:
    "Designers and jewellery brands on working with Artfuli Jewelry for solid 925 sterling silver components and one-stop manufacturing.",
  alternates: { canonical: "/testimonials" },
};

export default function TestimonialsPage() {
  return (
    <SiteShell>
      {/* Wide Editorial Hero Banner */}
      <header className="relative overflow-hidden bg-[#0f1616] text-white">
        <img
          src="/images/banner-testimonials.webp"
          alt="Minimalist handcrafted 925 sterling silver brushed cuff bracelet, polished signet ring, and geometric hollow pendant on dark slate"
          className="absolute inset-0 h-full w-full object-cover object-right"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0b1111]/90 via-[#0b1111]/65 to-[#0b1111]/20"
          aria-hidden="true"
        />
        <div className="relative mx-auto flex min-h-[380px] max-w-[1440px] flex-col justify-center px-5 py-20 sm:px-10 lg:min-h-[460px] lg:py-24">
          <div className="max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#81d8d0]">
              Client Stories
            </p>
            <h1 className="mt-3 font-display text-4xl font-normal tracking-tight text-white sm:text-[3.5rem] sm:leading-[1.06]">
              What Our Buyers Say
            </h1>
            <p className="mt-5 max-w-md text-[14.5px] leading-relaxed text-white/80">
              Independent designers, makers, and fine jewelry brands who source
              solid 925 sterling silver and bronze pieces from our Bali workshop
              since {BRAND.since}.
            </p>
          </div>
        </div>
      </header>

      {/* Hairline Proof Grid */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:py-28">
        <div className="grid border-l border-t border-line md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t, index) => (
            <figure
              key={t.name}
              className="flex flex-col justify-between border-b border-r border-line bg-paper p-9 transition-colors hover:bg-paper-deep sm:p-11"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className="font-display text-5xl leading-none text-ink/20"
                    aria-hidden="true"
                  >
                    &ldquo;
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.16em] text-ink-soft/75">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <blockquote className="mt-4 font-display text-[1.35rem] font-normal leading-[1.55] text-ink">
                  {t.quote}
                </blockquote>
              </div>

              <figcaption className="mt-10 border-t border-line pt-5">
                <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-ink">
                  {t.name}
                </p>
                <p className="mt-1 text-[13px] text-ink-soft">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Closing Editorial CTA Band */}
        <div className="mt-20 grid items-center border border-line bg-[#0f1616] text-white lg:grid-cols-[1.2fr_0.8fr]">
          <div className="px-8 py-14 sm:px-12 lg:px-16 lg:py-16">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#81d8d0]">
              Partner With Our Studio
            </p>
            <h2 className="mt-3 font-display text-3xl font-normal leading-tight text-white sm:text-[2.4rem]">
              Ready to Source Your Next Collection?
            </h2>
            <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-white/75">
              Browse open wholesale pricing across our full catalog or reach out
              directly for custom CAD, casting, and gold vermeil production.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 border-t border-white/15 px-8 py-10 sm:px-12 lg:justify-center lg:border-l lg:border-t-0">
            <Link
              href="/shop"
              className="border border-white bg-white px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#0f1616] transition-colors hover:bg-transparent hover:text-white"
            >
              Explore Collection
            </Link>
            <a
              href={CONTACT.whatsapp[0].href}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white/40 px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:border-white"
            >
              Contact Studio
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
