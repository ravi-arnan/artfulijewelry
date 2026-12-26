import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader } from "@/components/site/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { SERVICES, getService, CONTACT } from "@/lib/data";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return { title: "Service" };
  return {
    title: `${service.title}: one-stop service`,
    description: service.intro,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const others = SERVICES.filter((s) => s.slug !== service.slug);

  return (
    <SiteShell>
      <PageHeader eyebrow="One-stop services" title={service.title} subtitle={service.intro} />

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-14 lg:grid-cols-[1fr_18rem]">
          <div>
            <h2 className="font-display text-3xl font-normal text-ink">
              What is included
            </h2>
            <ul className="mt-7 divide-y divide-line border-t border-b border-line">
              {service.highlights.map((item) => (
                <li key={item} className="flex items-center gap-4 py-4">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="shrink-0 text-gold-deep"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span className="text-[14.5px] text-ink-soft">{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-12 flex flex-col items-start gap-6 border border-line bg-paper-deep p-8 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-2xl font-normal text-ink">
                  Bring us your project
                </h3>
                <p className="mt-2 max-w-md text-[14px] leading-relaxed text-ink-soft">
                  Share a reference and we will quote lead time and pricing.
                </p>
              </div>
              <ButtonLink
                href={CONTACT.whatsapp[0].href}
                variant="ink"
                className="shrink-0"
              >
                Message us
              </ButtonLink>
            </div>
          </div>

          <aside className="lg:border-l lg:border-line lg:pl-8">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-soft">
              Other services
            </h2>
            <ul className="mt-5 space-y-1">
              {others.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="group/link flex items-center justify-between gap-2 py-2.5 text-[13.5px] text-ink-soft transition-colors hover:text-ink"
                  >
                    <span>{s.title}</span>
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      className="shrink-0 opacity-0 transition-opacity group-hover/link:opacity-100"
                      aria-hidden="true"
                    >
                      <line x1="7" y1="17" x2="17" y2="7" />
                      <polyline points="8 7 17 7 17 16" />
                    </svg>
                  </Link>
                </li>
              ))}
              <li className="border-t border-line pt-2 mt-2">
                <Link
                  href="/certificate"
                  className="flex items-center gap-2 py-2 text-[13.5px] text-ink-soft transition-colors hover:text-ink"
                >
                  Metal Assay Certificates
                </Link>
              </li>
            </ul>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
