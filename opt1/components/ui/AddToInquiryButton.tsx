"use client";

import type { Product } from "@/lib/data";
import { useInquiry } from "@/context/InquiryContext";

interface AddToInquiryButtonProps {
  product: Product;
  variant?: "icon" | "overlay";
}

export function AddToInquiryButton({
  product,
  variant = "icon",
}: AddToInquiryButtonProps) {
  const { add, isInInquiry } = useInquiry();
  const added = isInInquiry(product.id);

  if (variant === "overlay") {
    return (
      <button
        type="button"
        onClick={() => add(product)}
        disabled={added}
        aria-label={added ? `${product.name} added to bag` : `Add ${product.name} to bag`}
        className="tf-quick-add"
      >
        {added ? "In Bag" : "Add to Bag"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => add(product)}
      disabled={added}
      aria-label={added ? `${product.name} added to inquiry` : `Add ${product.name} to inquiry`}
      className={`inline-flex h-10 w-10 items-center justify-center border transition-colors ${
        added
          ? "border-gold-deep bg-gold/25 text-ink"
          : "border-line text-ink-soft hover:border-ink hover:bg-gold hover:text-ink"
      }`}
    >
      {added ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      )}
    </button>
  );
}
