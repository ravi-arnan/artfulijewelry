import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader } from "@/components/site/PageHeader";
import { SignOutButton } from "@/components/auth/SignOutButton";
import {
  InquiryHistory,
  type AccountInquiry,
} from "@/components/account/InquiryHistory";
import { auth } from "@/lib/auth";
import { db, inquiries, inquiryItems, eq, desc, inArray } from "@/lib/db";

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
    { label: "Email", value: user.email || "Unknown" },
    { label: "Company", value: user.company || "Not set" },
    { label: "Member since", value: formatDate(user.createdAt) },
  ];

  return (
    <SiteShell>
      <PageHeader
        eyebrow="Account"
        title="My Account"
        subtitle="Your profile details and inquiry history."
      />

      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="border border-line bg-paper p-7 sm:p-9">
          <h2 className="font-display text-2xl font-normal text-ink">
            Account Details
          </h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center gap-4 py-4">
                <dt className="w-32 shrink-0 text-[11.5px] uppercase tracking-[0.14em] text-ink-soft">
                  {row.label}
                </dt>
                <dd className="truncate text-[14px] text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6">
            <SignOutButton />
          </div>
        </div>

        <div className="mt-12">
          <h2 className="font-display text-2xl font-normal text-ink">
            Your Inquiries
          </h2>
          <p className="mb-5 mt-1 text-[13.5px] text-ink-soft">
            Quote requests submitted while signed in.
          </p>
          <InquiryHistory inquiries={userInquiries} />
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <Link
            href="/inquiry"
            className="group flex items-center justify-between border border-line bg-paper-deep p-6 transition-colors hover:border-ink"
          >
            <div>
              <p className="font-display text-xl font-normal text-ink">
                My Shopping Bag
              </p>
              <p className="mt-1 text-[13px] text-ink-soft">
                Review and submit your quote request.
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
              <p className="mt-1 text-[13px] text-ink-soft">
                Browse sterling silver and gold vermeil.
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
