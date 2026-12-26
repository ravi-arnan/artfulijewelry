// Flattens orders (with their line items) into a CSV for admin export.
// One row per line item with order-level fields repeated. Pure and unit-tested.
import { toCsv } from "./csv";
import type { ShippingAddressData } from "./db/schema";

export interface ExportOrderItem {
  productName: string;
  variantSelected: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface ExportOrder {
  orderNumber: string;
  createdAt: string | null;
  status: string;
  currency: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: string | null;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  shippingCourier: string | null;
  shippingTrackingNumber: string | null;
  shippingAddress: ShippingAddressData | null;
  notes: string | null;
  items: ExportOrderItem[];
}

const HEADERS = [
  "order_number",
  "created_at",
  "status",
  "currency",
  "customer_name",
  "customer_email",
  "customer_phone",
  "payment_method",
  "subtotal",
  "shipping_cost",
  "total_amount",
  "courier",
  "tracking_number",
  "city",
  "country",
  "item",
  "variant",
  "quantity",
  "unit_price",
  "line_total",
  "notes",
];

export function ordersToCsv(orders: readonly ExportOrder[]): string {
  const rows: unknown[][] = [];

  for (const order of orders) {
    const lead = [
      order.orderNumber,
      order.createdAt ?? "",
      order.status,
      order.currency,
      order.customerName,
      order.customerEmail,
      order.customerPhone,
      order.paymentMethod ?? "",
      order.subtotal,
      order.shippingCost,
      order.totalAmount,
      order.shippingCourier ?? "",
      order.shippingTrackingNumber ?? "",
      order.shippingAddress?.city ?? "",
      order.shippingAddress?.country ?? "",
    ];

    if (order.items.length === 0) {
      rows.push([...lead, "", "", "", "", "", order.notes ?? ""]);
      continue;
    }

    for (const item of order.items) {
      rows.push([
        ...lead,
        item.productName,
        item.variantSelected ?? "",
        item.quantity,
        item.unitPrice,
        item.subtotal,
        order.notes ?? "",
      ]);
    }
  }

  return toCsv(HEADERS, rows);
}
