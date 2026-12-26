import type { Metadata } from "next";
import Image from "next/image";
import { SiteShell } from "@/components/site/SiteShell";
import { CERTIFICATES, CERTIFICATE_SAMPLES, CONTACT } from "@/lib/data";

export const metadata: Metadata = {
  title: "Metal assay certificates, gold, silver, platinum & palladium",
  description:
    "Independent XRF scan certificates verifying the precious-metal purity of your gold, silver, platinum and palladium pieces. Part of our one-stop service.",
  alternates: { canonical: "/certificate" },
};

const STEPS = [
  {
    num: "01",
    title: "Send your piece",
    text: "Mail us the finished item, a bead, a finding, or a complete jewelry piece.",
  },
  {
    num: "02",
    title: "We scan it",
    text: "An XRF assay reads the exact precious-metal content non-destructively.",
  },
  {
    num: "03",
    title: "Receive the certificate",
    text: "You get a signed scan certificate documenting the metal and its fineness.",
  },
];

export default function CertificatePage() {
  return (
    <SiteShell>
      {/* 1. Split Editorial Hero */}
      <section className="grid bg-paper-deep lg:grid-cols-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden lg:aspect-auto lg:min-h-[480px]">
          <img
            src="/images/mega-about-standards.webp"
            alt="Verified 925 sterling silver XRF assay standards"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center sm:px-12 lg:px-20 lg:py-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
            Verification &amp; Assay
          </p>
          <h1 className="mt-3 max-w-md font-display text-4xl font-normal tracking-tight text-ink sm:text-[3.2rem] sm:leading-[1.08]">
            Metal Assay Certificates
          </h1>
          <p className="mt-5 max-w-md text-[14.5px] leading-relaxed text-ink-soft">
            Independent XRF scan certificates verifying the precious-metal purity
            of your pieces, transparent proof you can share with your customers.
          </p>
          <div className="mt-9">
            <a
              href={CONTACT.whatsapp[0].href}
              target="_blank"
              rel="noopener noreferrer"
              className="tf-btn tf-btn-solid"
            >
              Request a Certificate
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:py-24">
        {/* 2. Three Minimal Hairline Steps */}
        <div className="grid gap-10 border-b border-line pb-16 sm:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.num}>
              <span className="font-display text-3xl font-light text-ink">
                {step.num}
              </span>
              <h2 className="mt-3 font-display text-2xl font-normal text-ink">
                {step.title}
              </h2>
              <p className="mt-2.5 max-w-[34ch] text-[13.5px] leading-relaxed text-ink-soft">
                {step.text}
              </p>
            </div>
          ))}
        </div>

        {/* 3. Certificate Types */}
        <div className="mt-16">
          <h2 className="font-display text-3xl font-normal text-ink">
            Certificates We Issue
          </h2>
          <div className="mt-8 grid border-l border-t border-line sm:grid-cols-2">
            {CERTIFICATES.map((cert) => (
              <article
                key={cert.code}
                className="flex flex-col border-b border-r border-line p-8 sm:p-10"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-4 w-4 shrink-0 border border-line"
                    style={{ backgroundColor: cert.swatch }}
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-2xl font-normal text-ink">
                    {cert.name}
                  </h3>
                </div>
                <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-gold-deep">
                  {cert.metal}
                </p>
                <p className="mt-4 text-[14px] leading-relaxed text-ink-soft">
                  {cert.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* 4. Example Certificates */}
        <div className="mt-20">
          <h2 className="font-display text-3xl font-normal text-ink">
            Example Certificates
          </h2>
          <p className="mt-2 max-w-2xl text-[14px] text-ink-soft">
            Real XRF scan reports issued for past orders. Each documents the
            metal, its spectrum, and the measured fineness.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CERTIFICATE_SAMPLES.map((sample) => (
              <figure
                key={sample.image}
                className="border border-line bg-white"
              >
                <Image
                  src={sample.image}
                  alt={`${sample.metal} scan certificate example`}
                  width={600}
                  height={400}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="h-auto w-full object-contain"
                />
                <figcaption className="border-t border-line px-4 py-3 text-[12px] text-ink-soft">
                  <span className="font-medium text-ink">{sample.metal}</span>
                  {" · "}
                  {sample.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* 5. Calm Bottom CTA */}
        <div className="mt-16 flex flex-col items-start gap-6 border border-line bg-paper-deep p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
          <div>
            <h2 className="font-display text-3xl font-normal text-ink">
              Need a Certificate?
            </h2>
            <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-ink-soft">
              Message us to arrange an assay. Certificates are issued per piece
              and can accompany any order.
            </p>
          </div>
          <a
            href={CONTACT.whatsapp[0].href}
            target="_blank"
            rel="noopener noreferrer"
            className="tf-btn tf-btn-outline shrink-0"
          >
            Request a Certificate
          </a>
        </div>
      </section>
    </SiteShell>
  );
}
