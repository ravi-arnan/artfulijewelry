import { isAdminAuthenticated } from "@/lib/adminAuth";
import { db, inquiries, inquiryItems, desc, inArray } from "@/lib/db";
import { inquiriesToCsv, type ExportInquiry } from "@/lib/inquiry-export";

export const dynamic = "force-dynamic";

const MAX_EXPORT_ROWS = 1000;

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) return new Response("Unauthorized", { status: 401 });

  let rows: ExportInquiry[] = [];
  try {
    const inqRows = await db
      .select()
      .from(inquiries)
      .orderBy(desc(inquiries.createdAt))
      .limit(MAX_EXPORT_ROWS);

    const ids = inqRows.map((r) => r.id);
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

    rows = inqRows.map((inq) => {
      const items = itemsByInquiry.get(inq.id) ?? [];
      return {
        id: inq.id,
        created_at: inq.createdAt,
        name: inq.name,
        email: inq.email,
        company: inq.company,
        message: inq.message,
        status: inq.status,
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
    rows = [];
  }

  const csv = inquiriesToCsv(rows);
  const date = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inquiries-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
