import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CodeBlock from "@/components/ui/CodeBlock";
import CopyButton from "@/components/ui/CopyButton";
import DocumentationSection from "@/components/ui/DocumentationSection";
import { getComponentDocs, getRegistryUrlTemplate } from "@/lib/registry";

export const metadata: Metadata = {
  title: "Getting Started · KAI UI",
  description: "Install the KAI UI design system: tokens, components and dark mode, with the shadcn CLI.",
};

const STEPS = [
  { id: "requirements", title: "Requirements" },
  { id: "set-up-shadcn", title: "1. Set up shadcn" },
  { id: "add-the-registry", title: "2. Add the KAI registry" },
  { id: "add-the-css", title: "3. Add the CSS" },
  { id: "add-a-component", title: "4. Add a component" },
  { id: "dark-mode", title: "Dark mode" },
  { id: "fonts", title: "Fonts" },
  { id: "vite", title: "Vite and other bundlers" },
  { id: "manual", title: "Without the CLI" },
  { id: "components", title: "All components" },
];

/** A one-line shell command with a copy button, styled like the component install box. */
const Command = ({ command }: { command: string }) => (
  <div className="flex items-center justify-between gap-3 rounded-lg bg-night py-1.5 pl-4 pr-1.5 text-night-ink">
    <code className="min-w-0 overflow-x-auto whitespace-nowrap font-mono text-[13px]">
      <span className="select-none text-night-muted">$ </span>
      {command}
    </code>
    <CopyButton value={command} className="shrink-0" />
  </div>
);

const Prose = ({ children }: { children: React.ReactNode }) => (
  <div className="max-w-2xl space-y-4 text-[15px] leading-relaxed text-ink/85 [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-card [&_code]:px-1 [&_code]:py-px [&_code]:font-mono [&_code]:text-[13px]">
    {children}
  </div>
);

/** The token stylesheet as users get it: the generated file with a user-facing header comment. */
function tokenCss() {
  const css = fs.readFileSync(path.join(process.cwd(), "components/kai/tokens.css"), "utf-8");
  return css.replace(
    /^\/\*[\s\S]*?\*\/\n/,
    `/*
 * KAI UI colour tokens. Light values apply by default; dark values apply
 * under a .dark class on any ancestor, usually <html>.
 */
`,
  );
}

