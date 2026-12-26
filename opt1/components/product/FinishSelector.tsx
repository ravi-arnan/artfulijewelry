"use client";

import { useState } from "react";
import { FINISHES, FTC_VERMEIL_NOTE } from "@/lib/data";

export function FinishSelector() {
  const [active, setActive] = useState(FINISHES[0].code);
  const selected = FINISHES.find((f) => f.code === active) ?? FINISHES[0];

  return (
    <div className="mt-8">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">
          Available Finishes
        </h2>
        <span className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">
          Made to order
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {FINISHES.map((f) => {
          const isActive = f.code === active;
          return (
            <button
              key={f.code}
              type="button"
              onClick={() => setActive(f.code)}
              aria-pressed={isActive}
              title={f.name}
              className={`flex cursor-pointer items-center gap-2 border px-3 py-1.5 text-[11.5px] uppercase tracking-[0.1em] transition-colors ${
                isActive
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-paper text-ink-soft hover:border-ink hover:text-ink"
              }`}
            >
              <span
                className="h-3 w-3 border border-black/15"
                style={{ background: f.swatch }}
                aria-hidden="true"
              />
              {f.code}
            </button>
          );
        })}
      </div>

      <p className="mt-3.5 text-[13.5px] leading-relaxed text-ink-soft">
        <span className="font-medium text-ink">{selected.name}.</span>{" "}
        {selected.description}
      </p>

      {selected.code === "VR" && (
        <p className="mt-2.5 border-l border-gold pl-3 text-[12px] leading-relaxed text-ink-soft">
          {FTC_VERMEIL_NOTE}
        </p>
      )}
    </div>
  );
}
