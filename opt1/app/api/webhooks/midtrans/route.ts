import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, orders } from "@/lib/db";
import {
  getMidtransConfig,
  mapMidtransStatus,
  verifyMidtransSignature,
} from "@/lib/midtrans";
import { escapeHtml, sendEmail } from "@/lib/email";

interface MidtransNotificationBody {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
  transaction_status?: string;
  fraud_status?: string;
  payment_type?: string;
  transaction_id?: string;
}

export async function POST(request: Request) {
  const config = getMidtransConfig();
  if (!config) {
    return NextResponse.json(
      { error: "Midtrans not configured." },
      { status: 503 },
    );
  }

  let body: MidtransNotificationBody;
  try {
    body = (await request.json()) as MidtransNotificationBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const orderId = String(body.order_id || "");
  const statusCode = String(body.status_code || "");
  const grossAmount = String(body.gross_amount || "");
  const signatureKey = String(body.signature_key || "");

  const candidateKeys = [config.signatureKey, config.serverKey].filter(
    (k, i, arr) => Boolean(k) && arr.indexOf(k) === i,
  );
  const isValid = candidateKeys.some((key) =>
    verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      serverKey: key,
      signatureKey,
    }),
  );

  if (!isValid) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 403 });
  }

  const existingRows = await db
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, orderId))
    .limit(1);

  if (existingRows.length === 0) {
    return NextResponse.json({ ok: true, ignored: "order_not_found" });
  }

  const order = existingRows[0];
  const nextStatus = mapMidtransStatus(
    String(body.transaction_status || ""),
    body.fraud_status,
  );

  await db
    .update(orders)
    .set({
      status: nextStatus,
      paymentMethod: body.payment_type || order.paymentMethod,
      midtransTransactionId: body.transaction_id || order.midtransTransactionId,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(orders.id, order.id));

  // Notify studio once when an order transitions to paid.
  if (nextStatus === "paid" && order.status !== "paid") {
    const notifyTo = process.env.EMAIL_NOTIFY_TO || "info@artfulijewelry.id";
    const formattedTotal = `Rp ${Math.round(order.totalAmount).toLocaleString("id-ID")}`;
    await sendEmail({
      to: notifyTo,
      subject: `Paid Order ${order.orderNumber} (${formattedTotal})`,
      text: [
        `Order ${order.orderNumber} has been paid via Midtrans.`,
        `Customer: ${order.customerName} (${order.customerEmail})`,
        `Phone: ${order.customerPhone}`,
        `Payment: ${body.payment_type || "-"}`,
        `Total: ${formattedTotal}`,
      ].join("\n"),
      html: `
        <div style="font-family:Inter,Arial,sans-serif;color:#111111;max-width:520px;padding:24px;line-height:1.6;">
          <p style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#595959;margin:0 0 12px;">Artfuli Jewelry</p>
          <h2 style="font-family:Georgia,serif;font-weight:400;margin:0 0 16px;">Order Paid: ${escapeHtml(order.orderNumber)}</h2>
          <p><strong>Customer:</strong> ${escapeHtml(order.customerName)} (${escapeHtml(order.customerEmail)})</p>
          <p><strong>Phone:</strong> ${escapeHtml(order.customerPhone)}</p>
          <p><strong>Payment Method:</strong> ${escapeHtml(body.payment_type || "-")}</p>
          <p><strong>Total:</strong> ${escapeHtml(formattedTotal)}</p>
        </div>
      `,
    }).catch((err) => {
      console.error("Paid order email notification failed:", err);
    });
  }

  return NextResponse.json({ ok: true, status: nextStatus });
}
