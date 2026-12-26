"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Metal, Product } from "@/lib/data";
import { STATUS_KEYS, STATUS_LABEL, type StatusKey } from "@/lib/productStatus";
import { ProductCard } from "@/components/ui/ProductCard";

export type SortKey = "featured" | "price-asc" | "price-desc";
export type { StatusKey };

interface CategoryFacet {
  slug: string;
  name: string;
  count: number;
}

interface SubcategoryFacet {
  slug: string;
  name: string;
}

interface ShopCatalogProps {
  products: Product[];
  categories: CategoryFacet[];
  subcategories: SubcategoryFacet[];
  category: string | null;
  subcategory: string | null;
  collection?: string | null;
  metal: Metal | null;
  sort: SortKey;
  status: StatusKey | null;
  page: number;
  pageSize: number;
  total: number;
  headingOverride?: { eyebrow: string; title: string; blurb: string };
}

type HrefState = {
  category: string | null;
  subcategory: string | null;
  collection: string | null;
  metal: Metal | null;
  sort: SortKey;
  status: StatusKey | null;
  page: number;
};

const METALS: { key: Metal; label: string }[] = [
  { key: "silver", label: "Silver" },
  { key: "gold", label: "Gold" },
  { key: "brass", label: "Brass" },
  { key: "bronze", label: "Bronze" },
];

