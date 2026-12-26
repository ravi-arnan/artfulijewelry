import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { BRAND, CONTACT } from "@/lib/data";

export const metadata: Metadata = {
  title: "Help & FAQ, wholesale ordering, pricing & discounts",
  description:
    "Answers to common questions about wholesale pricing, minimum orders, online Midtrans payments, custom manufacturing, and shipping at Artfuli Jewelry.",
  alternates: { canonical: "/help" },
};

interface Faq {
  question: string;
  answer: string;
}

const FAQS: Faq[] = [
  {
    question: "Do I need a business account or reseller licence to buy?",
    answer:
      "No. Our wholesale pricing is open to everyone, individual makers, designers and shops alike. There is no licence or membership requirement.",
  },
  {
    question: "Do I need an account to view prices?",
    answer:
      "No. Live per-piece prices are displayed directly across the entire catalog in both USD and IDR.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "Online checkouts are powered by Midtrans Snap, supporting QRIS, Indonesian Virtual Accounts, e-wallets, and international Visa, Mastercard, JCB, and Amex cards (charged in IDR). Wire transfer can also be arranged for large custom or wholesale invoices.",
  },
  {
    question: "Is there a minimum order?",
    answer:
      "Minimums are set per design and shown on each product (for example, 'min 10 pcs'). You can mix designs freely to build an order.",
  },
  {
    question: "Do you offer volume discounts?",
    answer:
      "Yes. Larger quantities qualify for better per-piece pricing, and we run periodic promotions on the On Sale page. Message us for a quote on big or repeat orders.",
  },
  {
    question: "Can you make custom or private-label designs?",
    answer:
      "Absolutely. We are a one-stop manufacturer: 3D design and CAD, casting, plating and vermeil, engraving, stone setting and oxidising, all under one roof since " +
      BRAND.since +
      ".",
  },
  {
    question: "What does 'restocked' mean?",
    answer:
      "Restocked designs are popular pieces we have just produced again and that are ready to ship now. Out-of-stock pieces are between production runs, contact us to reserve the next batch.",
  },
  {
    question: "How do you ship and how can I track my order?",
    answer:
      "We ship worldwide via " +
      CONTACT.shipping.join(" and ") +
      " with tracking. Free shipping applies on orders over " +
      BRAND.freeShippingThreshold +
      " to major regions. Use the Track Your Order page anytime with your order number and email.",
  },
];

const QUICK_LINKS = [
  { label: "Track Order", href: "/track", hint: "Check shipment status" },
  { label: "Shipping & Delivery", href: "/shipping", hint: "DHL & EMS worldwide" },
  { label: "Metal Assay", href: "/certificate", hint: "Verified 925 & 18k" },
  { label: "Terms & Refunds", href: "/terms", hint: "Payments & policies" },
];

export default function HelpPage() {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <SiteShell>
      <JsonLd data={faqLd} />

      {/* Centered Editorial Header */}
      <header className="border-b border-line bg-paper-deep">
        <div className="mx-auto max-w-[1440px] px-5 py-16 text-center sm:px-10 lg:py-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Client Care
          </p>
          <h1 className="mx-auto mt-3 max-w-3xl font-display text-4xl font-normal tracking-tight text-ink sm:text-[3.4rem] sm:leading-[1.08]">
            Help &amp; Frequently Asked Questions
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-ink-soft">
            Everything you need to know about open wholesale pricing, online
            payments, minimum orders, custom manufacturing, and global shipping.
          </p>
        </div>
      </header>

      {/* Quick Resource Strip */}
      <section className="mx-auto max-w-[1440px] px-5 pt-14 sm:px-10">
        <div className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center justify-between border-b border-r border-line bg-paper p-6 transition-colors hover:bg-paper-deep"
            >
              <div>
                <p className="text-[11.5px] font-medium uppercase tracking-[0.16em] text-ink">
                  {item.label}
                </p>
                <p className="mt-1 text-[12.5px] text-ink-soft">{item.hint}</p>
              </div>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                className="shrink-0 text-ink-soft transition-transform group-hover:translate-x-1 group-hover:text-ink"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="13 6 19 12 13 18" />
              </svg>
            </Link>
          ))}
        </div>
      </section>

      {/* Native Accessible FAQ Accordion */}
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="divide-y divide-line border-y border-line">
          {FAQS.map((faq, idx) => (
            <details key={faq.question} className="group py-6" open={idx === 0}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-[1.45rem] font-normal leading-snug text-ink transition-opacity hover:opacity-75 sm:text-[1.6rem]">
                <span>{faq.question}</span>
                <span
                  className="mt-2 shrink-0 text-ink-soft transition-transform duration-200 group-open:rotate-45"
                  aria-hidden="true"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </span>
              </summary>
              <p className="mt-4 max-w-[65ch] pr-8 text-[14.5px] leading-[1.85] text-ink-soft">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-16 border border-line bg-paper-deep p-9 text-center sm:p-12">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Direct Studio Support
          </p>
          <h2 className="mt-2 font-display text-3xl font-normal text-ink">
            Still Have a Question?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-ink-soft">
            Message us on WhatsApp at {CONTACT.whatsapp[0].number} or email{" "}
            <a
              href={`mailto:${CONTACT.emails[0].address}`}
              className="text-ink underline underline-offset-4 hover:opacity-65"
            >
              {CONTACT.emails[0].address}
            </a>
            .
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
            <a
              href={CONTACT.whatsapp[0].href}
              target="_blank"
              rel="noopener noreferrer"
              className="tf-btn tf-btn-solid"
            >
              Contact Studio
            </a>
            <Link href="/contact" className="tf-link-underline">
              Visit Contact Page
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
