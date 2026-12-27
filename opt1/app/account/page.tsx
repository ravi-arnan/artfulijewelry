import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SiteShell } from "@/components/site/SiteShell";
import { AccountDashboard } from "@/components/account/AccountDashboard";
import type { AccountInquiry } from "@/components/account/InquiryHistory";
import type { AccountOrder } from "@/components/account/OrderHistory";
import { auth } from "@/lib/auth";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  db,
  inquiries,
  inquiryItems,
  orders,
  orderItems,
  eq,
  desc,
  inArray,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false },
};

function formatDate(value: string | Date | undefined): string {
  if (!value) return "Unknown";
  const d = value instanceof Date ? value : new Date(value);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function AccountPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user as
    | {
        id: string;
        email: string;
        name: string;
        company?: string | null;
        createdAt?: string | Date;
      }
    | undefined;

  if (!user) redirect("/login?next=/account");
  if (await isAdminAuthenticated()) redirect("/admin");

  let userOrders: AccountOrder[] = [];
  try {
    const emailCandidates = Array.from(
      new Set([user.email, user.email.toLowerCase()].filter(Boolean)),
    );
    const rows =
      emailCandidates.length > 0
        ? await db
            .select()
            .from(orders)
            .where(inArray(orders.customerEmail, emailCandidates))
            .orderBy(desc(orders.createdAt))
            .limit(25)
        : [];

    const orderIds = rows.map((r) => r.id);
    const itemsByOrder = new Map<string, (typeof orderItems.$inferSelect)[]>();
    if (orderIds.length > 0) {
      const allItems = await db
        .select()
        .from(orderItems)
        .where(inArray(orderItems.orderId, orderIds));
      for (const it of allItems) {
        const list = itemsByOrder.get(it.orderId) ?? [];
        list.push(it);
        itemsByOrder.set(it.orderId, list);
      }
    }

    userOrders = rows.map((row) => ({
      id: row.id,
      orderNumber: row.orderNumber,
      createdAt: row.createdAt ?? new Date().toISOString(),
      status: row.status,
      currency: row.currency,
      totalAmount: row.totalAmount,
      paymentMethod: row.paymentMethod,
      shippingCourier: row.shippingCourier,
      shippingTrackingNumber: row.shippingTrackingNumber,
      items: (itemsByOrder.get(row.id) ?? []).map((it) => ({
        productName: it.productName,
        variantSelected: it.variantSelected,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        subtotal: it.subtotal,
      })),
    }));
  } catch {
    userOrders = [];
  }

  let userInquiries: AccountInquiry[] = [];
  try {
    const rows = await db
      .select()
      .from(inquiries)
      .where(eq(inquiries.userId, user.id))
      .orderBy(desc(inquiries.createdAt))
      .limit(25);

    const ids = rows.map((r) => r.id);
    const itemsByInquiry = new Map<string, (typeof inquiryItems.$inferSelect)[]>();
    if (ids.length > 0) {
      const allItems = await db
        .select()
        .from(inquiryItems)
        .where(inArray(inquiryItems.inquiryId, ids));
      for (const it of allItems) {
        const list = itemsByInquiry.get(it.inquiryId) ?? [];
        list.push(it);
        itemsByInquiry.set(it.inquiryId, list);
      }
    }

    userInquiries = rows.map((inq) => {
      const items = itemsByInquiry.get(inq.id) ?? [];
      return {
        id: inq.id,
        created_at: inq.createdAt,
        status: inq.status as AccountInquiry["status"],
        inquiry_items: items.map((it) => ({
          name: it.name,
          quantity: it.quantity,
          price_from: it.priceFrom,
        })),
      };
    });
  } catch {
    userInquiries = [];
  }

  return (
    <SiteShell>
      <AccountDashboard
        profile={{
          name: user.name || "",
          email: user.email || "",
          company: user.company ?? null,
          memberSince: formatDate(user.createdAt),
        }}
        orders={userOrders}
        inquiries={userInquiries}
      />
    </SiteShell>
  );
}
