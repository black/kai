import type { ReactNode } from "react";
import { ChevronRight } from "@nine-thirty-five/material-symbols-react/outlined/300";

interface Props {
  /** Name of the page. Cut with "…" when it doesn't fit. */
  label: string;
  /** 20px icon before the label. It inherits the item's text color. */
  icon?: ReactNode;
  /** Marks the current page with a highlight. */
  selected?: boolean;
  /** The smaller row used for pages inside another item. */
  nested?: boolean;
  /** Shows an arrow: the item opens and closes a list of pages. */
  expandable?: boolean;
  /** Turns the arrow down, for an expandable item whose pages are showing. */
  expanded?: boolean;
  /** Icon only, for the narrow sidebar. The label becomes the tooltip. */
  collapsed?: boolean;
  onClick?: () => void;
}

const SidebarItem = (props: Props) => {
  /* Extract properties */
  const {
    label,
    icon,
    selected = false,
    nested = false,
    expandable = false,
    expanded = false,
    collapsed = false,
    onClick,
  } = props;

  /* Business logic */
  // The label stays in place when collapsed, clipped and faded, so the change can be animated.
  const layout = collapsed ? "h-9 w-9" : `w-full ${nested ? "h-7" : "h-8"}`;
  const fade = `transition-opacity duration-200 ease-linear motion-reduce:transition-none ${collapsed ? "opacity-0" : ""}`;
  const state = selected
    ? "font-medium"
    : "hover:bg-(--accent) active:bg-(--bg-state-pressed)";
  // In the narrow sidebar an expandable item is marked when one of its pages is the current one.
  const current = expandable ? "true" : "page";

  return (
    <>
      <button
        type="button"
        title={collapsed ? label : undefined}
        aria-label={collapsed ? label : undefined}
        aria-current={selected ? current : undefined}
        aria-expanded={expandable && !collapsed ? expanded : undefined}
        onClick={onClick}
        className={`relative isolate block shrink-0 cursor-pointer rounded-md text-left text-sm leading-5 tracking-[0.4px] text-(--foreground) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) transition-[width,height] duration-200 ease-linear motion-reduce:transition-none ${layout} ${state}`}
      >
        {/* Its own layer, so Sidebar can slide it from the last selected item. */}
        {selected && (
          <span
            aria-hidden
            data-highlight
            className={`absolute top-0 left-0 -z-10 size-full rounded-md ${nested ? "bg-(--bg-state-selected)" : "bg-(--bg-primary-subtle)"}`}
          />
        )}
        {/* Clips the label. The highlight stays outside it, so it can slide past the item. */}
        <span className="flex size-full items-center gap-2 overflow-hidden px-2">
          {icon != null && (
            <span
              aria-hidden
              className="flex size-5 shrink-0 items-center justify-center [&>svg]:size-5"
            >
              {icon}
            </span>
          )}
          <span className={`min-w-0 flex-1 truncate ${fade}`}>{label}</span>
          {expandable && (
            <span className={`shrink-0 ${fade}`}>
              <ChevronRight
                className={`block size-4 transition-transform duration-200 motion-reduce:transition-none ${expanded ? "rotate-90" : ""}`}
              />
            </span>
          )}
        </span>
      </button>
    </>
  );
};

export default SidebarItem;

// @kai/sidebar-item 1.0.1
