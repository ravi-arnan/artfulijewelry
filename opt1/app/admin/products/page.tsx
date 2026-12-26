import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getAllProducts } from "@/lib/products";
import {
  ProductEditRow,
  type EditableProduct,
} from "@/components/admin/ProductEditRow";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Products · Artfuli Jewelry",
  robots: { index: false },
};

const PAGE_SIZE = 50;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const authed = await isAdminAuthenticated();
  if (!authed) redirect("/admin/login?next=/admin/products");

  const q = (await searchParams).q?.trim().toLowerCase() ?? "";

  const allProducts = await getAllProducts();
  const filtered = q
    ? allProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.metal.toLowerCase().includes(q),
      )
    : allProducts;

  const products: EditableProduct[] = filtered.slice(0, PAGE_SIZE).map((p) => ({
    id: p.id,
    name: p.name,
    category_slug: p.category ?? null,
    metal: p.metal,
    price_from: p.priceFrom ?? 0,
    min_order: p.minOrder ?? 1,
    is_new: Boolean(p.isNew),
    is_sale: Boolean(p.isSale),
  }));

  return (
    <>
      <div className="border-b border-line pb-8">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-ink"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            aria-hidden="true"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="11 6 5 12 11 18" />
          </svg>
          Dashboard
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-normal tracking-tight text-ink sm:text-[3rem] sm:leading-none">
              Products
            </h1>
            <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-ink-soft">
              Edit wholesale price, minimum order, and catalog flags. Showing{" "}
              {products.length} of {filtered.length.toLocaleString()} matching
              designs.
            </p>
          </div>
        </div>
      </div>

      <form method="get" className="mt-8 flex max-w-md gap-3">
        <label className="relative block flex-1">
          <span className="sr-only">Search products</span>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="16.5" y1="16.5" x2="21" y2="21" />
          </svg>
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search by name, metal, or SKU..."
            className="h-11 w-full border border-line bg-paper pl-9 pr-4 text-[13.5px] text-ink placeholder:text-ink-soft/75 focus:border-ink focus:outline-none"
          />
        </label>
        <button type="submit" className="tf-btn tf-btn-outline shrink-0">
          Search
        </button>
      </form>

      <div className="mt-8 overflow-hidden border border-line bg-paper">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="border-b border-line bg-paper-deep text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-soft">
              <tr>
                <th className="px-5 py-4 font-medium">Product</th>
                <th className="px-5 py-4 font-medium">Metal</th>
                <th className="px-5 py-4 font-medium">Price From ($)</th>
                <th className="px-5 py-4 font-medium">Min Order</th>
                <th className="px-5 py-4 text-center font-medium">New</th>
                <th className="px-5 py-4 text-center font-medium">On Sale</th>
                <th className="px-5 py-4 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center text-ink-soft">
                    {q ? "No products matching your search." : "No products found."}
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <ProductEditRow key={product.id} product={product} />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
