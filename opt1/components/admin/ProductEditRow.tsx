"use client";

import { useState, useTransition } from "react";
import { updateProduct } from "@/app/actions/products";

export interface EditableProduct {
  id: string;
  name: string;
  category_slug: string | null;
  metal: string;
  price_from: number;
  min_order: number;
  is_new: boolean;
  is_sale: boolean;
}

export function ProductEditRow({ product }: { product: EditableProduct }) {
  const [baseline, setBaseline] = useState({
    price: String(product.price_from),
    minOrder: String(product.min_order),
    isNew: product.is_new,
    isSale: product.is_sale,
  });
  const [price, setPrice] = useState(baseline.price);
  const [minOrder, setMinOrder] = useState(baseline.minOrder);
  const [isNew, setIsNew] = useState(baseline.isNew);
  const [isSale, setIsSale] = useState(baseline.isSale);
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    price !== baseline.price ||
    minOrder !== baseline.minOrder ||
    isNew !== baseline.isNew ||
    isSale !== baseline.isSale;

  function handleSave() {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await updateProduct(product.id, {
        priceFrom: Number(price),
        minOrder: Number(minOrder),
        isNew,
        isSale,
      });
      if (result.ok) {
        setBaseline({ price, minOrder, isNew, isSale });
        setSaved(true);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <tr className="transition-colors hover:bg-paper-deep/60">
      <td className="min-w-[14rem] px-5 py-4 align-middle">
        <p className="font-medium text-ink">{product.name}</p>
        <p className="mt-0.5 text-[11.5px] uppercase tracking-[0.08em] text-ink-soft">
          {product.id} · {product.category_slug ?? "uncategorized"}
        </p>
        {error && <p className="mt-1 text-[12px] text-red-700">{error}</p>}
      </td>

      <td className="px-5 py-4 align-middle text-[12px] uppercase tracking-[0.12em] text-ink-soft">
        {product.metal}
      </td>

      <td className="px-5 py-4 align-middle">
        <label className="sr-only" htmlFor={`price-${product.id}`}>
          Price from for {product.name}
        </label>
        <input
          id={`price-${product.id}`}
          type="number"
          min="0"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="h-9 w-28 border border-line bg-paper px-3 text-[13px] tabular-nums text-ink focus:border-ink focus:outline-none"
        />
      </td>

      <td className="px-5 py-4 align-middle">
        <label className="sr-only" htmlFor={`moq-${product.id}`}>
          Minimum order for {product.name}
        </label>
        <input
          id={`moq-${product.id}`}
          type="number"
          min="1"
          step="1"
          value={minOrder}
          onChange={(e) => setMinOrder(e.target.value)}
          className="h-9 w-24 border border-line bg-paper px-3 text-[13px] tabular-nums text-ink focus:border-ink focus:outline-none"
        />
      </td>

      <td className="px-5 py-4 text-center align-middle">
        <input
          type="checkbox"
          aria-label={`Mark ${product.name} as new`}
          checked={isNew}
          onChange={(e) => setIsNew(e.target.checked)}
          className="h-4 w-4 accent-[#1d6b66]"
        />
      </td>

      <td className="px-5 py-4 text-center align-middle">
        <input
          type="checkbox"
          aria-label={`Mark ${product.name} on sale`}
          checked={isSale}
          onChange={(e) => setIsSale(e.target.checked)}
          className="h-4 w-4 accent-[#1d6b66]"
        />
      </td>

      <td className="px-5 py-4 text-right align-middle">
        <button
          type="button"
          onClick={handleSave}
          disabled={!dirty || pending}
          className="inline-flex h-9 items-center justify-center border border-ink bg-ink px-4 text-[10.5px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#81d8d0] hover:border-[#81d8d0] hover:text-black disabled:cursor-not-allowed disabled:border-line disabled:bg-paper-deep disabled:text-ink-soft"
        >
          {pending ? "Saving..." : saved && !dirty ? "Saved" : "Save"}
        </button>
      </td>
    </tr>
  );
}
