import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  generateOrderNumber,
  mapMidtransStatus,
  verifyMidtransSignature,
} from "./midtrans";

test("verifyMidtransSignature accepts valid SHA-512 signature and rejects tampering", () => {
  const serverKey = "SB-Mid-server-test-key";
  const orderId = "ORD-20261227-ABCD";
  const statusCode = "200";
  const grossAmount = "304000.00";
  const validSig = crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest("hex");

  assert.equal(
    verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      serverKey,
      signatureKey: validSig,
    }),
    true,
  );

  assert.equal(
    verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount: "1000.00",
      serverKey,
      signatureKey: validSig,
    }),
    false,
  );

  assert.equal(
    verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      serverKey: "wrong-key",
      signatureKey: validSig,
    }),
    false,
  );

  assert.equal(
    verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      serverKey,
      signatureKey: "",
    }),
    false,
  );
});

test("mapMidtransStatus maps Midtrans transaction and fraud statuses cleanly", () => {
  assert.equal(mapMidtransStatus("capture", "accept"), "paid");
  assert.equal(mapMidtransStatus("capture", "challenge"), "pending");
  assert.equal(mapMidtransStatus("settlement"), "paid");
  assert.equal(mapMidtransStatus("pending"), "pending");
  assert.equal(mapMidtransStatus("expire"), "expired");
  assert.equal(mapMidtransStatus("deny"), "cancelled");
  assert.equal(mapMidtransStatus("cancel"), "cancelled");
  assert.equal(mapMidtransStatus("unknown_state"), "pending");
});

test("generateOrderNumber uses ORD-YYYYMMDD-XXXX format", () => {
  const orderNo = generateOrderNumber(new Date("2026-12-27T01:02:03Z"));
  assert.match(orderNo, /^ORD-20261227-[0-9A-F]{4}$/);
});
