"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Avatar from "./avatar";
import BodyStack from "./body-stack";
import SidebarItem from "./sidebar-item";
import { KeyboardArrowDown } from "@nine-thirty-five/material-symbols-react/outlined/300";

export interface SidebarSubMenu {
  /** Unique id used for selection. Defaults to the label. */
  value?: string;
  label: string;
  onClick?: () => void;
}

export interface SidebarMenu extends SidebarSubMenu {
  /** 20px icon. It inherits the item's text color. */
  icon: ReactNode;
  /** Nested pages. The item then expands and collapses instead of being selected. */
  items?: SidebarSubMenu[];
  /** Start expanded. */
  defaultExpanded?: boolean;
}

export interface SidebarGroup {
  label: string;
  items: SidebarMenu[];
}

interface Props {
  /** The menus, in labelled groups. */
  groups: SidebarGroup[];
  title?: string;
  subtitle?: string;
  /** Logo image URL, shown at 32px. Without one, the title's first letter shows on a muted tile. */
  logo?: string;
  /** The signed-in user. Without an avatar URL, their initials show. */
  user?: { name: string; email: string; avatar?: string };
  onUserClick?: () => void;
  /** Open (256px, labels) or collapsed (52px, icons). Controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Called when the header is clicked to open or collapse the sidebar. */
  onOpenChange?: (open: boolean) => void;
  /** Selected item or sub-item value (controlled). */
  selected?: string;
  defaultSelected?: string;
  onSelect?: (value: string) => void;
}

