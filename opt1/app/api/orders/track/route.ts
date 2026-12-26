import { NextResponse } from "next/server";
import { db, orders, orderItems, eq, and } from "@/lib/db";
import { normalizeOrderStatus } from "@/lib/orders";

export async function POST(request: Request) {
  let body: { orderNumber?: unknown; email?: unknown };
  try {
    body = (await request.json()) as { orderNumber?: unknown; email?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const orderNumber =
    typeof body.orderNumber === "string"
      ? body.orderNumber.trim().toUpperCase().slice(0, 40)
      : "";
  const email =
    typeof body.email === "string"
      ? body.email.trim().toLowerCase().slice(0, 160)
      : "";

  if (!orderNumber || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Please enter both your order number and email address." },
      { status: 400 },
    );
  }

  try {
    const matched = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        status: orders.status,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
        currency: orders.currency,
        subtotal: orders.subtotal,
        shippingCost: orders.shippingCost,
        totalAmount: orders.totalAmount,
        paymentMethod: orders.paymentMethod,
        shippingCourier: orders.shippingCourier,
        shippingTrackingNumber: orders.shippingTrackingNumber,
        shippingAddress: orders.shippingAddress,
      })
      .from(orders)
      .where(
        and(
          eq(orders.orderNumber, orderNumber),
          eq(orders.customerEmail, email),
        ),
      )
      .limit(1);

    const order = matched[0];
    if (!order) {
      return NextResponse.json(
        {
          error:
            "No order matched that order number and email address. Please double-check your confirmation email.",
        },
        { status: 404 },
      );
    }

    const items = await db
      .select({
        productName: orderItems.productName,
        variantSelected: orderItems.variantSelected,
        quantity: orderItems.quantity,
        unitPrice: orderItems.unitPrice,
        subtotal: orderItems.subtotal,
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    return NextResponse.json({
      order: {
        orderNumber: order.orderNumber,
        status: normalizeOrderStatus(order.status),
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        currency: order.currency,
        subtotal: order.subtotal,
        shippingCost: order.shippingCost,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        shippingCourier: order.shippingCourier,
        shippingTrackingNumber: order.shippingTrackingNumber,
        destination: [
          order.shippingAddress?.city,
          order.shippingAddress?.country,
        ]
          .filter((p) => p && p !== "-")
          .join(", "),
        items,
      },
    });
  } catch (err) {
    console.error("Track order lookup error:", err);
    return NextResponse.json(
      { error: "Unable to check order status right now. Please try again." },
      { status: 500 },
    );
  }
}
