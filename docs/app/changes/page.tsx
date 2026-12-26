import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import CodeBlock from "@/components/ui/CodeBlock";
import CopyButton from "@/components/ui/CopyButton";
import DocumentationSection from "@/components/ui/DocumentationSection";
import Tabs from "@/components/ui/Tabs";
import VersionPicker from "@/components/ui/VersionPicker";
import {
  AGENT_RULE,
  CHANGE_TYPES,
  UPDATE_STEPS,
  changesMarkdownUrl,
  componentVersions,
  latestRelease,
  releases,
  type Change,
  type ChangeType,
  type Release,
} from "@/lib/changes";

export const metadata: Metadata = {
  title: "Changes · KAI UI",
  description:
    "Current version of every KAI UI component, what changed in each release, and how to update a project. Also as Markdown and JSON for agents.",
};

// The files are plain links, which Next.js doesn't prefix with the base path.
const basePath = process.env.PAGES_BASE_PATH ?? "";

const FILES = [
  { href: "/changes.md", title: "changes.md", text: "This page as Markdown" },
  { href: "/changes.json", title: "changes.json", text: "The same as data" },
  { href: "/llms.txt", title: "llms.txt", text: "Index of the library" },
];

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

/** Text with `code` spans. */
const Text = ({ children }: { children: string }) =>
  children.split(/`([^`]+)`/).map((part, i) =>
    i % 2 ? (
      <code
        key={i}
        className="rounded border border-line bg-card px-1 py-px font-mono text-[13px] text-ink [overflow-wrap:anywhere]"
      >
        {part}
      </code>
    ) : (
      part
    ),
  );

const byName = new Map(componentVersions.map((c) => [c.name, c]));

/** "Title Stack" for title-stack. Earlier names, such as section-header, are no longer in the library. */
const titleOf = (name: string) =>
  byName.get(name)?.title ??
  name.replace(
    /(^|-)(\w)/g,
    (_, dash, letter) => `${dash && " "}${letter.toUpperCase()}`,
  );

const GROUPS: Record<ChangeType, string> = {
  breaking: "Needs a change in your code",
  added: "New options",
  changed: "Updated",
  fixed: "Fixed",
};

const ChangeEntry = ({ change }: { change: Change }) => (
  <li className="border-t border-line py-4 first:border-t-0 first:pt-0">
    <h4 className="text-[17px] leading-6 tracking-[-0.01em]">
      <Text>{change.title}</Text>
    </h4>
    {change.details && (
      <p className="mt-1 text-[15px] leading-relaxed text-muted">
        <Text>{change.details}</Text>
      </p>
    )}
    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {Object.entries(change.components).map(([name, version]) => {
        const page = byName.get(name)?.page;
        return (
          <span key={name} className="text-muted">
            {page ? (
              <Link href={page} className="text-ink hover:text-blue">
                {titleOf(name)}
              </Link>
            ) : (
              titleOf(name)
            )}{" "}
            <span className="font-mono text-xs">{version}</span>
          </span>
        );
      })}
    </p>
    {change.action && (
      <details className="mt-2 text-[15px]">
        <summary className="w-fit cursor-pointer text-sm text-muted transition-colors hover:text-ink">
          What to do
        </summary>
        <p className="mt-2 border-l-2 border-ink pl-4 leading-relaxed">
          <Text>{change.action}</Text>
        </p>
      </details>
    )}
  </li>
);

/** Components that were already in the library before a release. */
const existedBefore = (release: Release) =>
  new Set(
    releases
      .slice(releases.indexOf(release) + 1)
      .flatMap((earlier) =>
        earlier.changes.flatMap((change) => Object.keys(change.components)),
      ),
  );

/** What a release changed in the components, and the components it added. The tokens are left to the agent files. */
const ReleaseSummary = ({ release }: { release: Release }) => {
  const existing = existedBefore(release);
  const isNew = (change: Change) =>
    !change.renamedFrom &&
    Object.keys(change.components).every((name) => !existing.has(name));

  const entries = release.changes.filter((change) => !change.components.tokens);
  const added = entries.filter(isNew);
  const changed = entries.filter((change) => !isNew(change));

  const empty = (text: string) => (
    <p className="text-[15px] text-muted">{text}</p>
  );

  return (
    <>
      <p className="mb-5 max-w-2xl text-lg leading-relaxed">
        {release.summary}
      </p>
      <Tabs
        id={`v${release.version}`}
        label={`Changes in ${release.version}`}
        defaultTab={changed.length ? "changes" : "new"}
        tabs={[
          {
            id: "changes",
            label: "Changes",
            content: changed.length
              ? CHANGE_TYPES.map((type) => {
                  const group = changed.filter(
                    (change) => change.type === type,
                  );
                  if (!group.length) return null;
                  return (
                    <section
                      key={type}
                      className="grid gap-x-8 gap-y-3 border-b border-line pb-2 pt-5 first:pt-2 md:grid-cols-[150px_minmax(0,1fr)]"
                    >
                      <h3 className="text-sm leading-6 text-muted">
                        {GROUPS[type]}
                      </h3>
                      <ul className="max-w-2xl">
                        {group.map((change) => (
                          <ChangeEntry key={change.title} change={change} />
                        ))}
                      </ul>
                    </section>
                  );
                })
              : empty("No existing components changed in this version."),
          },
          {
            id: "new",
            label: "New",
            content: added.length ? (
              <ul className="max-w-2xl pt-2">
                {added.map((change) => (
                  <ChangeEntry key={change.title} change={change} />
                ))}
              </ul>
            ) : (
              empty("No components were added in this version.")
            ),
          },
        ]}
      />
    </>
  );
};

export default function ChangesPage() {
  return (
    <article className="pb-24 pt-8 lg:pt-10">
      <p className="eyebrow">Guide · Release {latestRelease.version}</p>
      <h1 className="mt-3 text-[clamp(2.75rem,6vw,4.25rem)] leading-[1.02] tracking-[-0.045em]">
        Changes
      </h1>
      <p className="mt-4 max-w-2xl text-lg font-light leading-relaxed text-muted sm:text-xl">
        What changed in the components, version by version.
      </p>

      <section aria-label="Changes by version" className="mt-10">
        <VersionPicker
          versions={releases.map((release) => ({
            version: release.version,
            date: formatDate(release.date),
            content: <ReleaseSummary release={release} />,
          }))}
        />
      </section>

      <div className="mt-16 grid gap-6 rounded-lg bg-night p-6 text-night-ink sm:p-7 xl:grid-cols-2 xl:gap-10">
        <div className="min-w-0">
          <p className="eyebrow !text-night-muted">For agents</p>
          <p className="mt-4 text-2xl leading-tight tracking-[-0.03em] sm:text-[1.75rem]">
            Give your agent one address.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-night-muted">
            It has every change and the steps to update a project, so an agent
            doesn&apos;t need the rest of the documentation.
          </p>
          <div className="mt-5 flex items-center justify-between gap-2 rounded-md border border-night-line pl-4 pr-1">
            <code className="overflow-x-auto whitespace-nowrap py-3 font-mono text-[13px]">
              {changesMarkdownUrl}
            </code>
            <CopyButton value={changesMarkdownUrl} className="shrink-0" />
          </div>
        </div>
        <ul className="min-w-0 self-end border-t border-night-line text-sm">
          {FILES.map((file) => (
            <li key={file.href} className="border-b border-night-line">
              <a
                href={`${basePath}${file.href}`}
                className="group flex items-center justify-between gap-4 py-3"
              >
                <span className="font-mono text-[13px] group-hover:underline">
                  {file.title}
                </span>
                <span className="flex items-center gap-2 text-night-muted">
                  {file.text}
                  <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <DocumentationSection id="update" title="Update a project">
        <ol className="max-w-3xl">
          {UPDATE_STEPS.map((step, i) => (
            <li
              key={step.title}
              className="grid grid-cols-[28px_minmax(0,1fr)] border-t border-line py-5 first:border-t-0 first:pt-0"
            >
              <span className="font-mono text-xs leading-6 text-muted">
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-[17px] leading-6 tracking-[-0.01em]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
                  <Text>{step.text}</Text>
                </p>
                {"command" in step && (
                  <div className="mt-4">
                    <CodeBlock lang="bash" code={step.command} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </DocumentationSection>

      <DocumentationSection id="agent-rule" title="Make it a habit">
        <p className="mb-5 max-w-2xl text-[15px] leading-relaxed text-muted">
          <Text>
            Add this to the `AGENTS.md` or `CLAUDE.md` of your project. Agents
            will then check here before they touch a KAI component.
          </Text>
        </p>
        <div className="max-w-3xl [&_code]:whitespace-pre-wrap [&_pre]:whitespace-pre-wrap">
          <CodeBlock lang="md" title="AGENTS.md" code={AGENT_RULE} />
        </div>
      </DocumentationSection>

      <DocumentationSection
        id="versions"
        title={`Current versions (${componentVersions.length})`}
      >
        <table className="w-full max-w-3xl text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="py-2 pr-4 font-normal">Component</th>
              <th className="py-2 pr-4 font-normal">Version</th>
              <th className="py-2 font-normal">Last changed in</th>
            </tr>
          </thead>
          <tbody>
            {componentVersions.map((c) => (
              <tr key={c.name} className="border-b border-line">
                <td className="py-2.5 pr-4">
                  {c.page ? (
                    <Link href={c.page} className="hover:text-blue">
                      {c.title}
                    </Link>
                  ) : (
                    c.title
                  )}
                </td>
                <td className="py-2.5 pr-4 font-mono text-[13px]">
                  {c.version}
                </td>
                <td className="py-2.5 font-mono text-[13px]">
                  <a
                    href={`#v${c.release}`}
                    className="text-muted hover:text-blue"
                  >
                    {c.release}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DocumentationSection>
    </article>
  );
}