export default function GettingStartedPage() {
  const css = tokenCss();
  const tokenCount = (css.match(/^\s*--[\w-]+:/gm) ?? []).length / 2;
  const registryUrl = getRegistryUrlTemplate() ?? "https://black.github.io/kai/r/{name}.json";
  const components = getComponentDocs();
  const first = components[0];

  return (
    <article className="pb-24 pt-8 lg:pt-10">
      <p className="eyebrow">Guide · Installation</p>
      <h1 className="mt-3 text-[clamp(2.75rem,6vw,4.25rem)] leading-[1.02] tracking-[-0.045em]">Getting Started</h1>
      <p className="mt-4 max-w-2xl text-lg font-light leading-relaxed text-muted sm:text-xl">
        KAI UI is a set of React components and design tokens, installed with the shadcn CLI. The CLI copies each
        component&apos;s source into your project, so you own the code and can change it.
      </p>

      <hr className="my-10 border-line" />

      <div className="grid gap-8 lg:grid-cols-[1fr_1fr] xl:grid-cols-[1.2fr_1fr]">
        <div className="min-w-0">
          <p className="eyebrow">On this page</p>
          <ul className="mt-3 border-t border-ink">
            {STEPS.map((step) => (
              <li key={step.id} className="border-b border-line">
                <a
                  href={`#${step.id}`}
                  className="flex items-center justify-between py-3 transition-colors hover:text-blue"
                >
                  {step.title}
                  <ArrowRight size={15} strokeWidth={1.5} className="text-muted" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 rounded-lg bg-night p-6 text-night-ink sm:p-7">
          <p className="eyebrow !text-night-muted">Quick start</p>
          <p className="mt-4 text-2xl leading-tight tracking-[-0.03em] sm:text-[1.75rem]">
            Already using shadcn? Three steps.
          </p>
          <ol className="mt-5 space-y-3 text-sm leading-relaxed text-night-muted">
            <li>
              <span className="text-night-ink">1.</span> Add{" "}
              <code className="font-mono text-night-ink">&quot;@kai&quot;</code> to{" "}
              <code className="font-mono text-night-ink">registries</code> in{" "}
              <code className="font-mono text-night-ink">components.json</code>.
            </li>
            <li>
              <span className="text-night-ink">2.</span>{" "}
              <code className="font-mono text-night-ink">npx shadcn@latest add @kai/tokens</code>{" "}
              <span>(adds the CSS)</span>
            </li>
            <li>
              <span className="text-night-ink">3.</span>{" "}
              <code className="font-mono text-night-ink">npx shadcn@latest add @kai/{first?.name ?? "button"}</code>
            </li>
          </ol>
        </div>
      </div>

      <DocumentationSection id="requirements" title="Requirements">
        <Prose>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              A React 19 app. The components are written and tested with <strong>Next.js</strong> (App Router);
              see <a href="#vite" className="text-blue hover:underline">Vite and other bundlers</a> for other setups.
            </li>
            <li>
              <strong>Tailwind CSS v4.</strong> The components style themselves with Tailwind classes, and read
              colours from CSS variables with the v4 syntax, e.g. <code>bg-(--primary)</code>.
            </li>
            <li>
              <strong>TypeScript</strong> with the <code>@/*</code> path alias, which shadcn sets up for you.
            </li>
          </ul>
        </Prose>
      </DocumentationSection>

      <DocumentationSection id="set-up-shadcn" title="1. Set up shadcn">
        <Prose>
          <p>
            If your project has no <code>components.json</code> yet, run the shadcn init command at its root. It
            asks a few questions, writes <code>components.json</code> and prepares your global CSS file.
          </p>
        </Prose>
        <div className="mt-5 max-w-2xl">
          <Command command="npx shadcn@latest init" />
        </div>
      </DocumentationSection>

      <DocumentationSection id="add-the-registry" title="2. Add the KAI registry">
        <Prose>
          <p>
            Tell the CLI where KAI components live by adding the <code>@kai</code> namespace to{" "}
            <code>components.json</code>. Keep the rest of the file as it is.
          </p>
        </Prose>
        <div className="mt-5 max-w-2xl">
          <CodeBlock
            lang="json"
            title="components.json"
            code={JSON.stringify({ registries: { "@kai": registryUrl } }, null, 2)}
          />
        </div>
      </DocumentationSection>

      <DocumentationSection id="add-the-css" title="3. Add the CSS">
        <Prose>
          <p>
            The components take every colour from the design system&apos;s tokens: {tokenCount} CSS variables such as{" "}
            <code>--primary</code>, <code>--foreground</code> and <code>--border</code>, each with a light and a dark
            value. Your global CSS file needs three things: Tailwind, the tokens, and the dark-mode variant.
          </p>
          <h3 className="pt-2 text-lg tracking-[-0.01em] text-ink">With the CLI</h3>
          <p>
            Install the tokens. The CLI writes the variables into the CSS file named under{" "}
            <code>tailwind.css</code> in <code>components.json</code> (usually <code>app/globals.css</code>): light
            values in <code>:root</code>, dark values in <code>.dark</code>.
          </p>
        </Prose>
        <div className="mt-5 max-w-2xl">
          <Command command="npx shadcn@latest add @kai/tokens" />
        </div>
        <Prose>
          <p className="mt-5">
            Then check that the top of that file has Tailwind and the dark variant (shadcn init adds both):
          </p>
        </Prose>
        <div className="mt-5 max-w-2xl">
          <CodeBlock
            lang="css"
            title="app/globals.css"
            code={`@import "tailwindcss";

/* dark: utilities follow the same .dark class as the tokens */
@custom-variant dark (&:where(.dark, .dark *));`}
          />
        </div>

        <Prose>
          <h3 className="pt-8 text-lg tracking-[-0.01em] text-ink">By hand</h3>
          <p>
            Save the file below as <code>app/kai-tokens.css</code> (next to <code>globals.css</code>) and import it
            right after Tailwind:
          </p>
        </Prose>
        <div className="mt-5 max-w-2xl space-y-4">
          <CodeBlock
            lang="css"
            title="app/globals.css"
            code={`@import "tailwindcss";
@import "./kai-tokens.css";

@custom-variant dark (&:where(.dark, .dark *));`}
          />
          <details className="group/css overflow-hidden rounded-lg border border-line">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[15px] hover:bg-card">
              <span>
                Show <code className="font-mono text-[13px]">kai-tokens.css</code>
                <span className="ml-2 font-mono text-xs text-muted">{tokenCount} tokens</span>
              </span>
              <a
                href={`data:text/css;charset=utf-8,${encodeURIComponent(css)}`}
                download="kai-tokens.css"
                className="rounded-md border border-line px-2.5 py-1 text-sm transition-colors hover:border-ink"
              >
                Download
              </a>
            </summary>
            <div className="border-t border-line [&_.code-block]:rounded-none">
              <CodeBlock lang="css" title="app/kai-tokens.css" code={css} />
            </div>
          </details>
        </div>

        <Prose>
          <p className="mt-6">
            <strong>Using shadcn&apos;s own components too?</strong> Some token names, such as <code>--primary</code>,{" "}
            <code>--background</code> and <code>--border</code>, are the same ones shadcn&apos;s theme uses. The KAI
            values replace shadcn&apos;s defaults, so both sets of components share one palette.
          </p>
          <p>
            Use the tokens in your own code too, e.g.{" "}
            <code>className=&quot;bg-(--card) text-(--foreground) border-(--border)&quot;</code>. Every token is on the{" "}
            <Link href="/foundations/colors" className="text-blue hover:underline">
              Colors
            </Link>{" "}
            page.
          </p>
        </Prose>
      </DocumentationSection>

      <DocumentationSection id="add-a-component" title="4. Add a component">
        <Prose>
          <p>
            Install components by name. The source goes to <code>components/kai/</code>, together with any icons and
            other components it uses, and the tokens if they aren&apos;t installed yet.
          </p>
        </Prose>
        <div className="mt-5 max-w-2xl space-y-4">
          <Command command={`npx shadcn@latest add @kai/${first?.name ?? "button"}`} />
          <CodeBlock
            lang="tsx"
            title="app/page.tsx"
            code={`import Button from "@/components/kai/button";

export default function Page() {
  return <Button label="Get started" variant="primary" />;
}`}
          />
        </div>
        <Prose>
          <p className="mt-5">
            You can install several at once, e.g. <code>npx shadcn@latest add @kai/button @kai/chip @kai/toast</code>.
            Each component page lists its props, variants and an example.
          </p>
        </Prose>
      </DocumentationSection>

      <DocumentationSection id="dark-mode" title="Dark mode">
        <Prose>
          <p>
            The dark token values apply inside any element with the <code>dark</code> class. Put it on{" "}
            <code>&lt;html&gt;</code> to switch the whole app; the components need no changes.
          </p>
        </Prose>
        <div className="mt-5 max-w-2xl space-y-4">
          <CodeBlock lang="tsx" title="app/layout.tsx" code={`<html lang="en" className="dark">`} />
          <Prose>
            <p>
              To follow the user&apos;s system setting or offer a toggle, use a theme library such as{" "}
              <code>next-themes</code> with <code>attribute=&quot;class&quot;</code>. If you also use Tailwind&apos;s{" "}
              <code>dark:</code> variant, point it at the same class:
            </p>
          </Prose>
          <CodeBlock
            lang="css"
            title="app/globals.css"
            code={`@custom-variant dark (&:where(.dark, .dark *));`}
          />
        </div>
      </DocumentationSection>

      <DocumentationSection id="fonts" title="Fonts">
        <Prose>
          <p>
            The components inherit your app&apos;s font. The Figma designs use <strong>Inter</strong>; to match them,
            load it and set it on <code>&lt;body&gt;</code>. Text sizes, line heights and weights for each style are on
            the{" "}
            <Link href="/foundations/typography" className="text-blue hover:underline">
              Typography
            </Link>{" "}
            page.
          </p>
        </Prose>
        <div className="mt-5 max-w-2xl">
          <CodeBlock
            lang="tsx"
            title="app/layout.tsx"
            code={`import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}`}
          />
        </div>
      </DocumentationSection>

      <DocumentationSection id="vite" title="Vite and other bundlers">
        <Prose>
          <p>
            The components are plain React and Tailwind, and their icons are React components from{" "}
            <Link href="/foundations/symbols" className="text-blue hover:underline">
              Material Symbols
            </Link>
            , so they work in any bundler without changes.
          </p>
        </Prose>
      </DocumentationSection>

      <DocumentationSection id="manual" title="Without the CLI">
        <Prose>
          <p>Prefer to copy files by hand? For each component:</p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Add the CSS once, as in{" "}
              <a href="#add-the-css" className="text-blue hover:underline">
                step 3, By hand
              </a>
              .
            </li>
            <li>
              Open the component&apos;s page and copy everything under <strong>Source</strong> into{" "}
              <code>components/kai/</code>, keeping the file names and folders shown.
            </li>
            <li>
              If the source imports symbols, run{" "}
              <code>npm install @nine-thirty-five/material-symbols-react</code>.
            </li>
            <li>
              Install any other KAI component it lists under <strong>Anatomy → Used components</strong> the same way.
            </li>
          </ol>
        </Prose>
      </DocumentationSection>

      <DocumentationSection id="components" title={`All components (${components.length})`}>
        <ul className="border-t border-line">
          {components.map((doc) => (
            <li
              key={doc.name}
              className="grid items-center gap-x-6 gap-y-2 border-b border-line py-3 md:grid-cols-[180px_minmax(0,1fr)]"
            >
              <Link href={`/components/${doc.name}`} className="flex items-baseline gap-2 hover:text-blue">
                {doc.title}
                <span className="font-mono text-[11px] text-muted">{doc.category.title}</span>
              </Link>
              <Command command={doc.installCommand} />
            </li>
          ))}
        </ul>
      </DocumentationSection>
    </article>
  );
}
