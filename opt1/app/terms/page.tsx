import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { BRAND, CONTACT } from "@/lib/data";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Online Midtrans payments, cross-border card settlement, privacy policy, special handling, and wholesale ordering terms for Artfuli Jewelry.",
  alternates: { canonical: "/terms" },
};

interface PolicySection {
  id: string;
  number: string;
  title: string;
  ordered?: boolean;
  items: string[];
}

const SECTIONS: PolicySection[] = [
  {
    id: "ordering",
    number: "01",
    title: "Ordering & Payment",
    items: [
      "Online orders placed directly through our shopping bag are processed via Midtrans Snap, supporting QRIS, Indonesian Virtual Accounts (BCA, Mandiri, BNI, BRI, Permata, CIMB), e-wallets, and international Visa, Mastercard, JCB, and Amex cards.",
      "In accordance with Bank Indonesia regulations, all online card and digital payments are charged and settled in Indonesian Rupiah (IDR). Catalog prices may be previewed in USD or IDR for convenience.",
      "For large custom commissions or B2B wholesale invoices, wire transfer can be arranged through our studio upon request.",
      "Prices are quoted Free On Board (FOB) Bali. All weights and dimensions shown on the site are approximate and provided for shipping reference only.",
      `We ship directly from our Bali workshop worldwide via ${CONTACT.shipping.join(" and ")}.`,
    ],
  },
  {
    id: "refunds",
    number: "02",
    title: "Cancellations & Refunds",
    items: [
      "Because handmade silver and custom-plated orders enter production promptly, cancellation or change requests must be sent to info@artfulijewelry.id before production begins.",
      "Approved refunds for online payments are returned to the original payment method through Midtrans. Domestic refunds generally settle faster, while cross-border international card refunds typically take 7 to 45 business days depending on the issuing bank.",
      "Custom CAD, casting, and made-to-order finished pieces are final sale unless they arrive damaged or materially differ from the confirmed specification.",
    ],
  },
  {
    id: "privacy",
    number: "03",
    title: "Privacy Policy",
    items: [
      "This policy describes how we collect and protect your personal information. We take your privacy seriously and apply strict technical and operational safeguards.",
      "Information you submit during checkout, account registration, or inquiry submission is used solely to fulfill your order, coordinate shipping, and provide customer support.",
      "Payment credentials are handled directly by Midtrans on encrypted, PCI-compliant infrastructure. Artfuli Jewelry never stores your full card number or CVV.",
      "We do not sell, rent, or redistribute your personal details to third parties.",
    ],
  },
  {
    id: "handling",
    number: "04",
    title: "Special Handling & Finishes",
    items: [
      "Most designs can be finished in gold vermeil (24 karat or 18k gold over sterling), rose gold, black or white rhodium plating, solid black oxidation, color lacquer plating, or anti-tarnish bright silver (non-oxidized). Note your preferred finish in the order or inquiry notes.",
      "Every piece is crafted by experienced Bali artisans using verified 925 sterling silver, bronze, or brass under strict quality inspection.",
      "Custom designs and special production runs are typically completed within 2 to 3 weeks depending on volume and plating requirements.",
    ],
  },
  {
    id: "terms",
    number: "05",
    title: "General Terms & Conditions",
    ordered: true,
    items: [
      "Please ensure your shipment is covered with adequate transit insurance. Once a parcel is handed to the shipping carrier, Artfuli Jewelry is not liable for loss or damage during transit.",
      "We are not responsible for typographical errors on the website, including pricing, specifications, or SKU codes. If an error affects your order, we will contact you before proceeding.",
      `If you experience any issue placing an order online, please email us directly at ${CONTACT.emails[0].address}.`,
      "Prices are subject to change without prior notice due to precious metal market fluctuations. Confirmed orders remain locked at the rate invoiced.",
      "All pieces pictured on this site are handmade. Slight organic variations in texture, oxidation, or proportion may occur from piece to piece.",
      "While we maintain broad catalog availability, handmade production means certain designs may occasionally be between runs. Contact our studio to reserve upcoming batches.",
      "Products are sold by the piece rather than by the gram. Listed weights are estimates for logistics reference only.",
      "Customers are responsible for any import duties, VAT, or customs fees imposed by their destination country in addition to shipping charges.",
      `We are not liable for any injury or allergic reaction arising from the wearing or misuse of our products. Established in Bali since ${BRAND.since}.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <SiteShell>
      {/* Centered Editorial Header */}
      <header className="border-b border-line bg-paper-deep">
        <div className="mx-auto max-w-[1440px] px-5 py-16 text-center sm:px-10 lg:py-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Studio Policies
          </p>
          <h1 className="mx-auto mt-3 max-w-3xl font-display text-4xl font-normal tracking-tight text-ink sm:text-[3.4rem] sm:leading-[1.08]">
            Terms &amp; Conditions
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[14.5px] leading-relaxed text-ink-soft">
            Clear guidelines covering Midtrans online payments, cross-border
            settlement, privacy protection, custom finishes, and worldwide
            shipping.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
            <Link href="/track" className="tf-link-underline">
              Track an Order
            </Link>
            <Link href="/shipping" className="tf-link-underline">
              Shipping Policy
            </Link>
            <Link href="/contact" className="tf-link-underline">
              Contact Studio
            </Link>
          </div>
        </div>
      </header>

      {/* Two-Column TOC + Policy Content */}
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[260px_1fr] lg:gap-20">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-ink-soft">
              Contents
            </p>
            <nav
              aria-label="Policy sections"
              className="mt-5 divide-y divide-line border-y border-line"
            >
              {SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-center gap-3 py-3.5 text-[13px] text-ink-soft transition-colors hover:text-ink"
                >
                  <span className="font-mono text-[11px] text-ink-soft/75">
                    {section.number}
                  </span>
                  <span>{section.title}</span>
                </a>
              ))}
            </nav>

            <div className="mt-8 border border-line bg-paper-deep p-5 text-[12.5px] leading-relaxed text-ink-soft">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink">
                Need Clarification?
              </p>
              <p className="mt-2">
                Reach our team at{" "}
                <a
                  href={`mailto:${CONTACT.emails[0].address}`}
                  className="text-ink underline underline-offset-4 hover:opacity-65"
                >
                  {CONTACT.emails[0].address}
                </a>
                .
              </p>
            </div>
          </aside>

          <div className="divide-y divide-line border-t border-line lg:border-t-0">
            {SECTIONS.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className="tf-section scroll-mt-24 py-12 first:pt-0 last:pb-0"
              >
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
                  Section {section.number}
                </p>
                <h2 className="mt-2 font-display text-3xl font-normal text-ink sm:text-[2.15rem]">
                  {section.title}
                </h2>

                {section.ordered ? (
                  <ol className="mt-6 space-y-4">
                    {section.items.map((item, idx) => (
                      <li
                        key={item}
                        className="flex gap-4 text-[14.5px] leading-[1.85] text-ink-soft"
                      >
                        <span className="w-7 shrink-0 font-display text-lg text-ink tabular-nums">
                          {String(idx + 1).padStart(2, "0")}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <ul className="mt-6 space-y-4">
                    {section.items.map((item) => (
                      <li
                        key={item}
                        className="flex gap-4 text-[14.5px] leading-[1.85] text-ink-soft"
                      >
                        <span
                          className="mt-3 h-1 w-1 shrink-0 bg-ink"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
