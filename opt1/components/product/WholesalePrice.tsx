"use client";

import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { USD_TO_IDR_RATE } from "@/lib/currency";

interface WholesalePriceProps {
  price: number;
  variant?: "card" | "detail";
}

export function WholesalePrice({ price, variant = "card" }: WholesalePriceProps) {
  const { currency, formatPrice } = useCurrency();
  const { language } = useLanguage();
  const detail = variant === "detail";
  const label = detail
    ? language === "id"
      ? "Grosir, mulai dari"
      : "Wholesale, from"
    : language === "id"
      ? "Mulai dari"
      : "From";

  const effectivePrice =
    currency === "IDR" ? Math.round(price * USD_TO_IDR_RATE) : price;

  return (
    <>
      <span className="text-[11px] uppercase tracking-[0.14em] text-ink-soft">
        {label}
      </span>
      {detail ? (
        <p className="font-display text-4xl font-normal text-ink">
          {formatPrice(effectivePrice)}
          <span className="ml-1.5 font-sans text-sm text-ink-soft">
            {language === "id" ? "/ buah" : "/ piece"}
          </span>
        </p>
      ) : (
        <p className="font-display text-xl font-normal text-ink">
          {formatPrice(effectivePrice)}
        </p>
      )}
    </>
  );
}
