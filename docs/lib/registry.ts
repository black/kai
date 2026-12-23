import "server-only";

import fs from "node:fs";
import path from "node:path";
import {
  readAnatomy,
  readExampleText,
  type TextProp,
  type VariantProp,
} from "./anatomy";

/**
 * Everything the docs site shows is derived from the shadcn registry
 * (`../registry.json`) plus the files on disk. To document a new component:
 *
 *   1. Add an item to `registry.json` (name, title, description, files) with
 *      `categories: ["atom" | "molecule" | "organism", "mobile" | "web"...]`. Pages are
 *      grouped and ordered by level, then by their order in the registry. The
 *      platform tags (mobile, web or both) drive the header's All / Mobile / Web switch.
 *   2. Put the component at the item's `target` path (e.g. components/kai/foo.tsx).
 *   3. Add `examples/<name>.tsx` with a default-exported demo. It is rendered
 *      as the live preview and its source is shown as the "Usage" snippet.
 *
 * The "Anatomy" section (variants, used components, sub-components) is read
 * from the component source by lib/anatomy.ts.
 */

const DOCS_ROOT = process.cwd();
const REGISTRY_PATH = path.join(DOCS_ROOT, "..", "registry.json");
const EXAMPLES_DIR = path.join(DOCS_ROOT, "examples");

interface RegistryFile {
  path: string;
  type: string;
  target?: string;
}

interface RegistryItem {
  name: string;
  type: string;
  title?: string;
  description?: string;
  categories?: string[];
  registryDependencies?: string[];
  files?: RegistryFile[];
}

interface Registry {
  name: string;
  homepage?: string;
  items: RegistryItem[];
}

/** Atomic design levels, in the order the sidebar shows them. */
export const CATEGORIES = [
  { id: "atom", title: "Atom", plural: "Atoms" },
  { id: "molecule", title: "Molecule", plural: "Molecules" },
  { id: "organism", title: "Organism", plural: "Organisms" },
] as const;

const OTHER = { id: "other", title: "Component", plural: "Other" } as const;

export type Category = (typeof CATEGORIES)[number] | typeof OTHER;

/** Kinds of app a component is made for, also set in `categories`. Untagged means both. */
export const PLATFORMS = ["mobile", "web"] as const;
export type Platform = (typeof PLATFORMS)[number];

function platformsOf(item: RegistryItem): Platform[] {
  const tagged = PLATFORMS.filter((p) => item.categories?.includes(p));
  return tagged.length ? tagged : [...PLATFORMS];
}

function categoryOf(item: RegistryItem): Category {
  return CATEGORIES.find((c) => item.categories?.includes(c.id)) ?? OTHER;
}

export interface ComponentDoc {
  name: string;
  title: string;
  category: Category;
  /** Kinds of app the component is for: mobile, web or both. */
  platforms: Platform[];
  description: string;
  installCommand: string;
  /** Source of the example file, shown as the usage snippet. */
  usage: string | null;
  /** Source of each component file, as installed into the user's project. */
  sources: { path: string; code: string }[];
  anatomy: ComponentAnatomy;
}

export interface ComponentRef {
  name: string;
  title: string;
}

export interface ComponentAnatomy {
  /** The default-exported component and the file it lives in. */
  main: { name: string; path: string } | null;
  /** Props with a fixed set of values: unions of literals and booleans. */
  variants: VariantProp[];
  /** Props that take text, editable in the preview. */
  textProps: TextProp[];
  /** Text the example passes, by prop name; the preview starts from it. */
  exampleText: Record<string, string>;
  /** Library components this one renders. */
  uses: ComponentRef[];
  /** Library components that render this one. */
  usedBy: ComponentRef[];
  /** Components declared in the file besides the main one. */
  internalComponents: string[];
  /** Extra files installed with the component, such as icons. */
  files: { path: string; kind: string }[];
}

function readIfExists(file: string): string | null {
  return fs.existsSync(file)
    ? fs.readFileSync(file, "utf-8").replace(/\r\n/g, "\n")
    : null;
}

// Read once at module scope: the registry doesn't change between requests,
// so it becomes part of the static shell.
const registry: Registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf-8"));

const fileKind = (file: string) => {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".svg" || ext === ".png" || ext === ".jpg") return "Image";
  if (ext === ".tsx") return "Component";
  return "Module";
};

const rank = (item: RegistryItem) => {
  const i = CATEGORIES.findIndex((c) => c.id === categoryOf(item).id);
  return i === -1 ? CATEGORIES.length : i;
};

