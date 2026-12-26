import type { InquiryStatus } from "@/app/actions/admin";

const STYLE: Record<InquiryStatus, { label: string; pill: string; dot: string }> = {
  new: {
    label: "New",
    pill: "border-gold-deep/40 bg-gold/20 text-ink",
    dot: "bg-gold-deep",
  },
  contacted: {
    label: "Contacted",
    pill: "border-ink/25 bg-paper text-ink",
    dot: "bg-ink",
  },
  closed: {
    label: "Closed",
    pill: "border-line bg-paper-deep text-ink-soft",
    dot: "bg-ink-soft",
  },
};

export const STATUS_DOT: Record<InquiryStatus, string> = {
  new: STYLE.new.dot,
  contacted: STYLE.contacted.dot,
  closed: STYLE.closed.dot,
};

export const STATUS_LABEL: Record<InquiryStatus, string> = {
  new: STYLE.new.label,
  contacted: STYLE.contacted.label,
  closed: STYLE.closed.label,
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  const style = STYLE[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.12em] ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 ${style.dot}`} aria-hidden="true" />
      {style.label}
    </span>
  );
}
