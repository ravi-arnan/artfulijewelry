import Image from "next/image";
import type { Product } from "@/lib/data";
import { MetalTile } from "@/components/ui/MetalTile";

interface ProductGalleryProps {
  product: Product;
}

export function ProductGallery({ product }: ProductGalleryProps) {
  return (
    <div className="group relative aspect-square w-full overflow-hidden border border-line bg-white">
      {product.image ? (
        <Image
          src={product.image}
          alt={`${product.name} in ${product.material}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-contain p-10 transition-transform duration-700 group-hover:scale-[1.04]"
        />
      ) : (
        <MetalTile
          metal={product.metal}
          label={`${product.name} in ${product.material}`}
          rounded=""
          className="absolute inset-0"
        />
      )}

      {(product.isNew || product.isSale) && (
        <span
          className={`absolute left-4 top-4 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] ${
            product.isSale
              ? "bg-ink text-paper"
              : "border border-line bg-paper text-ink"
          }`}
        >
          {product.isSale ? "On sale" : "New"}
        </span>
      )}
    </div>
  );
}
