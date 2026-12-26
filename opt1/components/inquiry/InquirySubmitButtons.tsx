"use client";

import type { InquiryItem } from "@/lib/inquiry";
import { buildMailtoHref, buildWhatsAppHref } from "@/lib/inquiry";

interface InquirySubmitButtonsProps {
  items: InquiryItem[];
}

export function InquirySubmitButtons({ items }: InquirySubmitButtonsProps) {
  const disabled = items.length === 0;

  return (
    <div className="flex flex-col gap-2.5">
      <a
        href={disabled ? undefined : buildWhatsAppHref(items)}
        target="_blank"
        rel="noopener noreferrer"
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={`tf-btn tf-btn-outline w-full ${
          disabled ? "pointer-events-none opacity-40" : ""
        }`}
      >
        Send via WhatsApp
      </a>
      <a
        href={disabled ? undefined : buildMailtoHref(items)}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={`tf-btn tf-btn-outline w-full ${
          disabled ? "pointer-events-none opacity-40" : ""
        }`}
      >
        Send via Email
      </a>
    </div>
  );
}
