"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ChevronRight,
  Home,
  MoreHoriz,
} from "@nine-thirty-five/material-symbols-react/outlined/300";

export interface BreadcrumbCrumb {
  label: string;
  /** Link target. The last crumb is the current page and is never a link. */
  href?: string;
  onClick?: () => void;
  /** Show a leading icon: the Figma home icon, or your own 16px icon. */
  showIcon?: boolean;
  icon?: ReactNode;
}

interface Props {
  /**
   * The path from the root to the current page (last). With more than four, the middle ones
   * fold into an ellipsis that opens a menu of them; the first and the last two stay.
   */
  items: BreadcrumbCrumb[];
  ariaLabel?: string;
  /** Accessible name of the button that shows the collapsed pages. */
  moreLabel?: string;
}

/* The longest path shown in full. */
const MAX_SHOWN = 4;

const Breadcrumb = (props: Props) => {
  /* Extract properties */
  const {
    items,
    ariaLabel = "Breadcrumb",
    moreLabel = "Show hidden pages",
  } = props;

  /* Business logic */
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLLIElement>(null);

  // Close the ellipsis menu on an outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const fold = items.length > MAX_SHOWN;
  const hidden = fold ? items.slice(1, -2) : [];
  const shown: (BreadcrumbCrumb | "ellipsis")[] = fold
    ? [items[0], "ellipsis", ...items.slice(-2)]
    : items;

  const text = "text-sm leading-5 tracking-[0.4px] whitespace-nowrap";
  const focus =
    "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring)";

  const sep = (
    <li
      role="presentation"
      aria-hidden
      className="flex items-center justify-center text-(--muted-foreground)"
    >
      <ChevronRight className="block size-4 shrink-0" />
    </li>
  );

  return (
    <>
      <nav aria-label={ariaLabel}>
        <ol className="flex flex-wrap items-center gap-2">
          {shown.map((crumb, i) => {
            const last = i === shown.length - 1;
            if (crumb === "ellipsis") {
              return (
                <Fragment key="ellipsis">
                  <li ref={menuRef} className="relative flex">
                    <button
                      type="button"
                      aria-label={moreLabel}
                      aria-haspopup="menu"
                      aria-expanded={open}
                      onClick={() => setOpen(!open)}
                      className={`flex size-5 cursor-pointer items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) ${
                        open
                          ? "bg-(--accent) text-(--foreground)"
                          : "text-(--muted-foreground) hover:bg-(--accent) hover:text-(--foreground)"
                      }`}
                    >
                      <MoreHoriz className="block size-4 shrink-0" />
                    </button>
                    {open && (
                      <ul
                        role="menu"
                        className="absolute top-full left-0 z-20 mt-1 flex w-max min-w-[170px] flex-col overflow-clip rounded-md border border-(--border) bg-(--popover) p-1 shadow-md"
                      >
                        {hidden.map((h) => (
                          <li key={h.label} role="none">
                            <a
                              role="menuitem"
                              href={h.href}
                              onClick={() => {
                                h.onClick?.();
                                setOpen(false);
                              }}
                              className={`flex cursor-pointer rounded-md px-2 py-1.5 text-(--foreground) hover:bg-(--accent) focus-visible:bg-(--accent) focus-visible:outline-none ${text}`}
                            >
                              {h.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                  {sep}
                </Fragment>
              );
            }
            const icon = crumb.showIcon
              ? (crumb.icon ?? <Home className="block size-4 shrink-0" />)
              : null;
            return (
              <Fragment key={`${i}-${crumb.label}`}>
                <li className="flex items-center">
                  {last ? (
                    <span
                      aria-current="page"
                      className={`flex items-center gap-1 font-medium text-(--foreground) ${text}`}
                    >
                      {icon}
                      {crumb.label}
                    </span>
                  ) : (
                    <a
                      href={crumb.href}
                      onClick={crumb.onClick}
                      className={`flex cursor-pointer items-center gap-1 text-(--muted-foreground) hover:text-(--foreground) ${text} ${focus}`}
                    >
                      {icon}
                      {crumb.label}
                    </a>
                  )}
                </li>
                {!last && sep}
              </Fragment>
            );
          })}
        </ol>
      </nav>
    </>
  );
};

export default Breadcrumb;

// @kai/breadcrumb 1.0.1
