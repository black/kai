"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
} from "@nine-thirty-five/material-symbols-react/outlined/300";

interface Props {
  /** Number of pages. */
  totalPages: number;
  /** Current page, from 1 (controlled). */
  page?: number;
  /** Starting page when uncontrolled. Defaults to 1. */
  defaultPage?: number;
  /** Called with the new page. */
  onPageChange?: (page: number) => void;
  /** Pages shown on each side of the current one before folding into "...". */
  siblings?: number;
  previousLabel?: string;
  nextLabel?: string;
  ariaLabel?: string;
}

const Pagination = (props: Props) => {
  /* Extract properties */
  const {
    totalPages,
    page,
    defaultPage = 1,
    onPageChange,
    siblings = 1,
    previousLabel = "Previous",
    nextLabel = "Next",
    ariaLabel = "Pagination",
  } = props;

  /* Business logic */
  const [internal, setInternal] = useState(defaultPage);
  const current = Math.min(
    Math.max(page ?? internal, 1),
    Math.max(totalPages, 1),
  );
  const go = (next: number) => {
    if (next < 1 || next > totalPages || next === current) return;
    if (page === undefined) setInternal(next);
    onPageChange?.(next);
  };

  // First and last pages, the current page with its siblings, and "..." for each gap of two or more pages.
  const pages: (number | "gap")[] = [];
  for (let p = 1; p <= totalPages; p++) {
    const near = Math.abs(p - current) <= siblings;
    if (p === 1 || p === totalPages || near) pages.push(p);
    else if (pages[pages.length - 1] !== "gap") pages.push("gap");
  }
  // A gap hiding a single page shows that page instead.
  const items = pages.map((p, i) =>
    p === "gap" &&
    typeof pages[i - 1] === "number" &&
    typeof pages[i + 1] === "number" &&
    (pages[i + 1] as number) - (pages[i - 1] as number) === 2
      ? (pages[i - 1] as number) + 1
      : p,
  );

  const text = "text-sm font-medium leading-5 tracking-[0.4px]";
  const focus =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring)";
  const step = `flex items-center gap-2 rounded text-(--foreground) whitespace-nowrap enabled:cursor-pointer enabled:hover:text-(--fg-accent-brand) disabled:text-(--fg-content-disabled) ${text} ${focus}`;

  return (
    <>
      <nav aria-label={ariaLabel}>
        <ul className="flex items-center gap-2">
          <li className="flex self-stretch">
            <button
              type="button"
              disabled={current <= 1}
              onClick={() => go(current - 1)}
              className={step}
            >
              <ChevronLeft className="block size-5 shrink-0" />
              {previousLabel}
            </button>
          </li>
          {items.map((p, i) =>
            p === "gap" ? (
              <li
                key={`gap-${i}`}
                aria-hidden
                className={`flex size-6 items-center justify-center text-(--foreground) ${text}`}
              >
                ...
              </li>
            ) : (
              <li key={p} className="flex">
                <button
                  type="button"
                  aria-label={`Page ${p}`}
                  aria-current={p === current ? "page" : undefined}
                  onClick={() => go(p)}
                  className={`flex h-6 min-w-6 cursor-pointer items-center justify-center rounded px-0.5 text-center ${text} ${focus} ${
                    p === current
                      ? "bg-(--bg-primary-subtle) text-(--fg-accent-brand)"
                      : "text-(--foreground) hover:bg-(--accent)"
                  }`}
                >
                  {p}
                </button>
              </li>
            ),
          )}
          <li className="flex self-stretch">
            <button
              type="button"
              disabled={current >= totalPages}
              onClick={() => go(current + 1)}
              className={step}
            >
              {nextLabel}
              <ChevronRight className="block size-5 shrink-0" />
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
};

export default Pagination;

// @kai/pagination 1.0.0
