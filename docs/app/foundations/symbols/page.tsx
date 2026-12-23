import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import * as outlined from "@nine-thirty-five/material-symbols-react/outlined/300";
import * as filled from "@nine-thirty-five/material-symbols-react/outlined/300/filled";
import CodeBlock from "@/components/ui/CodeBlock";
import DocumentationSection from "@/components/ui/DocumentationSection";
import SymbolsBrowser from "@/components/ui/foundations/SymbolsBrowser";
import { getFoundation } from "@/lib/foundations";
import {
  SYMBOLS_IMPORT,
  SYMBOLS_PACKAGE,
  getUsedSymbols,
  symbolCount,
} from "@/lib/symbols";

const doc = getFoundation("symbols");

export const metadata: Metadata = {
  title: "Symbols · KAI UI",
  description: doc?.description,
};

type Drawings = Record<string, typeof outlined.Home>;

export default function Page() {
  if (!doc) notFound();
  const used = getUsedSymbols();

  return (
    <article className="pt-8 pb-24 lg:pt-10">
      <p className="eyebrow">
        Foundation · {symbolCount.toLocaleString("en-US")} symbols
      </p>
      <h1 className="mt-3 text-[clamp(2.75rem,6vw,4.25rem)] leading-[1.02] tracking-[-0.045em]">
        {doc.title}
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed font-light text-muted sm:text-xl">
        {doc.description}
      </p>

      <DocumentationSection id="use" title="Use a symbol">
        <p className="mb-5 max-w-2xl text-muted">
          Components that need the package install it for you. To use symbols in
          your own code, install it once and import each symbol by name. A
          symbol takes the text colour, and only the ones you import are
          shipped.
        </p>
        <div className="grid max-w-3xl gap-4">
          <CodeBlock lang="bash" code={`npm install ${SYMBOLS_PACKAGE}`} />
          <CodeBlock
            lang="tsx"
            code={`import { Home } from "${SYMBOLS_IMPORT}";
import { CheckCircle } from "${SYMBOLS_IMPORT}/filled";

<Home className="size-6 text-(--primary)" />
<CheckCircle className="size-5" />`}
          />
        </div>
      </DocumentationSection>

      <DocumentationSection id="all" title="All symbols">
        <SymbolsBrowser importPath={SYMBOLS_IMPORT} total={symbolCount} />
      </DocumentationSection>

      <DocumentationSection
        id="used"
        title={`Used by the components (${used.length})`}
      >
        <ul className="grid gap-x-10 border-t border-line md:grid-cols-2">
          {used.map((symbol) => {
            const set = (symbol.filled
              ? filled
              : outlined) as unknown as Drawings;
            const Drawing = set[symbol.component];
            return (
              <li
                key={`${symbol.component}-${symbol.filled}`}
                className="flex items-center gap-4 border-b border-line py-3"
              >
                {Drawing && <Drawing className="size-6 shrink-0" />}
                <div className="min-w-0">
                  <p className="font-mono text-[13px]">
                    {symbol.name}
                    {symbol.filled && (
                      <span className="ml-2 text-muted">filled</span>
                    )}
                  </p>
                  <p className="text-sm text-muted">
                    {symbol.usedBy.map((c, i) => (
                      <span key={c.name}>
                        {i > 0 && ", "}
                        <Link
                          href={`/components/${c.name}`}
                          className="hover:text-blue"
                        >
                          {c.title}
                        </Link>
                      </span>
                    ))}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </DocumentationSection>
    </article>
  );
}
