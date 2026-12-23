import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { FOUNDATIONS, designTokens, getFoundation } from "@/lib/foundations";
import FoundationTabs, { type FoundationTab } from "@/components/ui/foundations/FoundationTabs";
import { colorTabs } from "@/components/ui/foundations/ColorTokens";
import { typographyTabs } from "@/components/ui/foundations/TypographyTokens";
import { spacingTabs } from "@/components/ui/foundations/SpacingTokens";

export function generateStaticParams() {
  // Symbols has its own page next to this one.
  return FOUNDATIONS.filter((f) => f.slug !== "symbols").map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: PageProps<"/foundations/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const doc = getFoundation(slug);
  return doc ? { title: `${doc.title} · KAI UI`, description: doc.description } : {};
}

export default async function Page({ params }: PageProps<"/foundations/[slug]">) {
  const { slug } = await params;
  const doc = getFoundation(slug);
  if (!doc) notFound();

  const { colors, primitives, typography, dimensions, devices, source } = designTokens;
  const tabs: FoundationTab[] =
    slug === "colors"
      ? colorTabs(colors, primitives)
      : slug === "typography"
        ? typographyTabs(typography)
        : spacingTabs(dimensions, devices);
  const count =
    slug === "colors"
      ? `${colors.length + primitives.length} tokens`
      : slug === "typography"
        ? `${typography.textStyles.length} styles`
        : `${Object.values(dimensions).flat().length} tokens`;

  return (
    <article className="pb-24 pt-8 lg:pt-10">
      <p className="eyebrow">Foundation · {count}</p>
      <h1 className="mt-3 text-[clamp(2.75rem,6vw,4.25rem)] leading-[1.02] tracking-[-0.045em]">{doc.title}</h1>
      <p className="mt-4 max-w-2xl text-lg font-light leading-relaxed text-muted sm:text-xl">{doc.description}</p>

      <hr className="my-10 border-line" />

      <div className="grid gap-8 lg:grid-cols-[1fr_1fr] xl:grid-cols-[1.2fr_1fr]">
        <div className="min-w-0">
          <p className="eyebrow">On this page</p>
          <ul className="mt-3 border-t border-ink">
            {tabs.map((item) => (
              <li key={item.id} className="border-b border-line">
                <a
                  href={`#${item.id}`}
                  className="flex items-center justify-between py-3 transition-colors hover:text-blue"
                >
                  <span>
                    {item.label}
                    {item.count !== undefined && <span className="ml-2 font-mono text-xs text-muted">{item.count}</span>}
                  </span>
                  <ArrowRight size={15} strokeWidth={1.5} className="text-muted" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 rounded-lg bg-night p-6 text-night-ink sm:p-7">
          <p className="eyebrow !text-night-muted">Source</p>
          <p className="mt-4 text-2xl leading-tight tracking-[-0.03em] sm:text-[1.75rem]">
            {slug === "colors" ? "Installed with every component." : "Values from the Figma variables."}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-night-muted">
            {slug === "colors" ? (
              <>
                The colours are the <code className="font-mono text-night-ink">@kai/tokens</code> registry item,
                which every component depends on. Use them as <code className="font-mono text-night-ink">bg-(--primary)</code>{" "}
                or <code className="font-mono text-night-ink">var(--primary)</code>; a <code className="font-mono text-night-ink">.dark</code>{" "}
                class on an ancestor switches them to the dark values.
              </>
            ) : (
              <>Reference values for building with the design system. {source}.</>
            )}
          </p>
        </div>
      </div>

      <FoundationTabs tabs={tabs} />
    </article>
  );
}
