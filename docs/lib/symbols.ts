import "server-only";

import fs from "node:fs";
import path from "node:path";
import manifest from "@nine-thirty-five/material-symbols-react/manifest.json";
import { getComponentDocs } from "./registry";

/**
 * The Material Symbols the design system uses: Outlined, weight 300, drawn for
 * 24px, the same as the Figma file. `/filled` has the filled versions.
 */
export const SYMBOLS_PACKAGE = "@nine-thirty-five/material-symbols-react";
export const SYMBOLS_IMPORT = `${SYMBOLS_PACKAGE}/outlined/300`;

export const symbolCount = manifest.icons.length;

/** One symbol as the browser on the Symbols page reads it, kept short because there are thousands. */
export interface SymbolEntry {
  /** Material Symbols name, e.g. "arrow_back". */
  n: string;
  /** Name to import, e.g. "ArrowBack". */
  c: string;
  /** Categories, e.g. ["UI actions"]. */
  g: string[];
  /** Search words that aren't already in the name. */
  t: string;
}

export function getSymbolIndex(): SymbolEntry[] {
  return manifest.icons.map(({ name, component, categories, tags }) => ({
    n: name,
    c: component,
    g: categories,
    t: tags.filter((tag) => !name.includes(tag)).join(" "),
  }));
}

export interface UsedSymbol {
  name: string;
  component: string;
  filled: boolean;
  usedBy: { name: string; title: string }[];
}

/** The symbols the library's components import, read from their source. */
export function getUsedSymbols(): UsedSymbol[] {
  const names = new Map(manifest.icons.map((i) => [i.component, i.name]));
  const used = new Map<string, UsedSymbol>();
  const importPattern = new RegExp(
    `import\\s*\\{([^}]*)\\}\\s*from\\s*"${SYMBOLS_IMPORT}(/filled)?"`,
    "g",
  );

  for (const doc of getComponentDocs()) {
    const file = path.join(process.cwd(), "components/kai", `${doc.name}.tsx`);
    if (!fs.existsSync(file)) continue;
    for (const match of fs.readFileSync(file, "utf8").matchAll(importPattern)) {
      const filled = Boolean(match[2]);
      for (const part of match[1]!.split(",")) {
        const component = part.trim().split(/\s+as\s+/)[0]!;
        if (!component) continue;
        const key = `${component}${filled ? "/filled" : ""}`;
        const entry = used.get(key) ?? {
          name: names.get(component) ?? component,
          component,
          filled,
          usedBy: [],
        };
        entry.usedBy.push({ name: doc.name, title: doc.title });
        used.set(key, entry);
      }
    }
  }
  return [...used.values()].sort(
    (a, b) =>
      a.name.localeCompare(b.name) || Number(a.filled) - Number(b.filled),
  );
}
