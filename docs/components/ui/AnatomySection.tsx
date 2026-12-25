import Link from "next/link";
import type { ReactNode } from "react";
import type {
  ComponentAnatomy,
  ComponentDoc,
  ComponentRef,
} from "@/lib/registry";
import DocumentationSection from "@/components/ui/DocumentationSection";
import VariantTable from "@/components/ui/VariantTable";

interface Props {
  anatomy: ComponentAnatomy;
  /** Parts documented further down the page. */
  parts: ComponentDoc[];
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

const AnatomySection = ({ anatomy, parts }: Props) => {
  const { variants, uses, usedBy, internalComponents, files } = anatomy;

  return (
    <DocumentationSection id="anatomy" title="Anatomy">
      <div className="grid grid-cols-1 gap-y-8">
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

        <Block title={`Variants (${variants.length})`}>
          {variants.length ? (
            <VariantTable variants={variants} />
          ) : (
            <None>No variant props</None>
          )}
        </Block>

        <Block title="Sub-components">
          {parts.length === 0 &&
          internalComponents.length === 0 &&
          files.length === 0 ? (
            <None />
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {parts.map((part) => (
                <li
                  key={part.name}
                  className="flex items-center justify-between gap-4 py-2.5 text-sm"
                >
                  <a
                    href={`#${part.name}`}
                    className="font-mono text-[13px] underline decoration-line underline-offset-4 transition-colors hover:text-blue"
                  >
                    {`<${part.anatomy.main?.name ?? part.title} />`}
                  </a>
                  <span className="eyebrow">Component</span>
                </li>
              ))}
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
    </DocumentationSection>
  );
};

export default AnatomySection;