const Sidebar = (props: Props) => {
  /* Extract properties */
  const {
    groups,
    title = "SAMVIT",
    subtitle = "Program name",
    logo,
    user = { name: "User name", email: "user@example.com" },
    onUserClick,
    open,
    defaultOpen = true,
    onOpenChange,
    selected,
    defaultSelected,
    onSelect,
  } = props;

  /* Business logic */
  const valueOf = (i: SidebarSubMenu) => i.value ?? i.label;
  const [openState, setOpenState] = useState(defaultOpen);
  const [selectedState, setSelectedState] = useState(defaultSelected);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      groups.flatMap((g) =>
        g.items.map((i) => [valueOf(i), !!i.defaultExpanded]),
      ),
    ),
  );
  const isOpen = open ?? openState;
  const current = selected ?? selectedState;

  const setOpen = (next: boolean) => {
    if (open === undefined) setOpenState(next);
    onOpenChange?.(next);
  };
  const select = (item: SidebarSubMenu) => {
    if (selected === undefined) setSelectedState(valueOf(item));
    item.onClick?.();
    onSelect?.(valueOf(item));
  };
  const activate = (item: SidebarMenu) => {
    if (!item.items?.length) return select(item);
    // In the collapsed rail, a parent opens the sidebar with its pages showing.
    if (!isOpen) {
      setOpen(true);
      setExpanded((e) => ({ ...e, [valueOf(item)]: true }));
      return;
    }
    setExpanded((e) => ({ ...e, [valueOf(item)]: !e[valueOf(item)] }));
  };

  // The highlight that shows (not one in a closed group) and its place inside the scrolling menu.
  const navRef = useRef<HTMLElement>(null);
  const lastRef = useRef<{ value?: string; box: DOMRect } | null>(null);
  const findHighlight = () => {
    const nav = navRef.current;
    const element = [
      ...(nav?.querySelectorAll<HTMLElement>("[data-highlight]") ?? []),
    ].find((el) => !el.closest("[data-closed]"));
    if (!nav || !element) return null;
    const at = element.getBoundingClientRect();
    const origin = nav.getBoundingClientRect();
    const box = new DOMRect(
      at.x - origin.x + nav.scrollLeft,
      at.y - origin.y + nav.scrollTop,
      at.width,
      at.height,
    );
    return { element, box };
  };
  const notePlace = () => {
    const found = findHighlight();
    lastRef.current = found && { value: current, box: found.box };
  };

  // Slides the highlight from the last selected item to the new one. Its place is noted after every
  // render, and again when a transition ends, so opening a group or the sidebar doesn't set it off.
  useLayoutEffect(() => {
    const found = findHighlight();
    const last = lastRef.current;
    notePlace();
    if (!found) return;
    const { element, box } = found;
    if (!last || last.value === current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // A folding list clips what's inside it; let the highlight cross its edge while it slides.
    const fold = element.closest<HTMLElement>("[data-fold]");
    if (fold) fold.style.overflow = "visible";
    const slide = element.animate(
      [
        {
          transform: `translate(${last.box.x - box.x}px, ${last.box.y - box.y}px)`,
          width: `${last.box.width}px`,
          height: `${last.box.height}px`,
        },
        {
          transform: "none",
          width: `${box.width}px`,
          height: `${box.height}px`,
        },
      ],
      { duration: 300, easing: "ease-out" },
    );
    slide.onfinish = slide.oncancel = () => {
      if (fold) fold.style.overflow = "";
    };
  });

  // As in shadcn's sidebar: the width changes in 200ms while the icons stay put, and everything
  // else is clipped at the edge and faded instead of being removed.
  const timing = "duration-200 ease-linear motion-reduce:transition-none";
  // The header and user rows.
  const row =
    "flex w-full shrink-0 cursor-pointer items-center gap-2 overflow-hidden rounded-md text-(--foreground) hover:bg-(--accent) active:bg-(--bg-state-pressed) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring)";
  const fade = `transition-opacity ${timing} ${isOpen ? "" : "opacity-0"}`;
  const twoLines = (top: string, bottom: string) => (
    <span
      className={`flex min-w-0 flex-1 flex-col text-left tracking-[0.4px] whitespace-nowrap ${fade}`}
    >
      <span className="truncate text-sm leading-5 font-semibold text-(--foreground)">
        {top}
      </span>
      <span className="truncate">
        <BodyStack as="span" type="secondary">
          {bottom}
        </BodyStack>
      </span>
    </span>
  );

  return (
    <>
      <aside
        className={`flex h-full shrink-0 flex-col overflow-hidden bg-(--card) pt-1 transition-[width] ${timing} ${isOpen ? "w-64" : "w-[52px]"}`}
      >
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={
            isOpen ? `${title}, collapse sidebar` : `${title}, open sidebar`
          }
          onClick={() => setOpen(!isOpen)}
          className={`h-12 transition-[padding] ${timing} ${isOpen ? "px-2" : "px-2.5"} ${row}`}
        >
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logo}
              alt=""
              width={32}
              height={32}
              className="size-8 shrink-0 rounded-md object-contain"
            />
          ) : (
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-md bg-(--muted) text-sm leading-5 font-semibold text-(--foreground)"
            >
              {title.charAt(0).toUpperCase()}
            </span>
          )}
          {twoLines(title, subtitle)}
          <KeyboardArrowDown className={`block size-4 shrink-0 ${fade}`} />
        </button>

        {/* One layer for all items (not one each), so the sliding highlight stays behind their text. */}
        <nav
          ref={navRef}
          onTransitionEnd={notePlace}
          className="isolate flex min-h-0 w-full flex-1 flex-col overflow-x-hidden overflow-y-auto [&_button]:isolation-auto [&_button]:w-full"
        >
          {groups.map((group) => (
            <div key={group.label} className="flex shrink-0 flex-col p-2">
              <h3
                className={`h-8 shrink-0 truncate px-2 text-xs leading-8 font-medium tracking-[0.4px] text-(--muted-foreground) transition-[margin,opacity] ${timing} ${isOpen ? "" : "pointer-events-none -mt-8 opacity-0"}`}
              >
                {group.label}
              </h3>
              <ul className="flex flex-col gap-1">
                {group.items.map((item) => {
                  const v = valueOf(item);
                  const parent = !!item.items?.length;
                  const exp = parent && !!expanded[v];
                  const showPages = isOpen && exp;
                  // In the narrow sidebar a parent stands in for its pages.
                  const on = parent
                    ? !isOpen && item.items!.some((s) => valueOf(s) === current)
                    : current === v;
                  return (
                    <li key={v} className="flex flex-col">
                      <SidebarItem
                        label={item.label}
                        icon={item.icon}
                        selected={on}
                        expandable={parent}
                        expanded={exp}
                        collapsed={!isOpen}
                        onClick={() => activate(item)}
                      />
                      {parent && (
                        // Folds by row height. `invisible` keeps closed pages out of reach of the keyboard.
                        <div
                          data-closed={showPages ? undefined : ""}
                          className={`grid pl-[14px] transition-[grid-template-rows,visibility,opacity] ${timing} ${showPages ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr] opacity-0"}`}
                        >
                          <div
                            data-fold
                            className="min-h-0 min-w-0 overflow-hidden"
                          >
                            <ul className="flex flex-col gap-1 border-l border-(--border) px-[10px] py-0.5">
                              {item.items!.map((sub) => {
                                const sv = valueOf(sub);
                                return (
                                  <li key={sv}>
                                    <SidebarItem
                                      nested
                                      label={sub.label}
                                      selected={current === sv}
                                      onClick={() => select(sub)}
                                    />
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div
          className={`flex h-16 w-full shrink-0 items-center transition-[padding] ${timing} ${isOpen ? "px-2" : "px-2.5"}`}
        >
          <button
            type="button"
            aria-label={isOpen ? undefined : `${user.name}, ${user.email}`}
            onClick={onUserClick}
            className={`transition-[height,padding,border-radius] ${timing} ${isOpen ? "h-12 px-2" : "h-8 rounded-full!"} ${row}`}
          >
            <Avatar size="xs" src={user.avatar} name={user.name} />
            {twoLines(user.name, user.email)}
            <KeyboardArrowDown className={`block size-4 shrink-0 ${fade}`} />
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

// @kai/sidebar 1.0.1
