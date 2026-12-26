import { isAdminAuthenticated } from "@/lib/adminAuth";
import { db, inquiries, inquiryItems, eq, desc } from "@/lib/db";
import { inquiriesToCsv, type ExportInquiry } from "@/lib/inquiry-export";

export const dynamic = "force-dynamic";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) return new Response("Unauthorized", { status: 401 });

  let rows: ExportInquiry[] = [];
  try {
    const inqRows = await db
      .select()
      .from(inquiries)
      .orderBy(desc(inquiries.createdAt));

    rows = await Promise.all(
      inqRows.map(async (inq) => {
        const items = await db
          .select()
          .from(inquiryItems)
          .where(eq(inquiryItems.inquiryId, inq.id));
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
      }),
    );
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
