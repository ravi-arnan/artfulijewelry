export const ORDER_STATUSES = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "expired",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  paid: "Paid",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  expired: "Expired",
};

export function normalizeOrderStatus(value: string): OrderStatus {
  const lower = (value || "").toLowerCase();
  return (ORDER_STATUSES as readonly string[]).includes(lower)
    ? (lower as OrderStatus)
    : "pending";
}

export function formatOrderAmount(amount: number, currency: string): string {
  const cur = (currency || "IDR").toUpperCase();
  if (cur === "USD") {
    return `$${Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `Rp ${Math.round(Number(amount || 0)).toLocaleString("id-ID")}`;
}

export const COURIER_SUGGESTIONS = [
  "DHL Express",
  "EMS",
  "JNE Reguler",
  "J&T Express",
  "SiCepat",
  "FedEx",
] as const;

export function formatPaymentMethod(method: string | null | undefined): string {
  if (!method) return "Pending selection";
  const m = method.toLowerCase();
  const map: Record<string, string> = {
    qris: "QRIS",
    gopay: "GoPay",
    shopeepay: "ShopeePay",
    credit_card: "Credit / Debit Card",
    bank_transfer: "Bank Transfer",
    bca_va: "BCA Virtual Account",
    bni_va: "BNI Virtual Account",
    bri_va: "BRI Virtual Account",
    mandiri_va: "Mandiri Virtual Account",
    echannel: "Mandiri Bill Payment",
    permata_va: "Permata Virtual Account",
    cimb_va: "CIMB Virtual Account",
    cstore: "Convenience Store",
    wholesale_quote: "Wholesale Quote Invoice",
  };
  if (map[m]) return map[m];
  return m
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
