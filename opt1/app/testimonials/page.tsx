import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader } from "@/components/site/PageHeader";
import { TESTIMONIALS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Testimonials, what wholesale buyers say",
  description:
    "Designers and jewellery brands on working with Artfuli Jewelry for solid 925 sterling silver components and one-stop manufacturing.",
  alternates: { canonical: "/testimonials" },
};

export default function TestimonialsPage() {
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Client Stories"
        title="What Our Buyers Say"
        subtitle="Designers, makers, and brands who source sterling silver and bronze pieces from our workshop in Bali."
      />

      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10">
        <div className="grid border-l border-t border-line md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.name}
              className="flex flex-col border-b border-r border-line bg-paper p-8 sm:p-10"
            >
              <span
                className="font-display text-5xl leading-none text-ink/20"
                aria-hidden="true"
              >
                &ldquo;
              </span>
              <blockquote className="mt-3 flex-1 font-display text-xl font-normal leading-relaxed text-ink">
                {t.quote}
              </blockquote>
              <figcaption className="mt-8 border-t border-line pt-4">
                <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-ink">
                  {t.name}
                </p>
                <p className="mt-1 text-[12.5px] text-ink-soft">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link href="/shop" className="tf-btn tf-btn-outline">
            Explore Collection
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
