import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, savedCarts, eq, type CartItemData } from "@/lib/db";

export const dynamic = "force-dynamic";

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

  try {
    const body = (await request.json()) as { items?: unknown };
    const items = Array.isArray(body.items) ? (body.items as CartItemData[]) : [];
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
