import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, savedCarts, eq, type CartItemData } from "@/lib/db";

export const dynamic = "force-dynamic";

const MAX_CART_ITEMS = 100;
const MAX_QTY = 10_000;

function sanitizeCartItems(raw: unknown): CartItemData[] | null {
  if (!Array.isArray(raw) || raw.length > MAX_CART_ITEMS) return null;
  const cleaned: CartItemData[] = [];
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null) return null;
    const obj = entry as Record<string, unknown>;
    const productId = typeof obj.productId === "string" ? obj.productId.trim() : "";
    const quantity = Number(obj.quantity);
    if (!productId || productId.length > 120) return null;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY) return null;
    const variant =
      typeof obj.variant === "string" && obj.variant.trim()
        ? obj.variant.trim().slice(0, 120)
        : undefined;
    cleaned.push(variant ? { productId, quantity, variant } : { productId, quantity });
  }
  return cleaned;
}

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ items: [] }, { status: 401 });
  }

  try {
    const row = await db
      .select({ items: savedCarts.items })
      .from(savedCarts)
      .where(eq(savedCarts.sessionId, `user:${session.user.id}`))
      .limit(1);
    return NextResponse.json({ items: row[0]?.items ?? [] });
  } catch {
    return NextResponse.json({ items: [] });
  }
}

export async function PUT(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const items = sanitizeCartItems((body as Record<string, unknown>).items);
  if (items === null) {
    return NextResponse.json({ error: "Invalid cart items" }, { status: 400 });
  }

  try {
    const sessionKey = `user:${session.user.id}`;
    const existing = await db
      .select({ id: savedCarts.id })
      .from(savedCarts)
      .where(eq(savedCarts.sessionId, sessionKey))
      .limit(1);

    if (existing[0]) {
      await db
        .update(savedCarts)
        .set({ items, updatedAt: new Date().toISOString() })
        .where(eq(savedCarts.sessionId, sessionKey));
    } else {
      await db.insert(savedCarts).values({
        id: crypto.randomUUID(),
        sessionId: sessionKey,
        items,
        updatedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not save cart" }, { status: 500 });
  }
}
