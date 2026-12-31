// Prints the newest release in lib/changes.json as the text of its GitHub release.
// The deploy workflow runs it: node scripts/release-notes.mjs

import { readFile } from "node:fs/promises";

const HEADINGS = {
  breaking: "Breaking changes",
  added: "Added",
  changed: "Changed",
  fixed: "Fixed",
};

const file = new URL("../lib/changes.json", import.meta.url);
const [release] = JSON.parse(await readFile(file, "utf8")).releases;

const entry = ({ title, components, renamedFrom, details, action }) => {
  const names = Object.entries(components)
    .map(([name, version]) => `\`${name}\` ${version}`)
    .join(", ");
  return [
    `- **${title}** · ${names}${renamedFrom ? ` (was \`${renamedFrom}\`)` : ""}`,
    details,
    action && `**Action:** ${action}`,
  ]
    .filter(Boolean)
    .join("\\\n  ");
};

const sections = Object.entries(HEADINGS).flatMap(([type, heading]) => {
  const changes = release.changes.filter((change) => change.type === type);
  return changes.length
    ? [`## ${heading}\n\n${changes.map(entry).join("\n")}`]
    : [];
});

console.log(
  [
    release.summary,
    ...sections,
    "[How to update a project](https://black.github.io/kai/changes/)",
  ].join("\n\n"),
);
