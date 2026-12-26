// Publishes the components: writes ../r/<name>.json, the files the shadcn CLI installs, from
// ../registry.json, the component sources and the versions in lib/changes.json. It also puts
// each component's version on the last line of its source, so an installed copy says which
// version it is. (The shadcn CLI drops a comment on the first line.) Run `npm run registry` after changing a component.
//
// `--check` writes nothing and fails if something is out of date. `npm run build` runs it first.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const check = process.argv.includes("--check");
const DOCS = new URL("../", import.meta.url);
const ROOT = new URL("../../", import.meta.url);

const readText = (url) =>
  fs.existsSync(url)
    ? fs.readFileSync(url, "utf8").replace(/\r\n/g, "\n")
    : null;
const readJson = (url) => JSON.parse(readText(url));

const registry = readJson(new URL("registry.json", ROOT));
const { releases } = readJson(new URL("lib/changes.json", DOCS));
const problems = [];

// Releases are newest first, so the first version found for a component is its current one.
const versions = new Map();
const renamed = new Set();
for (const release of releases) {
  for (const change of release.changes) {
    if (change.renamedFrom) renamed.add(change.renamedFrom);
    for (const [name, version] of Object.entries(change.components)) {
      if (!versions.has(name)) versions.set(name, version);
    }
  }
}

const names = new Set(registry.items.map((item) => item.name));
for (const [name, version] of versions) {
  if (!names.has(name) && !renamed.has(name) && version !== "removed")
    problems.push(
      `lib/changes.json names "${name}", which is not in registry.json.`,
    );
}

const STAMP = /\n+\/\/ @kai\/\S+ \S+\n*$/;
const unstamp = (source) => `${source.replace(STAMP, "").trimEnd()}\n`;
const unstamped = (item) =>
  JSON.stringify([
    item.cssVars,
    (item.files ?? []).map((f) => f.content && unstamp(f.content)),
  ]);

/** The item as last committed, or null when it is new or git is not available. */
function committed(name) {
  try {
    return JSON.parse(
      execFileSync("git", ["show", `HEAD:r/${name}.json`], {
        cwd: ROOT,
        encoding: "utf8",
        maxBuffer: 1 << 26,
        stdio: ["ignore", "pipe", "ignore"],
      }),
    );
  } catch {
    return null;
  }
}

const writes = [];

for (const item of registry.items) {
  const { name } = item;
  const version = versions.get(name);
  if (!version) {
    problems.push(`${name} has no entry in lib/changes.json.`);
    continue;
  }

  const files = item.files?.map((file, i) => {
    const url = new URL(file.target ?? file.path, DOCS);
    const source = readText(url);
    if (source === null) {
      problems.push(`${name}: ${file.target ?? file.path} is missing.`);
      return file;
    }
    // Only the component itself carries the version, not the files installed with it.
    const content =
      i === 0 ? `${unstamp(source)}\n// @kai/${name} ${version}\n` : source;
    if (content !== source) writes.push([url, content]);
    return { ...file, content };
  });

  const published = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    title: item.title,
    description: item.description,
    type: item.type,
    categories: item.categories,
    dependencies: item.dependencies,
    registryDependencies: item.registryDependencies,
    cssVars: item.cssVars,
    files,
    meta: { version, ...item.meta },
  };

  const before = committed(name);
  if (
    before?.meta?.version === version &&
    unstamped(before) !== unstamped(published)
  )
    problems.push(
      `${name} changed but is still ${version}. Add the change and a new version to lib/changes.json.`,
    );

  const url = new URL(`r/${name}.json`, ROOT);
  const text = `${JSON.stringify(published, null, 2)}\n`;
  if (text !== readText(url)) writes.push([url, text]);
}

for (const file of fs.readdirSync(new URL("r/", ROOT))) {
  if (!names.has(file.replace(/\.json$/, "")))
    problems.push(`r/${file} has no item in registry.json.`);
}

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join("\n"));
  process.exit(1);
}

if (check && writes.length) {
  console.error(
    `✗ The published components are out of date. Run \`npm run registry\`. Affected:\n${writes
      .map(([url]) => `  ${decodeURI(url.href.slice(ROOT.href.length))}`)
      .join("\n")}`,
  );
  process.exit(1);
}

for (const [url, text] of writes) fs.writeFileSync(url, text);
console.log(
  check
    ? `${registry.items.length} registry items are up to date.`
    : `Wrote ${writes.length} files for ${registry.items.length} registry items.`,
);