function buildHref(base: HrefState, changes: Partial<HrefState>): string {
  const next = { ...base, ...changes };
  const sp = new URLSearchParams();
  if (next.collection) sp.set("collection", next.collection);
  if (next.category) sp.set("category", next.category);
  if (next.subcategory) sp.set("subcategory", next.subcategory);
  if (next.metal) sp.set("metal", next.metal);
  if (next.status) sp.set("status", next.status);
  if (next.sort && next.sort !== "featured") sp.set("sort", next.sort);
  if (next.page && next.page > 1) sp.set("page", String(next.page));
  const qs = sp.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

const STATUS_COPY: Record<StatusKey, { eyebrow: string; title: string; blurb: string }> = {
  new: {
    eyebrow: "Fresh from the bench",
    title: "New Arrivals",
    blurb: "The latest designs added to the catalog, handcrafted in Bali.",
  },
  sale: {
    eyebrow: "Limited",
    title: "On Sale",
    blurb: "Current seasonal offers across the collection.",
  },
  restocked: {
    eyebrow: "Back in stock",
    title: "Restocked",
    blurb: "Popular silhouettes freshly finished and ready to ship.",
  },
  "out-of-stock": {
    eyebrow: "Made to order",
    title: "Out of Stock",
    blurb: "Currently between runs. Contact our studio to reserve the next batch.",
  },
};

export function ShopCatalog({
  products,
  categories,
  subcategories,
  category,
  subcategory,
  collection = null,
  metal,
  sort,
  status,
  page,
  pageSize,
  total,
  headingOverride,
}: ShopCatalogProps) {
  const router = useRouter();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const activeFilters =
    (category ? 1 : 0) + (subcategory ? 1 : 0) + (metal ? 1 : 0) + (status ? 1 : 0);
  const base: HrefState = { category, subcategory, collection, metal, sort, status, page };
  const heading = headingOverride ?? (status ? STATUS_COPY[status] : null);
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const firstShown = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastShown = Math.min(page * pageSize, total);

  const metalChips = [
    { label: "All metals", href: buildHref(base, { metal: null, page: 1 }), active: metal === null },
    ...METALS.map((m) => ({
      label: m.label,
      href: buildHref(base, { metal: metal === m.key ? null : m.key, page: 1 }),
      active: metal === m.key,
    })),
  ];

  const categoryChips = [
    {
      label: "All categories",
      href: buildHref(base, { category: null, subcategory: null, page: 1 }),
      active: category === null,
    },
    ...categories.map((c) => ({
      label: `${c.name} (${c.count})`,
      href: buildHref(base, {
        category: category === c.slug ? null : c.slug,
        subcategory: null,
        page: 1,
      }),
      active: category === c.slug,
    })),
  ];

  const subcategoryChips =
    category && subcategories.length > 0
      ? [
          {
            label: "All",
            href: buildHref(base, { subcategory: null, page: 1 }),
            active: subcategory === null,
          },
          ...subcategories.map((s) => ({
            label: s.name,
            href: buildHref(base, { subcategory: subcategory === s.slug ? null : s.slug, page: 1 }),
            active: subcategory === s.slug,
          })),
        ]
      : [];

  const statusChips = [
    { label: "All items", href: buildHref(base, { status: null, page: 1 }), active: status === null },
    ...STATUS_KEYS.map((s) => ({
      label: STATUS_LABEL[s],
      href: buildHref(base, { status: status === s ? null : s, page: 1 }),
      active: status === s,
    })),
  ];

  const quickCategories = [
    { slug: null, name: "All" },
    ...categories.slice(0, 7).map((c) => ({ slug: c.slug, name: c.name })),
  ];

  const clearAllHref = collection ? `/shop?collection=${collection}` : "/shop";

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-12 sm:px-10 lg:pt-16">
      {/* Centered Tiffany-style Editorial Header */}
      <header className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
          {heading ? heading.eyebrow : "Artfuli Jewelry Catalog"}
        </p>
        <h1 className="mt-3 font-display text-4xl font-normal tracking-tight text-ink sm:text-[3.25rem] sm:leading-[1.08]">
          {heading ? heading.title : "Shop the Collection"}
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-[14px] leading-relaxed text-ink-soft">
          {heading
            ? heading.blurb
            : "Handcrafted 925 sterling silver, gold vermeil, and bronze pieces direct from our Bali workshop."}
        </p>
      </header>

      {/* Calm Centered Horizontal Quick-Category Tabs */}
      <nav
        aria-label="Quick categories"
        className="mt-10 flex items-center gap-6 overflow-x-auto pb-2 sm:justify-center sm:gap-8"
      >
        {quickCategories.map((c) => {
          const isActive = category === c.slug;
          const href = buildHref(base, { category: c.slug, subcategory: null, page: 1 });
          return (
            <Link
              key={c.name}
              href={href}
              scroll={false}
              className={`shrink-0 border-b pb-1.5 text-[11.5px] uppercase tracking-[0.14em] transition-colors ${
                isActive
                  ? "border-ink font-medium text-ink"
                  : "border-transparent text-ink-soft hover:border-line hover:text-ink"
              }`}
            >
              {c.name}
            </Link>
          );
        })}
      </nav>

      {/* Full-Width Horizontal Utility Toolbar (Tiffany PLP Pattern) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-y border-line py-3.5">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            aria-controls="shop-filters-panel"
            className="inline-flex cursor-pointer items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.14em] text-ink transition-opacity hover:opacity-65"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <circle cx="9" cy="6" r="2" fill="#ffffff" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <circle cx="15" cy="12" r="2" fill="#ffffff" />
              <line x1="4" y1="18" x2="20" y2="18" />
              <circle cx="10" cy="18" r="2" fill="#ffffff" />
            </svg>
            <span>{filtersOpen ? "Hide Filters" : "Filter"}</span>
            {activeFilters > 0 && (
              <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center bg-ink px-1 text-[10px] font-medium text-paper">
                {activeFilters}
              </span>
            )}
          </button>

          {activeFilters > 0 && (
            <Link
              href={clearAllHref}
              scroll={false}
              className="text-[11px] uppercase tracking-[0.12em] text-ink-soft underline underline-offset-4 transition-colors hover:text-ink"
            >
              Clear all
            </Link>
          )}
        </div>

        <p className="hidden text-[12px] tracking-[0.04em] text-ink-soft sm:block">
          {total === 0
            ? "0 designs"
            : `${firstShown}–${lastShown} of ${total} designs`}
        </p>

        <label className="flex items-center gap-2.5 text-[11.5px] uppercase tracking-[0.12em] text-ink-soft">
          <span>Sort by</span>
          <select
            value={sort}
            onChange={(e) =>
              router.push(buildHref(base, { sort: e.target.value as SortKey, page: 1 }))
            }
            className="cursor-pointer border-0 bg-transparent py-1 pr-1 text-[12px] font-medium tracking-[0.06em] text-ink focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </label>
      </div>

      {/* Collapsible Horizontal Filter Drawer */}
      {filtersOpen && (
        <div
          id="shop-filters-panel"
          className="border-b border-line bg-paper-deep px-5 py-7 sm:px-8"
        >
          <div className="grid gap-8 md:grid-cols-[11rem_1fr_14rem]">
            <FilterGroup label="Metal">
              {metalChips.map((ch) => (
                <FilterChip key={ch.label} href={ch.href} active={ch.active}>
                  {ch.label}
                </FilterChip>
              ))}
            </FilterGroup>

            <FilterGroup label="Category">
              {categoryChips.map((ch) => (
                <FilterChip key={ch.label} href={ch.href} active={ch.active}>
                  {ch.label}
                </FilterChip>
              ))}
            </FilterGroup>

            <FilterGroup label="Availability">
              {statusChips.map((ch) => (
                <FilterChip key={ch.label} href={ch.href} active={ch.active}>
                  {ch.label}
                </FilterChip>
              ))}
            </FilterGroup>
          </div>

          {subcategoryChips.length > 0 && (
            <div className="mt-6 border-t border-line pt-6">
              <FilterGroup label="Type">
                {subcategoryChips.map((ch) => (
                  <FilterChip key={ch.label} href={ch.href} active={ch.active}>
                    {ch.label}
                  </FilterChip>
                ))}
              </FilterGroup>
            </div>
          )}
        </div>
      )}

      {/* Mobile Result Count */}
      <p className="mt-4 text-center text-[12px] text-ink-soft sm:hidden">
        {total === 0 ? "0 designs" : `${firstShown}–${lastShown} of ${total} designs`}
      </p>

      {/* Spacious 4-Column Tiffany-Style Product Grid */}
      {products.length > 0 ? (
        <>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:mt-10 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {lastPage > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-16 flex items-center justify-center gap-6 border-t border-line pt-10"
            >
              <PageLink
                href={buildHref(base, { page: page - 1 })}
                disabled={page <= 1}
                aria-label="Previous page"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </PageLink>
              <span className="text-[12px] uppercase tracking-[0.14em] text-ink-soft">
                Page {page} of {lastPage}
              </span>
              <PageLink
                href={buildHref(base, { page: page + 1 })}
                disabled={page >= lastPage}
                aria-label="Next page"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </PageLink>
            </nav>
          )}
        </>
      ) : (
        <div className="py-24 text-center">
          <p className="font-display text-2xl font-normal text-ink">
            No designs match these filters
          </p>
          <Link
            href={clearAllHref}
            scroll={false}
            className="tf-btn tf-btn-outline mt-6 inline-flex"
          >
            Clear Filters
          </Link>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  const labelId = `filter-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div role="group" aria-labelledby={labelId}>
      <p
        id={labelId}
        className="mb-3 text-[10.5px] font-medium uppercase tracking-[0.18em] text-ink-soft"
      >
        {label}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-pressed={active}
      className={`border px-3 py-1.5 text-[11px] uppercase tracking-[0.08em] transition-colors ${
        active
          ? "border-ink bg-ink text-paper"
          : "border-line bg-paper text-ink-soft hover:border-ink hover:text-ink"
      }`}
    >
      {children}
    </Link>
  );
}

function PageLink({
  href,
  disabled,
  children,
  ...rest
}: {
  href: string;
  disabled: boolean;
  children: React.ReactNode;
  "aria-label": string;
}) {
  if (disabled) {
    return (
      <span
        {...rest}
        aria-disabled
        className="flex h-10 w-10 items-center justify-center border border-line text-ink-soft opacity-35"
      >
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      scroll={false}
      {...rest}
      className="flex h-10 w-10 items-center justify-center border border-line text-ink transition-colors hover:border-ink"
    >
      {children}
    </Link>
  );
}
