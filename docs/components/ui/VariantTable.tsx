import type { ReactNode } from "react";
import type { VariantProp } from "@/lib/anatomy";

interface Props {
  variants: VariantProp[];
}

const Pill = ({ children }: { children: ReactNode }) => (
  <code className="rounded border border-line bg-card px-1.5 py-0.5 font-mono text-[12px]">
    {children}
  </code>
);

/** Props with a fixed set of values, one row each. */
const VariantTable = ({ variants }: Props) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[520px] text-left text-sm">
      <thead>
        <tr className="border-b border-line text-muted">
          <th className="py-2 pr-4 font-normal">Prop</th>
          <th className="py-2 pr-4 font-normal">Options</th>
          <th className="py-2 pr-4 font-normal">Default</th>
          <th className="py-2 font-normal">Description</th>
        </tr>
      </thead>
      <tbody>
        {variants.map((variant) => (
          <tr key={variant.name} className="border-b border-line align-top">
            <td className="py-3 pr-4 font-mono text-[13px]">{variant.name}</td>
            <td className="py-3 pr-4">
              <div className="flex flex-wrap gap-1.5">
                {variant.options.map((option) => (
                  <Pill key={option}>{option}</Pill>
                ))}
              </div>
            </td>
            <td className="py-3 pr-4">
              {variant.defaultValue ? (
                <Pill>{variant.defaultValue}</Pill>
              ) : (
                <span className="text-muted">—</span>
              )}
            </td>
            <td className="py-3 text-muted">{variant.description || "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default VariantTable;
