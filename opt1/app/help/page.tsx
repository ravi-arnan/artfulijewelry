import type { Metadata } from "next";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader } from "@/components/site/PageHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { BRAND, CONTACT } from "@/lib/data";

export const metadata: Metadata = {
  title: "Help & FAQ, wholesale ordering, pricing & discounts",
  description:
    "Answers to common questions about wholesale pricing, minimum orders, discounts, custom manufacturing and shipping at Artfuli Jewelry.",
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
    question: "How do you ship and how long does it take?",
    answer:
      "We ship worldwide via " +
      CONTACT.shipping.join(" and ") +
      " with tracking. Free shipping applies on orders over " +
      BRAND.freeShippingThreshold +
      " to major regions. See the Shipping page for details.",
  },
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
      <PageHeader
        eyebrow="Client Care"
        title="Help & Frequently Asked Questions"
        subtitle="Everything you need to know about ordering, pricing, discounts, and custom manufacturing."
      />

      <section className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
        <dl className="divide-y divide-line border-t border-b border-line">
          {FAQS.map((faq) => (
            <div key={faq.question} className="py-8">
              <dt className="font-display text-2xl font-normal text-ink">
                {faq.question}
              </dt>
              <dd className="mt-3 text-[14.5px] leading-[1.8] text-ink-soft">
                {faq.answer}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 border border-line bg-paper-deep p-8 text-center sm:p-10">
          <h2 className="font-display text-2xl font-normal text-ink">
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
          <div className="mt-7">
            <a
              href={CONTACT.whatsapp[0].href}
              target="_blank"
              rel="noopener noreferrer"
              className="tf-btn tf-btn-outline"
            >
              Contact Studio
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
