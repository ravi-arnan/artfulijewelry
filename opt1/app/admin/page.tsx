import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { db, products, inquiries as inquiriesTable, inquiryItems, orders as ordersTable, desc, inArray } from "@/lib/db";
import { count } from "drizzle-orm";
import { getAllProducts } from "@/lib/products";
import { InquiryBoard, type AdminInquiry } from "@/components/admin/InquiryBoard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard · Artfuli Jewelry",
  robots: { index: false },
};

function CatalogGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden="true">
      <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
      <polyline points="4,7.5 12,12 20,7.5" />
      <line x1="12" y1="12" x2="12" y2="21" />
    </svg>
  );
}

function InboxGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden="true">
      <path d="M4 13h4l2 3h4l2-3h4" />
      <path d="M5.5 5h13L21 13v6H3v-6l2.5-8Z" />
    </svg>
  );
}

function AlertGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden="true">
      <path d="M12 4a6 6 0 0 0-6 6v4l-2 2.5h16L18 14v-4a6 6 0 0 0-6-6Z" />
      <path d="M10 18.5a2 2 0 0 0 4 0" />
    </svg>
  );
}

function OrdersGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden="true">
      <rect x="4" y="7" width="16" height="13" />
      <path d="M8 7V5.5a4 4 0 0 1 8 0V7" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) redirect("/admin/login");

  let productCount = 0;
  let orderCount = 0;
  let paidOrdersCount = 0;
  const convertedByInquiry = new Map<string, string>();
  try {
    const res = await db.select({ val: count() }).from(products);
    productCount = res[0]?.val ?? 0;
  } catch {
    productCount = 0;
  }

  try {
    const allOrderRows = await db
      .select({
        orderNumber: ordersTable.orderNumber,
        status: ordersTable.status,
        notes: ordersTable.notes,
      })
      .from(ordersTable);
    orderCount = allOrderRows.length;
    paidOrdersCount = allOrderRows.filter(
      (r) => r.status === "paid" || r.status === "processing",
    ).length;
    for (const row of allOrderRows) {
      const m = row.notes?.match(/Converted from inquiry\s+([^\s·]+)/);
      if (m?.[1]) convertedByInquiry.set(m[1], row.orderNumber);
    }
  } catch {
    orderCount = 0;
    paidOrdersCount = 0;
  }

  if (productCount === 0) {
    const fallbackProducts = await getAllProducts();
    productCount = fallbackProducts.length;
  }

  let inquiries: AdminInquiry[] = [];
  try {
    const rows = await db
      .select()
      .from(inquiriesTable)
      .orderBy(desc(inquiriesTable.createdAt))
      .limit(100);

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

    inquiries = rows.map((inq) => {
      const items = itemsByInquiry.get(inq.id) ?? [];
      return {
        id: inq.id,
        created_at: inq.createdAt,
        name: inq.name,
        email: inq.email,
        company: inq.company,
        message: inq.message,
        status: inq.status as AdminInquiry["status"],
        converted_order_number: convertedByInquiry.get(inq.id) ?? null,
        inquiry_items: items.map((it) => ({
          name: it.name,
          material: it.material,
          quantity: it.quantity,
          price_from: it.priceFrom,
          min_order: it.minOrder,
        })),
      };
    });
  } catch {
    inquiries = [];
  }

  const openCount = inquiries.filter((i) => i.status === "new").length;

  return (
    <>
      <div className="border-b border-line pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
          Store Backoffice
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-4xl font-normal tracking-tight text-ink sm:text-[3rem] sm:leading-none">
            Dashboard
          </h1>
          <Link href="/admin/products" className="tf-link-underline">
            Manage Catalog
          </Link>
        </div>
      </div>

      {/* Hairline KPI Strip */}
      <div className="mt-10 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<OrdersGlyph />}
          label="Orders"
          value={orderCount}
          href="/admin/orders"
          accent={paidOrdersCount > 0}
          hint={
            paidOrdersCount > 0
              ? `${paidOrdersCount} paid / awaiting fulfillment`
              : "Manage Midtrans & quotes"
          }
        />
        <StatCard
          icon={<CatalogGlyph />}
          label="Products"
          value={productCount}
          href="/admin/products"
          hint="Manage pricing & flags"
        />
        <StatCard
          icon={<InboxGlyph />}
          label="Inquiries"
          value={inquiries.length}
          hint="Latest 100 submissions"
        />
        <StatCard
          icon={<AlertGlyph />}
          label="New / Unhandled"
          value={openCount}
          accent={openCount > 0}
          hint={openCount > 0 ? "Needs review" : "All clear"}
        />
      </div>

      {/* Inquiries Section */}
      <div className="mt-16 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Wholesale Queue
          </p>
          <h2 className="mt-1 font-display text-3xl font-normal text-ink">
            Inquiries
          </h2>
        </div>
        {inquiries.length > 0 && (
          <a
            href="/admin/export"
            download
            className="tf-btn tf-btn-outline"
          >
            Export CSV
          </a>
        )}
      </div>
      <InquiryBoard initial={inquiries} />
    </>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint?: string;
  href?: string;
  accent?: boolean;
}

function StatCard({ icon, label, value, hint, href, accent }: StatCardProps) {
  const body = (
    <div
      className={`group relative flex h-full flex-col justify-between border-b border-r border-line p-8 transition-colors ${
        accent
          ? "bg-[#f3fbfa] border-t-2 border-t-[#1d6b66]"
          : "bg-paper hover:bg-paper-deep"
      }`}
    >
      <div className="flex items-center justify-between text-ink-soft">
        <span className={accent ? "text-[#1d6b66]" : "text-ink"}>{icon}</span>
        {href && (
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
            aria-hidden="true"
          >
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="8 7 17 7 17 16" />
          </svg>
        )}
      </div>

      <div className="mt-8">
        <p className="font-display text-5xl font-light leading-none text-ink tabular-nums">
          {value.toLocaleString()}
        </p>
        <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.2em] text-ink">
          {label}
        </p>
        {hint && (
          <p className="mt-1 text-[12.5px] text-ink-soft">{hint}</p>
        )}
      </div>
    </div>
  );

  return href ? (
    <Link href={href} className="block focus:outline-none">
      {body}
    </Link>
  ) : (
    body
  );
}
