import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site/SiteShell";
import { SERVICES, getService, CONTACT } from "@/lib/data";

interface ServiceEditorial {
  image?: string;
  imageAlt: string;
  placeholderLabel: string;
  steps: { title: string; text: string }[];
  idealFor: string;
  deliverable: string;
  metals: string;
}

const SERVICE_EDITORIAL: Record<string, ServiceEditorial> = {
  "jewelry-3d-design": {
    image: "/images/service-jewelry-3d-design.webp",
    imageAlt: "3D CAD jewelry prototyping and resin modeling at Artfuli Jewelry",
    placeholderLabel: "Service 01 · Jewelry 3D Design",
    idealFor: "New collections, bespoke rings, and complex stone settings",
    deliverable: "Render previews and casting-ready CAD files",
    metals: "925 Silver, 18k Vermeil, Brass, Bronze",
    steps: [
      {
        title: "Concept Brief",
        text: "Share a sketch, reference photo, physical sample, or dimension notes.",
      },
      {
        title: "CAD Modeling",
        text: "Our designers build proportions, wall thickness, and stone seats digitally.",
      },
      {
        title: "Render Review",
        text: "Approve multi-angle previews and refinements before tooling begins.",
      },
      {
        title: "Wax & Cast Prep",
        text: "Approved geometry moves straight into resin printing and casting.",
      },
    ],
  },
  "high-quality-casting": {
    image: "/images/service-high-quality-casting.webp",
    imageAlt: "Silversmith bench and casting tools inside the Bali workshop",
    placeholderLabel: "Service 02 · High Quality Casting",
    idealFor: "Small-batch launches through full wholesale production runs",
    deliverable: "Clean, low-porosity raw or finished castings",
    metals: "925 Sterling Silver, Brass, Bronze",
    steps: [
      {
        title: "Master Preparation",
        text: "Your mold or printed pattern is inspected and sprued for clean metal flow.",
      },
      {
        title: "Vacuum Casting",
        text: "Imported casting machines pour molten alloy with consistent density.",
      },
      {
        title: "De-Sprue & Clean",
        text: "Pieces are clipped, pickled, and checked for surface integrity.",
      },
      {
        title: "Bench Finishing",
        text: "Ready for stone setting, plating, engraving, or direct polish.",
      },
    ],
  },
  "molds-for-casting": {
    image: "/images/service-molds-for-casting.webp",
    imageAlt: "Master jewelry mold making and production tools in Bali",
    placeholderLabel: "Service 03 · Molds for Casting",
    idealFor: "Repeat designs and ongoing brand replenishment",
    deliverable: "Catalogued rubber or silicone master mold kept on file",
    metals: "Compatible with Silver, Brass, and Bronze casting",
    steps: [
      {
        title: "Master Verification",
        text: "Original models are checked for undercuts, thickness, and crisp detail.",
      },
      {
        title: "Gating Layout",
        text: "Feed channels are positioned for smooth, repeatable wax injection.",
      },
      {
        title: "Cut & Vulcanize",
        text: "Artisans vulcanize and hand-cut the mold for clean seam separation.",
      },
      {
        title: "Archive Storage",
        text: "Molds remain labeled on file for fast future re-orders.",
      },
    ],
  },
  "gold-rhodium-plating": {
    image: "/images/service-gold-rhodium-plating.webp",
    imageAlt: "Three matching cuff bracelets in yellow gold vermeil, rose gold, and white rhodium plating",
    placeholderLabel: "Service 04 · Gold & Rhodium Plating",
    idealFor: "Brand colorways, vermeil editions, and tarnish-resistant finishes",
    deliverable: "Even electroplated finish matched to your tone specification",
    metals: "Yellow Gold, Rose Gold, White Rhodium, Black Rhodium",
    steps: [
      {
        title: "Surface Polish",
        text: "Pieces are thoroughly polished and cleaned prior to plating baths.",
      },
      {
        title: "Ultrasonic Degrease",
        text: "Multi-stage rinsing ensures strong adhesion across recesses and bezels.",
      },
      {
        title: "Electroplating",
        text: "Gold, rose gold, vermeil, or rhodium applied to the requested thickness.",
      },
      {
        title: "Tone Inspection",
        text: "Batch color consistency verified under neutral studio lighting.",
      },
    ],
  },
  "lacquer-plating": {
    image: "/images/service-lacquer-plating.webp",
    imageAlt: "Protective finished 925 sterling silver pendant and 18k gold hoop earring on travertine and slate",
    placeholderLabel: "Service 05 · Lacquer Plating",
    idealFor: "Preserving plated tones and slowing everyday oxidation",
    deliverable: "Even, clear protective seal across complex forms",
    metals: "925 Silver, Gold Vermeil, Brass, Bronze",
    steps: [
      {
        title: "Clean & Prep",
        text: "Surfaces are cleared of polish residue, oils, and dust particles.",
      },
      {
        title: "Finish Check",
        text: "Plated or oxidized tones are confirmed before sealing.",
      },
      {
        title: "Protective Seal",
        text: "Clear lacquer coating is applied evenly across curves and fine details.",
      },
      {
        title: "Cure & Inspect",
        text: "Each batch is cured and checked for smoothness and optical clarity.",
      },
    ],
  },
  "laser-engraving": {
    image: "/images/service-laser-engraving.webp",
    imageAlt: "Brushed sterling silver signet ring held in a precision clamping jig with fine laser-engraved border",
    placeholderLabel: "Service 06 · Laser Engraving",
    idealFor: "Brand logos, hallmarks, names, and serialized editions",
    deliverable: "Crisp, repeatable markings on flat or curved pieces",
    metals: "925 Sterling Silver, 18k Vermeil, Brass, Bronze",
    steps: [
      {
        title: "Artwork & Placement",
        text: "Send vector logos, hallmark stamps, or typography with exact sizing.",
      },
      {
        title: "Fixture Alignment",
        text: "Each piece is seated in a precision jig for flat or curved alignment.",
      },
      {
        title: "Laser Engraving",
        text: "Computerized beam engraves crisp depth without distorting nearby surfaces.",
      },
      {
        title: "Final Inspection",
        text: "Legibility, positioning, and edge cleanliness are verified piece by piece.",
      },
    ],
  },
  "micro-stone-setting": {
    image: "/images/service-micro-stone-setting.webp",
    imageAlt: "Sterling silver four-prong ring mounting beside loose faceted gemstones and fine steel tweezers on dark slate",
    placeholderLabel: "Service 07 · Micro & Stone Setting",
    idealFor: "CZ accents, natural gemstones, and custom-supplied stones",
    deliverable: "Secure, evenly aligned pavé, micro, prong, or bezel settings",
    metals: "925 Sterling Silver, 18k Vermeil, Brass, Bronze",
    steps: [
      {
        title: "Stone Sorting",
        text: "Gemstones are matched for diameter, cut symmetry, and color harmony.",
      },
      {
        title: "Seat Preparation",
        text: "Bench artisans cut and verify each bezel or prong seat precisely.",
      },
      {
        title: "Hand Setting",
        text: "Pavé, micro, prong, or bezel work completed individually at the bench.",
      },
      {
        title: "Security Check",
        text: "Every stone is inspected for tightness, level height, and clean polish.",
      },
    ],
  },
  "sandblasting-finishes": {
    image: "/images/service-sandblasting-finishes.webp",
    imageAlt: "Three sterling silver wide bands comparing sandblasted matte, oxidized antique scroll, and mirror high-polish finishes",
    placeholderLabel: "Service 08 · Sandblasting & Antique Finishes",
    idealFor: "Matte satin textures, deep oxidized relief, and heritage patinas",
    deliverable: "Uniform hand-finished surface across every production batch",
    metals: "925 Sterling Silver, Brass, Bronze",
    steps: [
      {
        title: "Sample Approval",
        text: "Define matte grain, oxidation depth, or combined high-polish contrast.",
      },
      {
        title: "Surface Texturing",
        text: "Controlled sandblasting or chemical oxidation applied uniformly.",
      },
      {
        title: "Selective Relief",
        text: "Raised filigree and high points are hand-buffed for depth.",
      },
      {
        title: "Batch Matching",
        text: "Finished pieces are compared side by side for visual consistency.",
      },
    ],
  },
};

