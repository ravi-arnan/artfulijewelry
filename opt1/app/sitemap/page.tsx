import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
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
  { label: "Shipping & Delivery", href: "/shipping" },
  { label: "Track Your Order", href: "/track" },
  { label: "Services", href: "/services" },
  { label: "Certificates", href: "/certificate" },
  { label: "Help & FAQ", href: "/help" },
  { label: "Contact Us", href: "/contact" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Shopping Bag & Checkout", href: "/inquiry" },
  { label: "My Account", href: "/account" },
  { label: "Sign in", href: "/login" },
  { label: "Create account", href: "/signup" },
];

function LinkColumn({
  number,
  title,
  links,
}: {
  number: string;
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div className="border-b border-r border-line bg-paper p-8 sm:p-10">
      <p className="font-mono text-[11px] tracking-[0.18em] text-ink-soft/75">
        {number}
      </p>
      <h2 className="mt-2 font-display text-2xl font-normal text-ink">
        {title}
      </h2>
      <ul className="mt-6 space-y-2.5 border-t border-line pt-5">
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
    ...COLLECTIONS.map((c) => ({
      label: c.name,
      href: `/shop?collection=${c.slug}`,
    })),
    ...STATUS_KEYS.map((s) => ({
      label: STATUS_LABEL[s],
      href: `/shop?status=${s}`,
    })),
  ];
  const serviceLinks = [
    ...SERVICES.map((s) => ({ label: s.title, href: `/services/${s.slug}` })),
    { label: "Metal Assay Certificates", href: "/certificate" },
  ];

  return (
    <SiteShell>
      {/* Centered Editorial Header */}
      <header className="border-b border-line bg-paper-deep">
        <div className="mx-auto max-w-[1440px] px-5 py-16 text-center sm:px-10 lg:py-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Site Index
          </p>
          <h1 className="mx-auto mt-3 max-w-2xl font-display text-4xl font-normal tracking-tight text-ink sm:text-[3.4rem] sm:leading-[1.08]">
            Sitemap
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-ink-soft">
            Every section, category, collection, and workshop service at Artfuli
            Jewelry organized in one directory.
          </p>
        </div>
      </header>

      {/* Hairline Directory Grid */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 lg:py-24">
        <div className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          <LinkColumn number="01" title="Pages" links={MAIN_PAGES} />
          <LinkColumn
            number="02"
            title="Shop by Category"
            links={categoryLinks}
          />
          <LinkColumn
            number="03"
            title="Collections"
            links={collectionLinks}
          />
          <LinkColumn number="04" title="Services" links={serviceLinks} />
        </div>
      </section>
    </SiteShell>
  );
}
