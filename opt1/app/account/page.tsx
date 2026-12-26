import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SiteShell } from "@/components/site/SiteShell";
import { SignOutButton } from "@/components/auth/SignOutButton";
import {
  InquiryHistory,
  type AccountInquiry,
} from "@/components/account/InquiryHistory";
import {
  OrderHistory,
  type AccountOrder,
} from "@/components/account/OrderHistory";
import { auth } from "@/lib/auth";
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
  title: "My account",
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

  const rows = [
    { label: "Name", value: user.name || "Not set" },
    { label: "Email", value: user.email || "Unknown" },
    { label: "Company", value: user.company || "Not set" },
    { label: "Member since", value: formatDate(user.createdAt) },
  ];

  return (
    <SiteShell>
      <header className="border-b border-line bg-paper-deep">
        <div className="mx-auto max-w-[1440px] px-5 py-16 text-center sm:px-10 lg:py-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Account
          </p>
          <h1 className="mt-3 font-display text-4xl font-normal tracking-tight text-ink sm:text-[3.1rem] sm:leading-none">
            My Account
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-ink-soft">
            Your profile details, Midtrans order history, and wholesale inquiry
            submissions.
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="border border-line bg-paper p-7 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-normal text-ink">
              Account Details
            </h2>
            <SignOutButton />
          </div>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center gap-4 py-4">
                <dt className="w-32 shrink-0 text-[11px] uppercase tracking-[0.16em] text-ink-soft">
                  {row.label}
                </dt>
                <dd className="truncate text-[14px] text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-normal text-ink">
                Your Orders
              </h2>
              <p className="mt-1 text-[13.5px] text-ink-soft">
                Orders placed with {user.email}.
              </p>
            </div>
            <Link href="/track" className="tf-link-underline">
              Track Order
            </Link>
          </div>
          <OrderHistory orders={userOrders} />
        </div>

        <div className="mt-14">
          <h2 className="font-display text-2xl font-normal text-ink">
            Your Inquiries
          </h2>
          <p className="mb-5 mt-1 text-[13.5px] text-ink-soft">
            Quote requests submitted while signed in.
          </p>
          <InquiryHistory inquiries={userInquiries} />
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          <Link
            href="/track"
            className="group flex items-center justify-between border border-line bg-paper-deep p-6 transition-colors hover:border-ink"
          >
            <div>
              <p className="font-display text-xl font-normal text-ink">
                Track Order
              </p>
              <p className="mt-1 text-[12.5px] text-ink-soft">
                Look up shipping status.
              </p>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="shrink-0 text-ink transition-transform group-hover:translate-x-1" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="13 6 19 12 13 18" />
            </svg>
          </Link>
          <Link
            href="/inquiry"
            className="group flex items-center justify-between border border-line bg-paper-deep p-6 transition-colors hover:border-ink"
          >
            <div>
              <p className="font-display text-xl font-normal text-ink">
                Shopping Bag
              </p>
              <p className="mt-1 text-[12.5px] text-ink-soft">
                Checkout or request quote.
              </p>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="shrink-0 text-ink transition-transform group-hover:translate-x-1" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="13 6 19 12 13 18" />
            </svg>
          </Link>
          <Link
            href="/shop"
            className="group flex items-center justify-between border border-line bg-paper-deep p-6 transition-colors hover:border-ink"
          >
            <div>
              <p className="font-display text-xl font-normal text-ink">
                Explore Catalog
              </p>
              <p className="mt-1 text-[12.5px] text-ink-soft">
                Browse silver &amp; vermeil.
              </p>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="shrink-0 text-ink transition-transform group-hover:translate-x-1" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="13 6 19 12 13 18" />
            </svg>
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
