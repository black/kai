"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export interface RampStep {
  step: string;
  value: string;
  /** Text colour that reads well on the swatch. */
  fg: string;
}

interface Props {
  family: string;
  steps: RampStep[];
}

/** One colour family as a ramp of swatches; clicking a swatch copies its hex value. */
const ColorRamp = (props: Props) => {
  /* Extract properties */
  const { family, steps } = props;

  /* Business logic */
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      setTimeout(
        () => setCopied((current) => (current === hex ? null : current)),
        1200,
      );
    } catch {
      // Clipboard can be unavailable (e.g. insecure context); fail quietly.
    }
  };

  return (
    <>
      {/* One row only when the ramp is wide enough for every hex value; otherwise rows of 4 or 6. */}
      <div className="@container">
        <ul className="grid grid-cols-4 overflow-hidden rounded-xl border border-line @md:grid-cols-6 @4xl:flex">
          {steps.map((s) => {
            const done = copied === s.value;
            return (
              <li key={s.step} className="@4xl:min-w-0 @4xl:flex-1">
                <button
                  type="button"
                  onClick={() => copy(s.value)}
                  aria-label={`Copy ${family} ${s.step}, ${s.value}`}
                  title={`Copy ${s.value}`}
                  className="group/swatch relative flex h-24 w-full cursor-pointer flex-col justify-end gap-0.5 p-2.5 text-left transition-[filter] hover:brightness-[0.97] focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) @4xl:h-28"
                  style={{ background: s.value, color: s.fg }}
                >
                  <span className="text-sm font-medium leading-none">
                    {s.step}
                  </span>
                  <span className="font-mono text-[11px] uppercase leading-none opacity-75">
                    {done ? (
                      <span className="inline-flex items-center gap-1">
                        <Check size={11} strokeWidth={2.5} /> Copied
                      </span>
                    ) : (
                      s.value
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <span aria-live="polite" className="sr-only">
        {copied ? `Copied ${copied}` : ""}
      </span>
    </>
  );
};

export default ColorRamp;
