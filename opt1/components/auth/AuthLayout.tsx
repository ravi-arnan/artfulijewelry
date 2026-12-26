import { BRAND, VALUE_PROPS } from "@/lib/data";

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/**
 * Two-column .tf-maison auth shell used by password reset pages.
 */
export function AuthLayout({ eyebrow, title, subtitle, children }: AuthLayoutProps) {
  const props = VALUE_PROPS.slice(0, 4);

  return (
    <section className="mx-auto grid max-w-[1280px] items-stretch gap-0 px-5 py-14 sm:px-10 lg:grid-cols-2 lg:py-20">
      {/* Brand / trust panel */}
      <aside className="hidden border border-line border-r-0 bg-[#0f1616] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="font-display text-2xl font-normal tracking-wide text-white">
            {BRAND.name}
          </p>
          <p className="mt-1 text-[10.5px] uppercase tracking-[0.22em] text-[#81d8d0]">
            {BRAND.slogan}
          </p>
          <h2 className="mt-12 max-w-sm font-display text-3xl font-normal leading-tight text-white">
            Wholesale pricing, open to everyone.
          </h2>
        </div>

        <ul className="mt-10 space-y-5">
          {props.map((prop) => (
            <li key={prop.title} className="flex gap-3.5">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border border-[#81d8d0]/40 text-[#81d8d0]">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              <div>
                <p className="text-[13.5px] font-medium text-white">
                  {prop.title}
                </p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-white/65">
                  {prop.text}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-12 flex items-center gap-2.5 text-[11.5px] uppercase tracking-[0.14em] text-white/60">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            className="text-[#81d8d0]"
            aria-hidden="true"
          >
            <path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3Z" />
            <polyline points="9 12 11 14 15 10" />
          </svg>
          Handmade in Bali since {BRAND.since}.
        </p>
      </aside>

      {/* Form column */}
      <div className="flex flex-col justify-center border border-line bg-paper p-8 sm:p-12 lg:p-14">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-normal text-ink sm:text-[2.75rem] sm:leading-tight">
          {title}
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-ink-soft">
          {subtitle}
        </p>
        <div className="mt-8 border-t border-line pt-8">{children}</div>
      </div>
    </section>
  );
}
