import { BRAND, type Category, type Product } from "@/lib/data";
import { WholesalePrice } from "@/components/product/WholesalePrice";

interface ProductMetaProps {
  product: Product;
  category?: Category;
}

const METAL_LABEL: Record<Product["metal"], string> = {
  silver: "925 Sterling Silver",
  gold: "Gold",
  brass: "Solid Brass",
  bronze: "Solid Bronze",
};

export function ProductMeta({ product, category }: ProductMetaProps) {
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
        {category?.name ?? "Catalog"}
      </p>
      <h1 className="mt-3 font-display text-4xl font-normal leading-tight tracking-tight text-ink sm:text-[3rem]">
        {product.name}
      </h1>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="border border-line bg-paper-deep px-3 py-1 text-[10.5px] uppercase tracking-[0.14em] text-ink-soft">
          {METAL_LABEL[product.metal]}
        </span>
        {product.isNew && (
          <span className="border border-line bg-paper px-3 py-1 text-[10.5px] uppercase tracking-[0.14em] text-ink">
            New
          </span>
        )}
        {product.isSale && (
          <span className="bg-ink px-3 py-1 text-[10.5px] uppercase tracking-[0.14em] text-paper">
            On sale
          </span>
        )}
      </div>

      <p className="mt-6 text-[14.5px] leading-[1.8] text-ink-soft">
        {product.material}. Cast and finished by hand in Bali. Direct workshop
        pricing open to makers, designers, and brands worldwide.
      </p>

      <div className="mt-8 border-t border-line pt-6">
        <WholesalePrice price={product.priceFrom} variant="detail" />
      </div>

      <ul className="mt-6 divide-y divide-line border-y border-line text-[13.5px] text-ink-soft">
        <li className="flex items-center justify-between py-3">
          <span>Minimum order</span>
          <span className="text-ink">{product.minOrder} pcs</span>
        </li>
        <li className="flex items-center justify-between py-3">
          <span>International shipping</span>
          <span className="text-ink">Free DHL / EMS over {BRAND.freeShippingThreshold}</span>
        </li>
      </ul>
    </div>
  );
}
