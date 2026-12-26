import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowUpRight, Mail, Building2, CalendarDays } from "lucide-react";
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
    { icon: Mail, label: "Email", value: user.email || "Unknown" },
    { icon: Building2, label: "Company", value: user.company || "Not set" },
    { icon: CalendarDays, label: "Member since", value: formatDate(user.createdAt) },
  ];

  return (
    <SiteShell>
      <PageHeader
        eyebrow="Artfuli Jewelry account"
        title="My account"
        subtitle="Your account details and inquiry history."
      />

      <section className="mx-auto max-w-3xl px-4 py-[var(--spacing-section)] sm:px-6">
        <div className="rounded-2xl border border-line p-7 sm:p-8">
          <h2 className="font-display text-2xl text-ink">Account details</h2>
          <dl className="mt-6 divide-y divide-line">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center gap-4 py-4">
                <row.icon className="h-5 w-5 shrink-0 text-gold-deep" aria-hidden />
                <dt className="w-32 shrink-0 text-sm text-ink-soft">{row.label}</dt>
                <dd className="truncate text-sm font-medium text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6">
            <SignOutButton />
          </div>
        </div>

        <div className="mt-10">
          <h2 className="font-display text-2xl text-ink">Your inquiries</h2>
          <p className="mt-1 mb-5 text-sm text-ink-soft">
            Quote requests you have submitted while signed in.
          </p>
          <InquiryHistory inquiries={userInquiries} />
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Link
            href="/inquiry"
            className="group flex items-center justify-between rounded-2xl bg-paper-deep p-6 ring-1 ring-line transition-shadow hover:shadow-lg"
          >
            <div>
              <p className="font-display text-lg text-ink">My inquiry list</p>
              <p className="mt-1 text-sm text-ink-soft">Review and submit your quote request.</p>
            </div>
            <ArrowUpRight className="h-5 w-5 text-gold-deep" />
          </Link>
          <Link
            href="/shop"
            className="group flex items-center justify-between rounded-2xl bg-paper-deep p-6 ring-1 ring-line transition-shadow hover:shadow-lg"
          >
            <div>
              <p className="font-display text-lg text-ink">Browse the catalog</p>
              <p className="mt-1 text-sm text-ink-soft">Explore sterling silver and gold vermeil.</p>
            </div>
            <ArrowUpRight className="h-5 w-5 text-gold-deep" />
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
