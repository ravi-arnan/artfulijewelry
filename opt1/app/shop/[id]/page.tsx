import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory } from "@/lib/data";
import { getAllProducts, getProductById } from "@/lib/products";
import { SiteShell } from "@/components/site/SiteShell";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductMeta } from "@/components/product/ProductMeta";
import { FinishSelector } from "@/components/product/FinishSelector";
import { ProductInquiryCTA } from "@/components/product/ProductInquiryCTA";
import { ProductRelated } from "@/components/product/ProductRelated";
import { JsonLd } from "@/components/seo/JsonLd";

export const dynamicParams = false;

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ id: p.id }));
}

const SITE_URL = "https://artfulijewelry.id";
const SHIPPING_COUNTRIES = [
  "ID",
  "US",
  "CA",
  "MX",
  "AU",
  "NZ",
  "GB",
  "SG",
  "JP",
  "KR",
  "HK",
  "TW",
  "CN",
];

function buildProductDescription(product: {
  name: string;
  material: string;
  priceFrom: number;
  minOrder: number;
}) {
  return `${product.name} in ${product.material}. Wholesale from $${product.priceFrom.toFixed(
    2,
  )} per piece, minimum order ${product.minOrder} pcs. Handmade in Bali.`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: "Product not found" };

  return {
    title: `${product.name}, Wholesale ${product.material}`,
    description: buildProductDescription(product),
    alternates: { canonical: `/shop/${product.id}` },
    openGraph: {
      title: product.name,
      images: product.image ? [{ url: product.image }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const category = getCategory(product.category);

  const productUrl = `${SITE_URL}/shop/${product.id}`;
  const productDescription = buildProductDescription(product);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${productUrl}#product`,
        name: product.name,
        description: productDescription,
        sku: product.id,
        material: product.material,
        url: productUrl,
        image: product.image ? `${SITE_URL}${product.image}` : undefined,
        category: category?.name,
        brand: { "@type": "Brand", name: "Artfuli Jewelry" },
        offers: {
          "@type": "Offer",
          priceCurrency: "USD",
          price: product.priceFrom,
          url: productUrl,
          itemCondition: "https://schema.org/NewCondition",
          availability:
            product.inStock === false
              ? "https://schema.org/OutOfStock"
              : "https://schema.org/InStock",
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: SHIPPING_COUNTRIES,
            returnPolicyCategory:
              "https://schema.org/MerchantReturnNotPermitted",
            merchantReturnLink: `${SITE_URL}/terms#refunds`,
          },
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: {
              "@type": "MonetaryAmount",
              value: 0,
              currency: "USD",
            },
            shippingDestination: {
              "@type": "DefinedRegion",
              addressCountry: SHIPPING_COUNTRIES,
            },
            deliveryTime: {
              "@type": "ShippingDeliveryTime",
              handlingTime: {
                "@type": "QuantitativeValue",
                minValue: 1,
                maxValue: 5,
                unitCode: "DAY",
              },
              transitTime: {
                "@type": "QuantitativeValue",
                minValue: 3,
                maxValue: 10,
                unitCode: "DAY",
              },
            },
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Shop", item: `${SITE_URL}/shop` },
          ...(category
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: category.name,
                  item: `${SITE_URL}/shop?category=${category.slug}`,
                },
              ]
            : []),
          {
            "@type": "ListItem",
            position: category ? 3 : 2,
            name: product.name,
            item: productUrl,
          },
        ],
      },
    ],
  };

  return (
    <SiteShell>
      <JsonLd data={jsonLd} />

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[11.5px] uppercase tracking-[0.14em] text-ink-soft"
          >
            <Link href="/shop" className="transition-colors hover:text-ink">
              Shop
            </Link>
            <span aria-hidden="true">/</span>
            {category && (
              <>
                <Link
                  href={`/shop?category=${category.slug}`}
                  className="transition-colors hover:text-ink"
                >
                  {category.name}
                </Link>
                <span aria-hidden="true">/</span>
              </>
            )}
            <span aria-current="page" className="text-ink">
              {product.name}
            </span>
          </nav>

          <div className="mt-8 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
            <ProductGallery product={product} />
            <div>
              <ProductMeta product={product} category={category} />
              {product.metal === "silver" && <FinishSelector />}
              <ProductInquiryCTA product={product} />
            </div>
          </div>
        </div>

        <ProductRelated categorySlug={product.category} excludeId={product.id} />
    </SiteShell>
  );
}
