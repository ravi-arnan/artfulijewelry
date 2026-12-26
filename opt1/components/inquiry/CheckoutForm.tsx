"use client";

import { useState } from "react";
import type { InquiryItem } from "@/lib/inquiry";
import { USD_TO_IDR_RATE, formatCurrency } from "@/lib/currency";
import { inquiryEstimateFrom } from "@/lib/inquiry";

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks?: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        },
      ) => void;
    };
  }
}

interface CheckoutFormProps {
  items: InquiryItem[];
  onPaid: (orderNumber: string, state: "paid" | "pending") => void;
}

const INPUT_CLS =
  "w-full border-0 border-b border-line bg-transparent px-0 py-2.5 text-[13.5px] text-ink placeholder:text-ink-soft focus:border-ink focus:outline-none transition-colors";

function loadSnapScript(src: string, clientKey: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.snap) {
      resolve(true);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-midtrans-snap="true"]`,
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.snap)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.setAttribute("data-client-key", clientKey);
    script.setAttribute("data-midtrans-snap", "true");
    script.async = true;
    script.onload = () => resolve(Boolean(window.snap));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutForm({ items, onPaid }: CheckoutFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Indonesia");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<string | null>(null);

  const estUsd = inquiryEstimateFrom(items);
  const estIdr = Math.round(estUsd * USD_TO_IDR_RATE);

  async function handleCheckout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFallbackUrl(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          addressLine,
          city,
          province,
          postalCode,
          country,
          notes,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            variant: item.material,
          })),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        orderNumber?: string;
        snapToken?: string;
        snapRedirectUrl?: string;
        clientKey?: string;
        snapScriptUrl?: string;
      };

      if (!res.ok || !data.snapToken || !data.snapRedirectUrl || !data.orderNumber) {
        setError(data.error || "Could not start checkout. Please try again.");
        setSubmitting(false);
        return;
      }

      const orderNumber = data.orderNumber;
      setActiveOrder(orderNumber);
      setFallbackUrl(data.snapRedirectUrl);

      const scriptOk =
        data.clientKey && data.snapScriptUrl
          ? await loadSnapScript(data.snapScriptUrl, data.clientKey)
          : false;

      if (scriptOk && window.snap) {
        window.snap.pay(data.snapToken, {
          onSuccess: () => onPaid(orderNumber, "paid"),
          onPending: () => onPaid(orderNumber, "pending"),
          onError: () => {
            setError("Payment was not completed. You can retry with the link below.");
          },
          onClose: () => {
            setSubmitting(false);
          },
        });
      } else {
        window.location.assign(data.snapRedirectUrl);
      }
    } catch {
      setError("Network error while creating your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleCheckout} className="flex flex-col gap-3.5">
      <div>
        <label htmlFor="co-name" className="sr-only">
          Full name
        </label>
        <input
          id="co-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoComplete="name"
          placeholder="Full name*"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label htmlFor="co-email" className="sr-only">
          Email address
        </label>
        <input
          id="co-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          placeholder="Email address*"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label htmlFor="co-phone" className="sr-only">
          Phone / WhatsApp
        </label>
        <input
          id="co-phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          autoComplete="tel"
          placeholder="Phone / WhatsApp*"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label htmlFor="co-address" className="sr-only">
          Shipping address
        </label>
        <input
          id="co-address"
          value={addressLine}
          onChange={(e) => setAddressLine(e.target.value)}
          required
          autoComplete="street-address"
          placeholder="Street address*"
          className={INPUT_CLS}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="co-city" className="sr-only">
            City
          </label>
          <input
            id="co-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            required
            autoComplete="address-level2"
            placeholder="City*"
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="co-postal" className="sr-only">
            Postal code
          </label>
          <input
            id="co-postal"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            required
            autoComplete="postal-code"
            placeholder="Postal code*"
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="co-province" className="sr-only">
            Province / State
          </label>
          <input
            id="co-province"
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            autoComplete="address-level1"
            placeholder="Province / State"
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="co-country" className="sr-only">
            Country
          </label>
          <input
            id="co-country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            autoComplete="country-name"
            placeholder="Country"
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div>
        <label htmlFor="co-notes" className="sr-only">
          Order notes (optional)
        </label>
        <textarea
          id="co-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          placeholder="Sizing, plating, or shipping notes (optional)"
          className={`${INPUT_CLS} resize-none`}
        />
      </div>

      <div className="mt-2 border-t border-line pt-3 text-[12px] leading-relaxed text-ink-soft">
        <div className="flex justify-between text-ink">
          <span>Charged in IDR</span>
          <span className="font-medium tabular-nums">
            {formatCurrency(estIdr, "IDR")}
          </span>
        </div>
        <p className="mt-1.5">
          Processed securely via Midtrans Snap (QRIS, Virtual Account, GoPay,
          and international Visa, Mastercard, JCB, Amex).
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="tf-btn tf-btn-solid mt-2 w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Opening Payment..." : "Pay with Midtrans"}
      </button>

      {error && (
        <p role="alert" className="text-[12px] text-red-700">
          {error}
        </p>
      )}

      {fallbackUrl && activeOrder && (
        <p className="text-[12px] text-ink-soft">
          Order <span className="font-medium text-ink">{activeOrder}</span> created.{" "}
          <a
            href={fallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline underline-offset-4 hover:opacity-70"
          >
            Open payment page
          </a>
        </p>
      )}
    </form>
  );
}
