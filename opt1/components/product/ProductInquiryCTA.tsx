"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { Product } from "@/lib/data";
import { useInquiry } from "@/context/InquiryContext";
import { buildWhatsAppHref, toInquiryItem } from "@/lib/inquiry";

interface ProductInquiryCTAProps {
  product: Product;
}

export function ProductInquiryCTA({ product }: ProductInquiryCTAProps) {
  const { add, isInInquiry } = useInquiry();
  const added = isInInquiry(product.id);
  const whatsappHref = useMemo(
    () => buildWhatsAppHref([toInquiryItem(product)]),
    [product],
  );

  return (
    <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
      {added ? (
        <Link href="/inquiry" className="tf-btn tf-btn-solid flex-1">
          In Bag, View List
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => add(product)}
          className="tf-btn tf-btn-solid flex-1"
        >
          Add to Bag
        </button>
      )}

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Ask about this product on WhatsApp (opens in a new tab)"
        className="tf-btn tf-btn-outline flex-1"
      >
        Ask on WhatsApp
      </a>
    </div>
  );
}
