import "server-only";

import data from "./changes.json";
import {
  getAllComponentDocs,
  getRegistryItemUrl,
  getRegistryUrlTemplate,
} from "./registry";

/**
 * Versions and changes, from lib/changes.json. The Changes page, changes.md, changes.json and
 * llms.txt all come from this file, so people and agents read the same thing.
 * `npm run registry` writes the same versions into the published components.
 */

/** In the order a release lists them. */
export const CHANGE_TYPES = ["breaking", "added", "changed", "fixed"] as const;
export type ChangeType = (typeof CHANGE_TYPES)[number];

export interface Change {
  type: ChangeType;
  /** The version each component got with this change, or "removed" when it left the library. */
  components: Record<string, string>;
  /** Earlier name of the component, when the change renames it. */
  renamedFrom?: string;
  title: string;
  details?: string;
  /** What to do in a project that uses the component. Without one, updating the file is enough. */
  action?: string;
}

export interface Release {
  version: string;
  date: string;
  summary: string;
  changes: Change[];
}

/** Newest first, each with its breaking changes first. */
export const releases: Release[] = (data.releases as Release[]).map(
  (release) => ({
    ...release,
    changes: CHANGE_TYPES.flatMap((type) =>
      release.changes.filter((change) => change.type === type),
    ),
  }),
);

export const latestRelease = releases[0];

export interface ComponentVersion {
  name: string;
  title: string;
  description: string;
  version: string;
  /** Library release that last changed it. */
  release: string;
  /** Address on this site, or null for the tokens. */
  page: string | null;
}

function versionOf(name: string) {
  for (const release of releases) {
    for (const change of release.changes) {
      const version = change.components[name];
      if (version) return { version, release: release.version };
    }
  }
  throw new Error(`lib/changes.json has no version for "${name}".`);
}

/** Every installable item with its current version: the tokens, then the components. */
export const componentVersions: ComponentVersion[] = [
  {
    name: "tokens",
    title: "Tokens",
    description: "The colour tokens every component uses, in light and dark.",
    page: "/foundations/colors",
    ...versionOf("tokens"),
  },
  ...getAllComponentDocs().map((doc) => ({
    name: doc.name,
    title: doc.title,
    description: doc.description,
    page: `/components/${doc.parent ?? doc.name}`,
    ...versionOf(doc.name),
  })),
];

export function getComponentVersion(name: string): string {
  return versionOf(name).version;
}

/** Public address of the docs. The registry is served next to them, at /r. */
export const siteUrl = (getRegistryUrlTemplate() ?? "").replace(
  /\/r\/\{name\}\.json$/,
  "",
);

export const changesMarkdownUrl = `${siteUrl}/changes.md`;

/** How an agent brings a project up to date. Also the steps on the Changes page. */
export const UPDATE_STEPS = [
  {
    title: "Find the installed versions",
    text: "The last line of each installed component is its version, e.g. `// @kai/button 2.2.0`. A file without that line was installed before release 0.4.0.",
    command: 'grep -r "// @kai/" components/kai',
  },
  {
    title: "Compare them with the current versions",
    text: "Skip every component whose version matches the list of current versions. For the others, read only the entries that name them and have a newer version than the installed one. For a file without a version, go through every entry that names it and skip what the project already does. A component that is missing from the list was renamed or removed: find the newest entry that gives its name.",
  },
  {
    title: "Look at the difference before you overwrite",
    text: "This writes nothing, and includes the KAI components it uses. The project owns its copies, so if the difference includes edits made in the project, keep those edits when you update.",
    command: "npx shadcn@latest add @kai/button --diff",
  },
  {
    title: "Update the file",
    text: "This replaces the project's copy, and the copies of the KAI components it uses. The tokens have no version line and `--diff` doesn't show them, so run this for `@kai/tokens` whenever a component is out of date. It resets any token values the project changed.",
    command: "npx shadcn@latest add @kai/button --overwrite",
  },
  {
    title: "Do each entry's action, then check",
    text: "An entry with an action needs a change in the code that uses the component. Do them oldest first, then run the project's type check and build.",
  },
] as const;

/** For the AGENTS.md or CLAUDE.md of a project that uses KAI UI. */
export const AGENT_RULE = `## KAI UI

The components in \`components/kai/\` come from the KAI UI registry. The last line of each file is its version, e.g. \`// @kai/button 2.2.0\`.

- Before you update or add a KAI component, read ${changesMarkdownUrl} and follow its steps. Read only the entries for components this project uses.
- For a component's props, read its file in \`components/kai/\`, not the documentation site.
- Keep the version line when you edit a file.
`;

const itemUrl = (name: string) => getRegistryItemUrl(name) ?? "";

/** The Changes page as Markdown. */
export function changesMarkdown(): string {
  const steps = UPDATE_STEPS.map((step, i) =>
    [
      `${i + 1}. **${step.title}.** ${step.text}`,
      "command" in step ? `   \`\`\`bash\n   ${step.command}\n   \`\`\`` : "",
    ]
      .filter(Boolean)
      .join("\n\n"),
  ).join("\n\n");

  const versions = componentVersions
    .map((c) => `| ${c.name} | ${c.version} | ${c.release} |`)
    .join("\n");

  const history = releases
    .map((release) => {
      const changes = release.changes
        .map((change) => {
          const names = Object.entries(change.components)
            .map(([name, version]) => `\`${name}\` ${version}`)
            .join(", ");
          return [
            `- **${change.type}** · ${names}${change.renamedFrom ? ` (was \`${change.renamedFrom}\`)` : ""}`,
            `  ${change.title}.${change.details ? ` ${change.details}` : ""}`,
            change.action ? `  **Action:** ${change.action}` : "",
          ]
            .filter(Boolean)
            .join("\n");
        })
        .join("\n");
      return `### ${release.version} · ${release.date}\n\n${release.summary}\n\n${changes}`;
    })
    .join("\n\n");

  return `# KAI UI changes

Latest release: ${latestRelease.version} (${latestRelease.date}). The same data as JSON: ${siteUrl}/changes.json

## Update a project

${steps}

## Current versions

| Component | Version | Last changed in |
| --- | --- | --- |
${versions}

## Releases

Newest first. An entry without an action needs nothing beyond updating the file.

${history}
`;
}

/** The same as data, with the current version of every component up front. */
export function changesJson() {
  return {
    version: latestRelease.version,
    date: latestRelease.date,
    components: Object.fromEntries(
      componentVersions.map((c) => [
        c.name,
        { version: c.version, release: c.release, registry: itemUrl(c.name) },
      ]),
    ),
    releases,
  };
}

/** Index of the library for agents (llmstxt.org): where to look, and what each component is for. */
export function llmsText(): string {
  const list = componentVersions
    .map(
      (c) =>
        `- [${c.name}](${itemUrl(c.name)}): ${c.version}. ${c.description}`,
    )
    .join("\n");

  return `# KAI UI

> React components and colour tokens for mobile and web health apps, installed with the shadcn CLI. Release ${latestRelease.version}, ${latestRelease.date}.

Each link under Components is the registry item: JSON with the component's full source, including its documented props, under \`files[0].content\`. Install one with \`npx shadcn@latest add @kai/<name>\`.

## Start here

- [Getting Started](${siteUrl}/getting-started/): add the registry and the tokens to a project
- [Changes](${changesMarkdownUrl}): current versions, what changed in each release and how to update
- [Changes as JSON](${siteUrl}/changes.json): the same as data

## Components

${list}
`;
}
