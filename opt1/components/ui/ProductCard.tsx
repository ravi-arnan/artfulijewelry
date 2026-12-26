import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/data";
import { getProductBadge } from "@/lib/productStatus";
import { MetalTile } from "./MetalTile";
import { AddToInquiryButton } from "./AddToInquiryButton";
import { WholesalePrice } from "@/components/product/WholesalePrice";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const href = `/shop/${product.id}`;
  const badge = getProductBadge(product);

  return (
    <article className="tf-product-card group flex flex-col">
      <div className="relative aspect-square w-full overflow-hidden border border-transparent bg-white transition-colors duration-300 group-hover:border-line">
        <Link href={href} aria-label={product.name} className="relative block h-full w-full">
          {product.image ? (
            <Image
              src={product.image}
              alt={`${product.name} in ${product.material}`}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-contain p-5 transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <MetalTile
              metal={product.metal}
              label={`${product.name} in ${product.material}`}
              className="h-full w-full"
            />
          )}
        </Link>

        {badge && (
          <span
            className={`pointer-events-none absolute left-3 top-3 px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.14em] ${badge.className}`}
          >
            {badge.label}
          </span>
        )}

        <AddToInquiryButton product={product} variant="overlay" />
      </div>

      {/* Centered Tiffany-Style Caption Stack */}
      <div className="mt-4 flex flex-1 flex-col items-center px-2 text-center">
        <p className="text-[10.5px] uppercase tracking-[0.14em] text-ink-soft">
          {product.material}
        </p>
        <h3 className="mt-1 font-display text-[1.15rem] font-normal leading-snug text-ink">
          <Link href={href} className="line-clamp-2 transition-opacity hover:opacity-65">
            {product.name}
          </Link>
        </h3>
        <div className="mt-1.5 flex flex-col items-center">
          <WholesalePrice price={product.priceFrom} variant="card" />
          <span className="mt-0.5 text-[11px] text-ink-soft">
            min {product.minOrder} pcs
          </span>
        </div>
      </div>
    </article>
  );
}
