import {
  normalizeOrderStatus,
  ORDER_STATUS_LABEL,
  type OrderStatus,
} from "@/lib/orders";

const STYLE: Record<OrderStatus, { pill: string; dot: string }> = {
  pending: {
    pill: "border-gold-deep/40 bg-gold/20 text-ink",
    dot: "bg-gold-deep",
  },
  paid: {
    pill: "border-[#1d6b66]/35 bg-[#e6f5f3] text-[#144d49]",
    dot: "bg-[#1d6b66]",
  },
  processing: {
    pill: "border-ink/25 bg-paper-deep text-ink",
    dot: "bg-ink",
  },
  shipped: {
    pill: "border-[#25577a]/30 bg-[#eef4f8] text-[#1e4663]",
    dot: "bg-[#25577a]",
  },
  delivered: {
    pill: "border-[#1d6b66]/30 bg-[#f0f7f4] text-[#17513f]",
    dot: "bg-[#1d6b66]",
  },
  cancelled: {
    pill: "border-[#8f3d36]/30 bg-[#f9efee] text-[#6e2d27]",
    dot: "bg-[#8f3d36]",
  },
  expired: {
    pill: "border-line bg-paper-deep text-ink-soft",
    dot: "bg-ink-soft",
  },
};

export const ORDER_STATUS_DOT: Record<OrderStatus, string> = {
  pending: STYLE.pending.dot,
  paid: STYLE.paid.dot,
  processing: STYLE.processing.dot,
  shipped: STYLE.shipped.dot,
  delivered: STYLE.delivered.dot,
  cancelled: STYLE.cancelled.dot,
  expired: STYLE.expired.dot,
};

export function OrderStatusBadge({ status }: { status: string }) {
  const normalized = normalizeOrderStatus(status);
  const style = STYLE[normalized];
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.12em] ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 ${style.dot}`} aria-hidden="true" />
      {ORDER_STATUS_LABEL[normalized]}
    </span>
  );
}
