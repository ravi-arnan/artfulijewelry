import type { Metadata } from "next";
import { SiteShell } from "@/components/site/SiteShell";
import { TrackOrderClient } from "@/components/orders/TrackOrderClient";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Check the real-time payment, crafting, and DHL or EMS dispatch status of your Artfuli Jewelry order.",
  alternates: { canonical: "/track" },
};

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const initialOrderNumber = ((await searchParams).order ?? "").trim();

  return (
    <SiteShell>
      {/* Split Editorial Hero */}
      <section className="grid border-b border-line bg-paper lg:grid-cols-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0f1616] lg:aspect-auto lg:min-h-[420px]">
          <img
            src="/images/banner-track.webp"
            alt="Artfuli Jewelry turquoise gift box, silver wax seal stamp, and blank cream shipping tag on dark slate"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center sm:px-12 lg:px-20 lg:py-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Client Care
          </p>
          <h1 className="mt-3 font-display text-4xl font-normal tracking-tight text-ink sm:text-[3.25rem] sm:leading-[1.08]">
            Track Your Order
          </h1>
          <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-ink-soft">
            Follow your pieces from payment confirmation through studio crafting
            and tracked DHL or EMS dispatch from Bali.
          </p>
        </div>
      </section>

      <TrackOrderClient initialOrderNumber={initialOrderNumber} />
    </SiteShell>
  );
}
