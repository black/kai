"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import type { Home } from "@nine-thirty-five/material-symbols-react/outlined/300";
import CopyButton from "@/components/ui/CopyButton";
import type { SymbolEntry } from "@/lib/symbols";

interface Props {
  /** Import path of the outlined set; the filled set is under `/filled`. */
  importPath: string;
  total: number;
}

type Drawings = Record<string, typeof Home>;

const PAGE = 240;
const SIZES = [16, 20, 24, 40] as const;

/** Lower is better; null when a search word matches nothing. */
const score = (entry: SymbolEntry, words: string[]) => {
  let sum = 0;
  for (const word of words) {
    if (entry.n === word) sum += 0;
    else if (entry.n.startsWith(word)) sum += 1;
    else if (entry.n.includes(word)) sum += 2;
    else if (entry.t.includes(word)) sum += 5;
    else return null;
  }
  return sum;
};

const segment = (on: boolean) =>
  `h-7 cursor-pointer rounded px-2.5 text-xs transition-colors ${on ? "bg-blue text-paper" : "text-muted hover:text-ink"}`;

/**
 * Search and preview every Material Symbol. The names come from data.json and
 * the drawings from their own chunk, both loaded only on this page. The controls use
 * the site's own icons: importing a symbol here would pull the whole set into the page.
 */
