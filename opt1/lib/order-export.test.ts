import { test } from "node:test";
import assert from "node:assert/strict";
import { ordersToCsv } from "./order-export";
import { formatOrderAmount, formatPaymentMethod, normalizeOrderStatus } from "./orders";

test("ordersToCsv flattens items and neutralizes spreadsheet formulas", () => {
  const csv = ordersToCsv([
    {
      orderNumber: "ORD-20261227-1A2B",
      createdAt: "2026-12-27T01:00:00Z",
      status: "paid",
      currency: "IDR",
      customerName: "=SUM(A1:A2)",
      customerEmail: "buyer@example.com",
      customerPhone: "+628123456789",
      paymentMethod: "qris",
      subtotal: 320000,
      shippingCost: 0,
      totalAmount: 320000,
      shippingCourier: "DHL Express",
      shippingTrackingNumber: "DHL12345",
      shippingAddress: {
        recipientName: "Buyer",
        phone: "+628123456789",
        addressLine: "Jl. Sunset Road",
        province: "Bali",
        city: "Denpasar",
        postalCode: "80119",
        country: "Indonesia",
      },
      notes: "Pack carefully",
      items: [
        {
          productName: "Silver Bead",
          variantSelected: "925 Silver",
          quantity: 10,
          unitPrice: 32000,
          subtotal: 320000,
        },
      ],
    },
  ]);

  const lines = csv.split("\r\n");
  assert.equal(lines.length, 2);
  assert.ok(lines[0].startsWith("order_number,created_at,status"));
  assert.ok(lines[1].includes("'=SUM(A1:A2)"));
  assert.ok(lines[1].includes("DHL Express,DHL12345"));
  assert.ok(lines[1].includes("Silver Bead,925 Silver,10,32000,320000"));
});

test("formatOrderAmount formats IDR and USD accurately", () => {
  assert.equal(formatOrderAmount(150000, "IDR"), "Rp 150.000");
  assert.equal(formatOrderAmount(125.5, "USD"), "$125.50");
});

test("normalizeOrderStatus falls back to pending for unknown status", () => {
  assert.equal(normalizeOrderStatus("shipped"), "shipped");
  assert.equal(normalizeOrderStatus("PAID"), "paid");
  assert.equal(normalizeOrderStatus("unknown"), "pending");
});

test("formatPaymentMethod returns readable labels", () => {
  assert.equal(formatPaymentMethod("qris"), "QRIS");
  assert.equal(formatPaymentMethod("wholesale_quote"), "Wholesale Quote Invoice");
  assert.equal(formatPaymentMethod("bca_va"), "BCA Virtual Account");
  assert.equal(formatPaymentMethod(null), "Pending selection");
});
