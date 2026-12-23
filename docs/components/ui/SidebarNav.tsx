"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { usePlatform } from "@/components/ui/PlatformToggle";

interface Item {
  href: string;
  title: string;
  /** Group heading, e.g. "Atoms". */
  group: string;
  /** Singular label for the current page, e.g. "Atom". */
  kind: string;
  /** Kinds of app a component is for; the header's switch hides the others. Guides have none. */
  platforms?: string[];
}

interface Props {
  /** In display order; consecutive items with the same group are listed under one heading. */
  items: Item[];
  /** "vertical" for the desktop sidebar, "menu" for the mobile picker. */
  orientation?: "vertical" | "menu";
}

interface Group {
  title: string;
  items: Item[];
}

/** The grouped list shared by the desktop sidebar and the mobile menu. */
const GroupList = ({
  groups,
  activeHref,
  onSelect,
}: {
  groups: Group[];
  activeHref: string | undefined;
  onSelect?: () => void;
}) => (
  <div className="space-y-6">
    {groups.map((group) => (
      <div key={group.title}>
        <p className="eyebrow mb-2 px-2.5">{group.title}</p>
        <ul className="space-y-0.5">
          {group.items.map((item) => {
            const active = item.href === activeHref;
            return (
              <li key={item.href} data-platforms={item.platforms?.join(" ")}>
                <Link
                  href={item.href}
                  onClick={onSelect}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-md px-2.5 py-2.5 text-[15px] leading-snug transition-colors lg:py-2 ${
                    active
                      ? "bg-night text-night-ink"
                      : "text-ink hover:bg-card"
                  }`}
                >
                  {item.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    ))}
  </div>
);

const SidebarNav = ({ items, orientation = "vertical" }: Props) => {
  const [open, setOpen] = useState(false);
  const platform = usePlatform();
  const shown = (item: Item) =>
    platform === "all" || !item.platforms || item.platforms.includes(platform);

  // Strip the trailing slash added by `trailingSlash: true`.
  const pathname = usePathname().replace(/(.)\/$/, "$1");
  const activeIndex = items.findIndex((item) => pathname === item.href);
  const active = items[activeIndex];

  // Consecutive runs of the same group.
  const groups: Group[] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last?.title === item.group) last.items.push(item);
    else groups.push({ title: item.group, items: [item] });
  }

  // While the menu is open: Escape closes it and the page behind does not scroll.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setOpen(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (orientation === "vertical") {
    return (
      <nav className="border-t border-ink pt-4">
        <GroupList groups={groups} activeHref={active?.href} />
      </nav>
    );
  }

  // Previous / next skip the components hidden by the platform switch.
  const before = items.slice(0, Math.max(activeIndex, 0)).filter(shown);
  const prev = activeIndex > 0 ? before[before.length - 1] : undefined;
  const next =
    activeIndex >= 0 ? items.slice(activeIndex + 1).find(shown) : undefined;
  const stepClass =
    "flex size-10 shrink-0 items-center justify-center rounded-md border border-line transition-colors hover:bg-card";
  const stepDisabledClass =
    "flex size-10 shrink-0 items-center justify-center rounded-md border border-line opacity-30";

  return (
    <nav aria-label="Components" className="relative">
      <div className="flex items-center gap-2 px-4 py-2 sm:px-6">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="component-menu"
          className="flex min-w-0 flex-1 items-center gap-3 rounded-md border border-line px-3 py-2 text-left transition-colors hover:bg-card"
        >
          <span className="min-w-0 flex-1">
            <span className="eyebrow block">{active?.kind ?? "Docs"}</span>
            <span className="block truncate text-[15px] leading-snug">
              {active?.title ?? "Choose a component"}
            </span>
          </span>
          <ChevronDown
            size={18}
            strokeWidth={1.5}
            className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {prev ? (
          <Link
            href={prev.href}
            aria-label={`Previous: ${prev.title}`}
            className={stepClass}
          >
            <ChevronLeft size={18} strokeWidth={1.5} />
          </Link>
        ) : (
          <span aria-hidden className={stepDisabledClass}>
            <ChevronLeft size={18} strokeWidth={1.5} />
          </span>
        )}
        {next ? (
          <Link
            href={next.href}
            aria-label={`Next: ${next.title}`}
            className={stepClass}
          >
            <ChevronRight size={18} strokeWidth={1.5} />
          </Link>
        ) : (
          <span aria-hidden className={stepDisabledClass}>
            <ChevronRight size={18} strokeWidth={1.5} />
          </span>
        )}
      </div>

      {open && (
        <>
          {/* Dims the page below the menu; tapping it closes the menu. */}
          <div
            aria-hidden
            onClick={() => setOpen(false)}
            className="absolute inset-x-0 top-full h-[100dvh] bg-black/30"
          />
          <div
            id="component-menu"
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-8.5rem)] overflow-y-auto border-b border-line bg-paper px-2 pb-6 pt-4 shadow-lg sm:px-4"
          >
            <GroupList
              groups={groups}
              activeHref={active?.href}
              onSelect={() => setOpen(false)}
            />
          </div>
        </>
      )}
    </nav>
  );
};

export default SidebarNav;