// Stable sort: grouped by category, registry order within a group.
// Only components get a page; the `tokens` theme item is documented under Foundations.
const items = registry.items
  .filter((item) => item.type === "registry:component")
  .sort((a, b) => rank(a) - rank(b));

const docs: ComponentDoc[] = items.map((item) => ({
  name: item.name,
  category: categoryOf(item),
  platforms: platformsOf(item),
  title: item.title ?? item.name,
  description: item.description ?? "",
  installCommand: `npx shadcn@latest add @kai/${item.name}`,
  usage: readIfExists(
    path.join(/*turbopackIgnore: true*/ EXAMPLES_DIR, `${item.name}.tsx`),
  ),
  sources: (item.files ?? []).flatMap((file) => {
    // Assets such as icons (registry:file) are installed but not shown as source.
    if (file.type === "registry:file") return [];
    const displayPath = file.target ?? file.path;
    // Prefer the copy that lives in the docs app (at its install target),
    // fall back to the path relative to the registry root.
    const code =
      (file.target &&
        readIfExists(
          path.join(/*turbopackIgnore: true*/ DOCS_ROOT, file.target),
        )) ||
      readIfExists(
        path.join(/*turbopackIgnore: true*/ DOCS_ROOT, "..", file.path),
      );
    return code ? [{ path: displayPath, code }] : [];
  }),
  anatomy: {
    main: null,
    variants: [],
    textProps: [],
    exampleText: {},
    uses: [],
    usedBy: [],
    internalComponents: [],
    files: [],
  },
}));

// Second pass: anatomy needs every doc to resolve which components use which.
const titleOf = (name: string): ComponentRef | null => {
  const doc = docs.find((d) => d.name === name);
  return doc ? { name: doc.name, title: doc.title } : null;
};

const usesByName = new Map<string, string[]>();

for (const [i, doc] of docs.entries()) {
  const item = items[i];
  const main =
    doc.sources.find((s) => s.path.endsWith(".tsx")) ?? doc.sources[0];
  const read = main ? readAnatomy(main.code, main.path) : null;

  const uses = new Set<string>();
  for (const spec of read?.componentImports ?? [])
    uses.add(path.basename(spec));
  for (const dep of item.registryDependencies ?? []) {
    if (dep.startsWith("@kai/")) uses.add(dep.slice("@kai/".length));
  }
  uses.delete(doc.name);
  usesByName.set(doc.name, [...uses]);

  doc.anatomy = {
    main: read?.main && main ? { name: read.main, path: main.path } : null,
    variants: read?.variants ?? [],
    textProps: read?.textProps ?? [],
    exampleText: doc.usage
      ? Object.fromEntries(readExampleText(doc.usage))
      : {},
    uses: [...uses].flatMap((name) => titleOf(name) ?? []),
    usedBy: [],
    internalComponents: [
      ...(read?.internalComponents ?? []),
      // Further component files of the item, besides the main one.
      ...doc.sources
        .filter((s) => s !== main && s.path.endsWith(".tsx"))
        .map((s) => path.basename(s.path, ".tsx")),
    ],
    files: (item.files ?? [])
      .filter((file) => file.type === "registry:file")
      .map((file) => ({
        path: file.target ?? file.path,
        kind: fileKind(file.target ?? file.path),
      })),
  };
}

for (const doc of docs) {
  doc.anatomy.usedBy = docs
    .filter((other) => usesByName.get(other.name)?.includes(doc.name))
    .map((other) => ({ name: other.name, title: other.title }));
}

// Public URL template of the registry, e.g. https://…/r/{name}.json
const componentsJson = JSON.parse(
  fs.readFileSync(path.join(DOCS_ROOT, "components.json"), "utf-8"),
);
const kaiRegistry = componentsJson.registries?.["@kai"];
const registryUrlTemplate: string | undefined =
  typeof kaiRegistry === "string" ? kaiRegistry : kaiRegistry?.url;

export function getRegistryUrlTemplate(): string | undefined {
  return registryUrlTemplate;
}

export function getRegistryItemUrl(name: string): string | undefined {
  return registryUrlTemplate?.replace("{name}", name);
}

export const registryInfo = {
  name: registry.name,
  homepage: registry.homepage,
};

export function getComponentDocs(): ComponentDoc[] {
  return docs;
}

export function getComponentDoc(name: string): ComponentDoc | undefined {
  return docs.find((doc) => doc.name === name);
}