const SymbolsBrowser = (props: Props) => {
  /* Extract properties */
  const { importPath, total } = props;

  /* Business logic */
  const [entries, setEntries] = useState<SymbolEntry[] | null>(null);
  const [outlined, setOutlined] = useState<Drawings | null>(null);
  const [filledSet, setFilledSet] = useState<Drawings | null>(null);
  const [failed, setFailed] = useState(false);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [filled, setFilled] = useState(false);
  const [size, setSize] = useState<(typeof SIZES)[number]>(24);
  const [limit, setLimit] = useState(PAGE);
  const [selected, setSelected] = useState<SymbolEntry | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("data.json").then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<SymbolEntry[]>;
      }),
      import("@nine-thirty-five/material-symbols-react/outlined/300"),
    ])
      .then(([list, drawings]) => {
        setEntries(list);
        setOutlined(drawings as unknown as Drawings);
      })
      .catch(() => setFailed(true));
  }, []);

  const chooseFilled = (next: boolean) => {
    setFilled(next);
    if (next && !filledSet) {
      import("@nine-thirty-five/material-symbols-react/outlined/300/filled")
        .then((drawings) => setFilledSet(drawings as unknown as Drawings))
        .catch(() => setFailed(true));
    }
  };

  const categories = useMemo(
    () => [...new Set((entries ?? []).flatMap((e) => e.g))].sort(),
    [entries],
  );

  const search = useDeferredValue(query);
  const results = useMemo(() => {
    const words = search
      .toLowerCase()
      .split(/[\s_-]+/)
      .filter(Boolean);
    return (entries ?? [])
      .filter((e) => !category || e.g.includes(category))
      .map((entry) => ({ entry, rank: score(entry, words) }))
      .filter((r): r is { entry: SymbolEntry; rank: number } => r.rank !== null)
      .sort((a, b) => a.rank - b.rank)
      .map((r) => r.entry);
  }, [entries, category, search]);

  const drawings = filled ? filledSet : outlined;
  const Selected = selected && drawings?.[selected.c];
  const importLine =
    selected &&
    `import { ${selected.c} } from "${importPath}${filled ? "/filled" : ""}";`;
  const usageLine = selected && `<${selected.c} className="size-6" />`;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-60">
          <span className="sr-only">Search symbols</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE);
            }}
            placeholder={`Search ${total.toLocaleString("en-US")} symbols`}
            className="h-10 w-full rounded-md border border-line bg-card pr-3 pl-10 text-sm text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-blue"
          />
        </label>
        <label className="relative">
          <span className="sr-only">Category</span>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setLimit(PAGE);
            }}
            className="h-10 max-w-52 cursor-pointer appearance-none rounded-md border border-line bg-card pr-9 pl-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-blue"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted"
          />
        </label>
        <div
          role="group"
          aria-label="Style"
          className="flex rounded-md border border-line bg-card p-1"
        >
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={filled === value}
              onClick={() => chooseFilled(value)}
              className={segment(filled === value)}
            >
              {value ? "Filled" : "Outlined"}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label="Size in pixels"
          className="flex rounded-md border border-line bg-card p-1"
        >
          {SIZES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={size === value}
              onClick={() => setSize(value)}
              className={segment(size === value)}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="mt-4 font-mono text-xs text-muted">
        {failed
          ? "The symbols couldn't be loaded. Reload the page to try again."
          : !entries || !drawings
            ? "Loading symbols…"
            : `${results.length.toLocaleString("en-US")} ${results.length === 1 ? "symbol" : "symbols"}`}
      </p>

      <div className="md:flex md:items-start md:gap-6">
        <div className="min-w-0 flex-1">
          {entries && drawings && (
            <>
              <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2">
                {results.slice(0, limit).map((entry) => {
                  const Drawing = drawings[entry.c];
                  const on = selected?.n === entry.n;
                  return (
                    <li key={entry.n}>
                      <button
                        type="button"
                        title={entry.n}
                        aria-pressed={on}
                        onClick={() => setSelected(on ? null : entry)}
                        className={`flex h-26 w-full cursor-pointer flex-col items-center justify-between rounded-md border px-2 pt-4 pb-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-blue ${
                          on
                            ? "border-blue bg-blue-soft"
                            : "border-line bg-card hover:border-ink"
                        }`}
                      >
                        <span className="flex h-10 items-center">
                          {Drawing && <Drawing size={size} />}
                        </span>
                        <span className="w-full truncate text-center font-mono text-[11px] text-muted">
                          {entry.n}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {results.length === 0 && (
                <p className="mt-6 text-muted">
                  No symbols match. Try another word, or all categories.
                </p>
              )}
              {results.length > limit && (
                <button
                  type="button"
                  onClick={() => setLimit(limit + PAGE)}
                  className="mt-6 h-10 w-full cursor-pointer rounded-md border border-line text-sm transition-colors hover:border-ink"
                >
                  Show more ({(results.length - limit).toLocaleString("en-US")}{" "}
                  left)
                </button>
              )}
            </>
          )}
        </div>

        {/* Details: a panel right of the grid on wide screens, a bar at the bottom on small ones.
            The panel keeps its place while empty, so the grid doesn't move on the first click. */}
        {selected && importLine && usageLine ? (
          <section
            aria-label={`${selected.n} details`}
            className="sticky bottom-4 z-10 mt-6 flex items-center gap-4 rounded-lg border border-line bg-card p-4 shadow-lg md:top-38 lg:top-24 md:bottom-auto md:mt-3 md:w-72 md:shrink-0 md:flex-col md:items-stretch md:shadow-none"
          >
            <span className="flex size-16 shrink-0 items-center justify-center rounded-md bg-paper md:aspect-square md:size-auto md:w-full">
              {Selected && <Selected className="size-10 md:size-48" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate pr-8 text-lg tracking-[-0.02em] md:pr-0 md:whitespace-normal md:wrap-anywhere">
                {selected.n}
              </p>
              <p className="truncate font-mono text-xs text-muted md:mb-3">
                {selected.g.join(", ")}
              </p>
              {[importLine, usageLine].map((line) => (
                <div
                  key={line}
                  className="flex items-center gap-1 md:items-start md:border-t md:border-line md:py-2"
                >
                  <code className="min-w-0 flex-1 overflow-x-auto font-mono text-[12px] whitespace-nowrap [scrollbar-width:none] md:py-1.5 md:whitespace-normal md:wrap-anywhere">
                    {line}
                  </code>
                  <CopyButton value={line} className="shrink-0" />
                </div>
              ))}
            </div>
            <button
              type="button"
              aria-label="Close details"
              onClick={() => setSelected(null)}
              className="absolute top-2 right-2 flex size-8 cursor-pointer items-center justify-center rounded-md text-muted hover:text-ink md:top-5 md:right-5"
            >
              <X size={16} aria-hidden />
            </button>
          </section>
        ) : (
          <div className="sticky top-38 lg:top-24 mt-3 hidden aspect-square w-72 shrink-0 items-center justify-center rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted md:flex">
            Select a symbol to see it large.
          </div>
        )}
      </div>
    </>
  );
};

export default SymbolsBrowser;
