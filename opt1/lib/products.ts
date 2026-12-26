// Server-only product catalog access. The full ~928-item catalog must never be
// bundled into client JS, so this module is server-only and client components
// receive the products they need via props.
import "server-only";
import type { Product, Metal } from "./data";
import { PRODUCTS as SEED_PRODUCTS } from "./catalog.products.generated";
import { normalize, enrich } from "./catalog.transform";
import { deriveSubcategory } from "./subcategories";

function withSubcategories(products: Product[]): Product[] {
  return products.map((p) => ({
    ...p,
    subcategory: p.subcategory ?? deriveSubcategory(p.category, p.name),
  }));
}

export interface ProductRow {
  id: string;
  name: string;
  category_slug: string | null;
  metal: string;
  material: string;
  price_from: number | string;
  min_order: number;
  image: string | null;
  is_new: boolean;
  is_sale: boolean;
}

// Exported for unit testing. Maps a row shape to camelCase Product.
export function mapRow(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category_slug ?? "",
    metal: row.metal as Metal,
    material: row.material,
    priceFrom: Number(row.price_from),
    minOrder: row.min_order,
    image: row.image ?? undefined,
    isNew: row.is_new,
    isSale: row.is_sale,
  };
}

let catalogCache: Promise<Product[]> | null = null;

export function getAllProducts(): Promise<Product[]> {
  if (!catalogCache) {
    catalogCache = Promise.resolve(SEED_PRODUCTS)
      .then(normalize)
      .then(enrich)
      .then(withSubcategories);
  }
  return catalogCache;
}

export async function getProductsByCategory(slug: string): Promise<Product[]> {
  return (await getAllProducts()).filter((p) => p.category === slug);
}

export async function getProductById(id: string): Promise<Product | undefined> {
  return (await getAllProducts()).find((p) => p.id === id);
}
