import type { Metadata } from "next";
import { SiteShell } from "@/components/site/SiteShell";
import { InquiryPageClient } from "@/components/inquiry/InquiryPageClient";

export const metadata: Metadata = {
  title: "Your wholesale inquiry",
  description:
    "Review the pieces in your wholesale quote request and send it to Artfuli Jewelry via WhatsApp or email.",
  robots: { index: false },
};

export default function InquiryPage() {
  return (
    <SiteShell>
      <InquiryPageClient />
    </SiteShell>
  );
}
