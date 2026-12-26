import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import {
  getComponentDocs,
  getRegistryItemUrl,
  type ComponentDoc,
} from "@/lib/registry";
import { getComponentVersion } from "@/lib/changes";
import DocumentationSection from "@/components/ui/DocumentationSection";
import CodeBlock from "@/components/ui/CodeBlock";
import CopyButton from "@/components/ui/CopyButton";
import AnatomySection from "@/components/ui/AnatomySection";
import ComponentExample from "@/components/ui/ComponentExample";
import VariantTable from "@/components/ui/VariantTable";

interface Props {
  doc: ComponentDoc;
}

const ComponentPage = ({ doc }: Props) => {
  const registryUrl = getRegistryItemUrl(doc.name);

  // The parts are installed with the component, so their source is shown with it.
  const sources = [doc, ...doc.parts].flatMap((d) => d.sources);

  const all = getComponentDocs();
  const index = all.findIndex((d) => d.name === doc.name);
  const prev = all[index - 1];
  const next = all[index + 1];

  const toc = [
    { id: "anatomy", title: "Anatomy" },
    ...(doc.parts.length
      ? [{ id: "sub-components", title: "Sub-components" }]
      : []),
    ...(sources.length ? [{ id: "source", title: "Source" }] : []),
  ];

  return (
    <article className="pb-24 pt-8 lg:pt-10">
      {/* Title */}
      <p className="eyebrow">
        {doc.category.title}
        {" · "}
        <Link href="/changes" className="transition-colors hover:text-blue">
          Version {getComponentVersion(doc.name)}
        </Link>
      </p>
      <h1 className="mt-3 text-[clamp(2.75rem,6vw,4.25rem)] leading-[1.02] tracking-[-0.045em]">
        {doc.title}
      </h1>
      {doc.description && (
        <p className="mt-4 max-w-2xl text-lg font-light leading-relaxed text-muted sm:text-xl">
          {doc.description}
        </p>
      )}

      {/* Install command, and links to the sections below */}
      <div
        id="installation"
        className="mt-10 grid items-center gap-6 rounded-lg bg-night p-6 text-night-ink sm:p-7 xl:grid-cols-2 xl:gap-10"
      >
        <div className="min-w-0">
          <p className="eyebrow !text-night-muted">Installation</p>
          <p className="mt-4 text-2xl leading-tight tracking-[-0.03em] sm:text-[1.75rem]">
            Add {doc.title} to your project with one command.
          </p>
          <nav
            aria-label="On this page"
            className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-night-muted"
          >
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="transition-colors hover:text-night-ink"
              >
                {item.title}
              </a>
            ))}
            {registryUrl && (
              <a
                href={registryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-night-ink"
              >
                Registry JSON
                <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden />
              </a>
            )}
          </nav>
        </div>
        <div className="flex min-w-0 items-center justify-between gap-2 rounded-md border border-night-line pl-4 pr-1">
          <code className="overflow-x-auto whitespace-nowrap py-3 font-mono text-[13px]">
            <span className="select-none text-night-muted">$ </span>
            {doc.installCommand}
          </code>
          <CopyButton value={doc.installCommand} />
        </div>
      </div>

      {/* Live preview, and the code of the example */}
      <section id="preview" aria-label="Preview" className="mb-16 mt-10">
        <ComponentExample doc={doc} />
      </section>

      <AnatomySection anatomy={doc.anatomy} parts={doc.parts} />

      {doc.parts.length > 0 && (
        <DocumentationSection id="sub-components" title="Sub-components">
          <p className="max-w-2xl text-muted">
            Used only inside {doc.title}, and installed with it.
          </p>
          {doc.parts.map((part) => (
            <section key={part.name} id={part.name} className="mt-10">
              <h3 className="text-xl tracking-[-0.02em]">
                <a
                  href={`#${part.name}`}
                  className="transition-colors hover:text-blue"
                >
                  {part.title}
                </a>
              </h3>
              {part.description && (
                <p className="mb-6 mt-2 max-w-2xl text-muted">
                  {part.description}
                </p>
              )}
              <ComponentExample doc={part} />
              {part.anatomy.variants.length > 0 && (
                <div className="mt-8">
                  <p className="eyebrow mb-3">
                    Variants ({part.anatomy.variants.length})
                  </p>
                  <VariantTable variants={part.anatomy.variants} />
                </div>
              )}
            </section>
          ))}
        </DocumentationSection>
      )}

      {sources.length > 0 && (
        <DocumentationSection id="source" title="Source">
          <div className="space-y-6">
            {sources.map((source) => (
              <CodeBlock
                key={source.path}
                code={source.code}
                title={source.path}
              />
            ))}
          </div>
        </DocumentationSection>
      )}

      {/* Prev / next */}
      {(prev || next) && (
        <nav className="mt-20 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
          {prev ? (
            <Link
              href={`/components/${prev.name}`}
              className="group rounded-lg border border-line p-5 transition-colors hover:bg-card"
            >
              <span className="eyebrow flex items-center gap-1.5">
                <ArrowLeft size={13} /> Previous
              </span>
              <span className="mt-2 block text-lg tracking-[-0.02em] group-hover:text-blue">
                {prev.title}
              </span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next && (
            <Link
              href={`/components/${next.name}`}
              className="group rounded-lg border border-line p-5 text-right transition-colors hover:bg-card"
            >
              <span className="eyebrow flex items-center justify-end gap-1.5">
                Next <ArrowRight size={13} />
              </span>
              <span className="mt-2 block text-lg tracking-[-0.02em] group-hover:text-blue">
                {next.title}
              </span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
};

export default ComponentPage;
