import type { Metadata } from "next";
import { SiteShell } from "@/components/site/SiteShell";
import { ContactPageClient } from "@/components/contact/ContactPageClient";

export const metadata: Metadata = {
  title: "Contact Us · Artfuli Jewelry",
  description:
    "Contact Artfuli Jewelry via WhatsApp, Telegram, or email for wholesale orders, custom jewelry manufacturing, and international shipping support.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <SiteShell>
      <ContactPageClient />
    </SiteShell>
  );
}
