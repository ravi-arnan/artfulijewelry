import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { db, orders, orderItems, products } from "@/lib/db";
import { getAllProducts } from "@/lib/products";
import { USD_TO_IDR_RATE } from "@/lib/currency";
import {
  createSnapTransaction,
  generateOrderNumber,
  getMidtransConfig,
} from "@/lib/midtrans";
import { eq } from "drizzle-orm";

interface CheckoutItemInput {
  productId?: unknown;
  quantity?: unknown;
  variant?: unknown;
}

interface CheckoutBody {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  addressLine?: unknown;
  city?: unknown;
  province?: unknown;
  postalCode?: unknown;
  country?: unknown;
  notes?: unknown;
  items?: unknown;
}

function cleanStr(value: unknown, maxLen: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLen) : "";
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getSiteOrigin(request: Request): string {
  const configured =
    process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // ignore malformed env
    }
  }
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  const config = getMidtransConfig();
  if (!config) {
    return NextResponse.json(
      { error: "Online payment is not configured yet." },
      { status: 503 },
    );
  }

  let body: CheckoutBody;
  try {
    body = (await request.json()) as CheckoutBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = cleanStr(body.name, 120);
  const email = cleanStr(body.email, 160).toLowerCase();
  const phone = cleanStr(body.phone, 40);
  const addressLine = cleanStr(body.addressLine, 300);
  const city = cleanStr(body.city, 100);
  const province = cleanStr(body.province, 100);
  const postalCode = cleanStr(body.postalCode, 24);
  const country = cleanStr(body.country, 80) || "Indonesia";
  const notes = cleanStr(body.notes, 600);

  if (!name || !isValidEmail(email) || !phone || !addressLine || !city || !postalCode) {
    return NextResponse.json(
      { error: "Please complete all required customer and shipping fields." },
      { status: 400 },
    );
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json(
      { error: "Your shopping bag is empty." },
      { status: 400 },
    );
  }

  if (body.items.length > 50) {
    return NextResponse.json(
      { error: "Too many distinct items in one checkout." },
      { status: 400 },
    );
  }

  const catalog = await getAllProducts();
  const catalogMap = new Map(catalog.map((p) => [p.id, p]));

  const validatedItems: {
    catalogProduct: NonNullable<ReturnType<typeof catalogMap.get>>;
    quantity: number;
    unitPriceIdr: number;
    lineTotalIdr: number;
    variant: string;
  }[] = [];

  for (const raw of body.items as CheckoutItemInput[]) {
    const productId = cleanStr(raw?.productId, 80);
    const catalogProduct = catalogMap.get(productId);
    if (!catalogProduct) {
      return NextResponse.json(
        { error: `Product not found: ${productId || "unknown"}.` },
        { status: 400 },
      );
    }

    const rawQty = Number(raw?.quantity);
    const minOrder = Math.max(1, catalogProduct.minOrder || 1);
    const quantity = Number.isFinite(rawQty) ? Math.floor(rawQty) : minOrder;
    if (quantity < minOrder || quantity > 10000) {
      return NextResponse.json(
        {
          error: `Quantity for ${catalogProduct.name} must be between ${minOrder} and 10000.`,
        },
        { status: 400 },
      );
    }

    const unitPriceIdr = Math.max(
      1,
      Math.round((catalogProduct.priceFrom || 0) * USD_TO_IDR_RATE),
    );
    const lineTotalIdr = unitPriceIdr * quantity;
    const variant = cleanStr(raw?.variant, 120) || catalogProduct.material;

    validatedItems.push({
      catalogProduct,
      quantity,
      unitPriceIdr,
      lineTotalIdr,
      variant,
    });
  }

  const subtotalIdr = validatedItems.reduce((sum, item) => sum + item.lineTotalIdr, 0);
  if (subtotalIdr < 1) {
    return NextResponse.json(
      { error: "Invalid order total." },
      { status: 400 },
    );
  }

  const shippingCostIdr = 0;
  const totalAmountIdr = subtotalIdr + shippingCostIdr;
  const orderId = crypto.randomUUID();
  const orderNumber = generateOrderNumber();

  try {
    // Ensure ordered catalog SKUs exist in Turso `products` to satisfy FK constraint on `orderItems`.
    for (const item of validatedItems) {
      const p = item.catalogProduct;
      await db
        .insert(products)
        .values({
          id: p.id,
          sku: p.id,
          name: p.name,
          slug: p.id.toLowerCase(),
          category: p.category,
          material: p.material,
          priceIdr: item.unitPriceIdr,
          priceUsd: p.priceFrom,
          images: p.image ? [p.image] : [],
        })
        .onConflictDoNothing();
    }

    await db.insert(orders).values({
      id: orderId,
      orderNumber,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      currency: "IDR",
      subtotal: subtotalIdr,
      shippingCost: shippingCostIdr,
      totalAmount: totalAmountIdr,
      status: "pending",
      shippingAddress: {
        recipientName: name,
        phone,
        addressLine,
        province,
        city,
        postalCode,
        country,
      },
      notes: notes || null,
    });

    await db.insert(orderItems).values(
      validatedItems.map((item) => ({
        id: crypto.randomUUID(),
        orderId,
        productId: item.catalogProduct.id,
        productName: item.catalogProduct.name,
        variantSelected: item.variant,
        quantity: item.quantity,
        unitPrice: item.unitPriceIdr,
        subtotal: item.lineTotalIdr,
      })),
    );
  } catch (err) {
    console.error("Order persistence error:", err);
    return NextResponse.json(
      { error: "Could not save your order. Please try again." },
      { status: 500 },
    );
  }

  const origin = getSiteOrigin(request);
  const snapRes = await createSnapTransaction(
    {
      transaction_details: {
        order_id: orderNumber,
        gross_amount: totalAmountIdr,
      },
      item_details: validatedItems.map((item) => ({
        id: item.catalogProduct.id.slice(0, 50),
        price: item.unitPriceIdr,
        quantity: item.quantity,
        name: item.catalogProduct.name.slice(0, 50),
      })),
      customer_details: {
        first_name: name.slice(0, 50),
        email,
        phone,
        shipping_address: {
          first_name: name.slice(0, 50),
          phone,
          address: addressLine.slice(0, 200),
          city,
          postal_code: postalCode,
          ...(country.length === 3 ? { country_code: country.toUpperCase() } : {}),
        },
      },
      callbacks: {
        finish: `${origin}/inquiry?order=${encodeURIComponent(orderNumber)}`,
      },
    },
    config,
  );

  if (!snapRes.ok) {
    await db
      .update(orders)
      .set({ status: "cancelled", updatedAt: new Date().toISOString() })
      .where(eq(orders.id, orderId))
      .catch(() => {});
    return NextResponse.json({ error: snapRes.error }, { status: 502 });
  }

  await db
    .update(orders)
    .set({
      snapToken: snapRes.data.token,
      snapRedirectUrl: snapRes.data.redirect_url,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(orders.id, orderId));

  return NextResponse.json({
    orderNumber,
    snapToken: snapRes.data.token,
    snapRedirectUrl: snapRes.data.redirect_url,
    grossAmountIdr: totalAmountIdr,
    clientKey: config.clientKey,
    isProduction: config.isProduction,
    snapScriptUrl: config.snapScriptUrl,
  });
}
