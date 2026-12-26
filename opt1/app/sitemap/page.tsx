import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader } from "@/components/site/PageHeader";
import { CATEGORIES, COLLECTIONS, SERVICES } from "@/lib/data";
import { STATUS_KEYS, STATUS_LABEL } from "@/lib/productStatus";

export const metadata: Metadata = {
  title: "Sitemap, browse every page",
  description:
    "A directory of every section of the Artfuli Jewelry site: shop categories, collections, services and company pages.",
  alternates: { canonical: "/sitemap" },
};

const MAIN_PAGES = [
  { label: "Home", href: "/" },
  { label: "Shop the catalog", href: "/shop" },
  { label: "Our Story", href: "/about" },
  { label: "Shipping", href: "/shipping" },
  { label: "Services", href: "/services" },
  { label: "Certificates", href: "/certificate" },
  { label: "Help & FAQ", href: "/help" },
  { label: "Contact Us", href: "/contact" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Inquiry list", href: "/inquiry" },
  { label: "Sign in", href: "/login" },
  { label: "Create account", href: "/signup" },
];

function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div className="border-t border-line pt-6">
      <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink">
        {title}
      </h2>
      <ul className="mt-5 space-y-2.5">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link
              href={l.href}
              className="text-[13.5px] text-ink-soft underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SitemapPage() {
  const categoryLinks = CATEGORIES.map((c) => ({
    label: `${c.name} (${c.itemCount})`,
    href: `/shop?category=${c.slug}`,
  }));
  const collectionLinks = [
    ...COLLECTIONS.map((c) => ({ label: c.name, href: `/shop?collection=${c.slug}` })),
    ...STATUS_KEYS.map((s) => ({ label: STATUS_LABEL[s], href: `/shop?status=${s}` })),
  ];
  const serviceLinks = [
    ...SERVICES.map((s) => ({ label: s.title, href: `/services/${s.slug}` })),
    { label: "Metal Assay Certificates", href: "/certificate" },
  ];

  return (
    <SiteShell>
      <PageHeader
        eyebrow="Directory"
        title="Sitemap"
        subtitle="Every section of Artfuli Jewelry in one place."
      />

      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <LinkColumn title="Pages" links={MAIN_PAGES} />
          <LinkColumn title="Shop by Category" links={categoryLinks} />
          <LinkColumn title="Collections" links={collectionLinks} />
          <LinkColumn title="Services" links={serviceLinks} />
        </div>
      </section>
    </SiteShell>
  );
}
