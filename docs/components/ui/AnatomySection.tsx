import Link from "next/link";
import type { ReactNode } from "react";
import type { ComponentAnatomy, ComponentRef } from "@/lib/registry";
import DocumentationSection from "@/components/ui/DocumentationSection";

interface Props {
  anatomy: ComponentAnatomy;
}

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="min-w-0 border-t border-line pt-4">
    <p className="eyebrow">{title}</p>
    <div className="mt-3">{children}</div>
  </div>
);

const None = ({ children = "None" }: { children?: ReactNode }) => (
  <p className="text-sm text-muted">{children}</p>
);

const Pill = ({ children }: { children: ReactNode }) => (
  <code className="rounded border border-line bg-card px-1.5 py-0.5 font-mono text-[12px]">
    {children}
  </code>
);

const RefList = ({ refs }: { refs: ComponentRef[] }) => (
  <ul className="flex flex-wrap gap-2">
    {refs.map((ref) => (
      <li key={ref.name}>
        <Link
          href={`/components/${ref.name}`}
          className="inline-block rounded-md border border-line px-3 py-1.5 text-sm transition-colors hover:border-ink hover:text-blue"
        >
          {ref.title}
        </Link>
      </li>
    ))}
  </ul>
);

const AnatomySection = ({ anatomy }: Props) => {
  const { main, variants, uses, usedBy, internalComponents, files } = anatomy;

  return (
    <DocumentationSection id="anatomy" title="Anatomy">
      <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
        <Block title="Main component">
          {main ? (
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-xl tracking-[-0.02em]">{`<${main.name} />`}</span>
              <span className="font-mono text-[12px] text-muted">
                {main.path}
              </span>
            </p>
          ) : (
            <None />
          )}
        </Block>

        <Block title="Used components">
          {uses.length ? (
            <RefList refs={uses} />
          ) : (
            <None>Uses no other library components</None>
          )}
          {usedBy.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-sm text-muted">Used by</p>
              <RefList refs={usedBy} />
            </div>
          )}
        </Block>

        <div className="min-w-0 md:col-span-2">
          <Block title={`Variants (${variants.length})`}>
            {variants.length ? (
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
                      <tr
                        key={variant.name}
                        className="border-b border-line align-top"
                      >
                        <td className="py-3 pr-4 font-mono text-[13px]">
                          {variant.name}
                        </td>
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
                        <td className="py-3 text-muted">
                          {variant.description || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <None>No variant props</None>
            )}
          </Block>
        </div>

        <div className="min-w-0 md:col-span-2">
          <Block title="Sub-components">
            {internalComponents.length === 0 && files.length === 0 ? (
              <None />
            ) : (
              <ul className="divide-y divide-line border-y border-line">
                {internalComponents.map((name) => (
                  <li
                    key={name}
                    className="flex items-center justify-between gap-4 py-2.5 text-sm"
                  >
                    <span className="font-mono text-[13px]">{`<${name} />`}</span>
                    <span className="eyebrow">Component</span>
                  </li>
                ))}
                {files.map((file) => (
                  <li
                    key={file.path}
                    className="flex items-center justify-between gap-4 py-2.5 text-sm"
                  >
                    <span className="min-w-0 truncate font-mono text-[13px]">
                      {file.path}
                    </span>
                    <span className="eyebrow">{file.kind}</span>
                  </li>
                ))}
              </ul>
            )}
          </Block>
        </div>
      </div>
    </DocumentationSection>
  );
};

export default AnatomySection;