const DEFAULT_EDITORIAL: ServiceEditorial = {
  imageAlt: "Artfuli Jewelry workshop in Bali",
  placeholderLabel: "Workshop Service",
  idealFor: "Custom jewelry projects and wholesale runs",
  deliverable: "Workshop-finished components or complete pieces",
  metals: "925 Sterling Silver, 18k Vermeil, Brass, Bronze",
  steps: [
    { title: "Brief", text: "Share drawings, references, or piece specs." },
    { title: "Review", text: "Confirm finish, alloy, and production scope." },
    { title: "Execute", text: "Produced in-house by our Bali bench artisans." },
    { title: "Inspect", text: "Checked piece by piece before insured dispatch." },
  ],
};

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return { title: "Service" };
  return {
    title: `${service.title} · One-Stop Service`,
    description: service.intro,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const index = SERVICES.findIndex((s) => s.slug === service.slug);
  const meta = SERVICE_EDITORIAL[service.slug] ?? DEFAULT_EDITORIAL;
  const others = SERVICES.filter((s) => s.slug !== service.slug);
  const waHref = `${CONTACT.whatsapp[0].href}?text=${encodeURIComponent(
    `Hello Artfuli Jewelry, I would like to inquire about your ${service.title} service.`,
  )}`;

  return (
    <SiteShell>
      {/* 1. Split Editorial Hero */}
      <section className="grid bg-paper-deep lg:grid-cols-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-line bg-[#efefef] lg:aspect-auto lg:min-h-[520px] lg:border-b-0 lg:border-r">
          {meta.image ? (
            <img
              src={meta.image}
              alt={meta.imageAlt}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="tf-ph" aria-label={meta.placeholderLabel}>
              <span className="tf-ph-label">{meta.placeholderLabel}</span>
              <span className="tf-ph-size">4:3 Editorial · 1344 x 1008</span>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center justify-center px-6 py-16 text-center sm:px-12 lg:px-20 lg:py-24">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-ink-soft"
          >
            <Link href="/services" className="transition-colors hover:text-ink">
              Services
            </Link>
            <span aria-hidden="true">/</span>
            <span>
              {String(index + 1).padStart(2, "0")} of{" "}
              {String(SERVICES.length).padStart(2, "0")}
            </span>
          </nav>

          <h1 className="mt-4 max-w-md font-display text-4xl font-normal tracking-tight text-ink sm:text-[3.3rem] sm:leading-[1.06]">
            {service.title}
          </h1>
          <p className="mt-5 max-w-md text-[14.5px] leading-[1.8] text-ink-soft">
            {service.intro}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="tf-btn tf-btn-solid"
            >
              Start a Project
            </a>
            <Link href="/contact" className="tf-link-underline">
              Contact Studio
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Capabilities & At-a-Glance Specs */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:py-24">
        <div className="grid gap-14 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-ink-soft">
              Capabilities
            </p>
            <h2 className="mt-3 font-display text-3xl font-normal text-ink sm:text-[2.25rem]">
              What Is Included
            </h2>

            <ol className="mt-8 divide-y divide-line border-t border-b border-line">
              {service.highlights.map((item, i) => (
                <li key={item} className="flex items-baseline gap-6 py-5">
                  <span className="font-display text-xl font-light text-ink-soft">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[15px] leading-relaxed text-ink">
                    {item}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <aside className="border border-line bg-paper-deep p-8 sm:p-10">
            <p className="text-[11px] uppercase tracking-[0.22em] text-ink-soft">
              Studio Specifications
            </p>
            <dl className="mt-6 divide-y divide-line border-t border-b border-line text-[13.5px]">
              <div className="py-4">
                <dt className="text-[10.5px] uppercase tracking-[0.18em] text-ink-soft">
                  Ideal For
                </dt>
                <dd className="mt-1.5 leading-relaxed text-ink">
                  {meta.idealFor}
                </dd>
              </div>
              <div className="py-4">
                <dt className="text-[10.5px] uppercase tracking-[0.18em] text-ink-soft">
                  Supported Metals
                </dt>
                <dd className="mt-1.5 leading-relaxed text-ink">
                  {meta.metals}
                </dd>
              </div>
              <div className="py-4">
                <dt className="text-[10.5px] uppercase tracking-[0.18em] text-ink-soft">
                  Output
                </dt>
                <dd className="mt-1.5 leading-relaxed text-ink">
                  {meta.deliverable}
                </dd>
              </div>
              <div className="py-4">
                <dt className="text-[10.5px] uppercase tracking-[0.18em] text-ink-soft">
                  Direct Desk
                </dt>
                <dd className="mt-1.5">
                  <a
                    href={`mailto:${CONTACT.emails[0].address}`}
                    className="text-ink underline underline-offset-4 transition-opacity hover:opacity-65"
                  >
                    {CONTACT.emails[0].address}
                  </a>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      {/* 3. Atelier Workflow (4 Hairline Steps) */}
      <section className="border-t border-b border-line bg-paper-deep">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:py-24">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-[11px] uppercase tracking-[0.22em] text-ink-soft">
              How We Work
            </p>
            <h2 className="mt-3 font-display text-3xl font-normal text-ink sm:text-[2.25rem]">
              From Brief to Finished Batch
            </h2>
          </div>

          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {meta.steps.map((step, i) => (
              <div key={step.title} className="border-t border-line pt-6">
                <span className="font-display text-3xl font-light text-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-2xl font-normal text-ink">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-soft">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Explore Other Workshop Services (4x2 Grid including Certificates) */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:py-24">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-ink-soft">
              Under One Roof
            </p>
            <h2 className="mt-2 font-display text-3xl font-normal text-ink sm:text-[2.25rem]">
              Other Workshop Services
            </h2>
          </div>
          <Link href="/services" className="tf-link-underline">
            View All Services
          </Link>
        </div>

        <div className="mt-10 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {others.map((s) => {
            const num = SERVICES.findIndex((item) => item.slug === s.slug) + 1;
            return (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                className="group flex flex-col border-b border-r border-line bg-paper p-7 transition-colors hover:bg-paper-deep"
              >
                <span className="text-[10.5px] tracking-[0.18em] text-ink-soft">
                  {String(num).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-[1.45rem] font-normal text-ink">
                  {s.title}
                </h3>
                <p className="mt-2.5 flex-1 text-[13px] leading-relaxed text-ink-soft">
                  {s.description}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-ink">
                  <span>Explore</span>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    className="transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="13 6 19 12 13 18" />
                  </svg>
                </span>
              </Link>
            );
          })}

          <Link
            href="/certificate"
            className="group flex flex-col border-b border-r border-line bg-paper-deep p-7 transition-colors hover:bg-[#efefef]"
          >
            <span className="text-[10.5px] tracking-[0.18em] text-ink-soft">
              {String(SERVICES.length + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-3 font-display text-[1.45rem] font-normal text-ink">
              Metal Assay Certificates
            </h3>
            <p className="mt-2.5 flex-1 text-[13px] leading-relaxed text-ink-soft">
              Independent XRF scan certificates verifying gold, silver,
              platinum, and palladium purity.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-ink">
              <span>View Certificates</span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                className="transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="13 6 19 12 13 18" />
              </svg>
            </span>
          </Link>
        </div>
      </section>

      {/* 5. Calm Bottom CTA */}
      <section className="border-t border-line bg-paper-deep px-6 py-20 text-center lg:py-24">
        <div className="mx-auto max-w-xl">
          <h2 className="font-display text-3xl font-normal text-ink sm:text-[2.25rem]">
            Bring Us Your Project
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-ink-soft">
            Share a reference, artwork, or SKU notes and our Bali studio team
            will prepare a quote tailored to your run.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="tf-btn tf-btn-solid"
            >
              Chat on WhatsApp
            </a>
            <Link href="/contact" className="tf-link-underline">
              Send an Email
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
