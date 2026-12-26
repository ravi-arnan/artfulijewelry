import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { SERVICES, CONTACT } from "@/lib/data";

export const metadata: Metadata = {
  title: "One-stop services: design, casting, plating & finishing",
  description:
    "From 3D design and casting to plating, stone setting, engraving and finishing, we manufacture your jewellery under one roof in Bali.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <SiteShell>
      {/* 1. Split Editorial Hero */}
      <section className="grid bg-paper-deep lg:grid-cols-2">
        <div className="relative aspect-[16/10] w-full overflow-hidden lg:aspect-auto lg:min-h-[480px]">
          <img
            src="/images/mega-services.webp"
            alt="Artfuli Jewelry full-service workshop in Bali"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center sm:px-12 lg:px-20 lg:py-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            One-Stop Services
          </p>
          <h1 className="mt-3 max-w-md font-display text-4xl font-normal tracking-tight text-ink sm:text-[3.2rem] sm:leading-[1.08]">
            Your Design, Made Under One Roof
          </h1>
          <p className="mt-5 max-w-md text-[14.5px] leading-relaxed text-ink-soft">
            Beyond our catalog we manufacture to order. Bring a sketch, sample,
            or CAD file and we handle every stage from first cast to final finish.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
            <a
              href={CONTACT.whatsapp[0].href}
              target="_blank"
              rel="noopener noreferrer"
              className="tf-btn tf-btn-solid"
            >
              Start a Project
            </a>
            <Link href="/certificate" className="tf-link-underline">
              Assay Certificates
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Clean Hairline Services Directory */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:py-24">
        <div className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, i) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className="group flex flex-col border-b border-r border-line bg-paper p-8 transition-colors hover:bg-paper-deep sm:p-10"
            >
              <span className="text-[10.5px] tracking-[0.18em] text-ink-soft">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2 className="mt-4 font-display text-2xl font-normal text-ink">
                {service.title}
              </h2>
              <p className="mt-3 flex-1 text-[13.5px] leading-relaxed text-ink-soft">
                {service.description}
              </p>
              <span className="mt-7 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink">
                <span>Learn More</span>
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  className="transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="13 6 19 12 13 18" />
                </svg>
              </span>
            </Link>
          ))}

          <Link
            href="/certificate"
            className="group flex flex-col border-b border-r border-line bg-paper-deep p-8 transition-colors hover:bg-[#efefef] sm:p-10"
          >
            <span className="text-[10.5px] tracking-[0.18em] text-ink-soft">
              {String(SERVICES.length + 1).padStart(2, "0")}
            </span>
            <h2 className="mt-4 font-display text-2xl font-normal text-ink">
              Metal Assay Certificates
            </h2>
            <p className="mt-3 flex-1 text-[13.5px] leading-relaxed text-ink-soft">
              Independent XRF scan certificates verifying the precious-metal
              purity of your gold, silver, platinum, and palladium pieces.
            </p>
            <span className="mt-7 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink">
              <span>View Certificates</span>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                className="transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="13 6 19 12 13 18" />
              </svg>
            </span>
          </Link>
        </div>

        {/* 3. Calm Bottom Custom Order CTA */}
        <div className="mt-16 flex flex-col items-start gap-6 border border-line bg-paper-deep p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
          <div>
            <h2 className="font-display text-3xl font-normal text-ink">
              Start a Custom Order
            </h2>
            <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-ink-soft">
              Send a sketch, sample, or CAD file. We will quote lead time and
              pricing, and produce a sample before any production run.
            </p>
          </div>
          <a
            href={CONTACT.whatsapp[0].href}
            target="_blank"
            rel="noopener noreferrer"
            className="tf-btn tf-btn-solid shrink-0"
          >
            Message Studio
          </a>
        </div>
      </section>
    </SiteShell>
  );
}
