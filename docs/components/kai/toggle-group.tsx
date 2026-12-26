"use client";

import { useState, type ReactNode } from "react";
import { Select } from "@nine-thirty-five/material-symbols-react/outlined/300";

export interface ToggleGroupItem {
  value: string;
  /** Text on the item; for icon-only groups it becomes the accessible name. */
  label: string;
  /** 16px icon. Defaults to the placeholder glyph from Figma. */
  icon?: ReactNode;
}

interface Props {
  /** Two to four options; one is selected at a time. */
  items: ToggleGroupItem[];
  /** What each item shows. */
  type?: "label" | "label-icon" | "icon";
  /** Selected value (controlled). */
  value?: string;
  /** Initially selected value when uncontrolled. Defaults to the first item. */
  defaultValue?: string;
  /** Called with the newly selected value. */
  onValueChange?: (value: string) => void;
  /** Accessible name for the whole group. */
  ariaLabel?: string;
}

const ToggleGroup = (props: Props) => {
  /* Extract properties */
  const {
    items,
    type = "label",
    value,
    defaultValue,
    onValueChange,
    ariaLabel,
  } = props;

  /* Business logic */
  // Single selection, like a segmented control. Items share 1px borders (each overlaps the next by 1px)
  // and only the ends are rounded. The selected item uses the brand fill and sits on top so its border shows.
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value);
  const selected = value ?? internal;
  const select = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  const showIcon = type !== "label";
  const showLabel = type !== "icon";

  return (
    <>
      <div
        role="group"
        aria-label={ariaLabel}
        className="isolate inline-flex items-start"
      >
        {items.map((item, i) => {
          const on = item.value === selected;
          const first = i === 0;
          const last = i === items.length - 1;
          return (
            <button
              key={item.value}
              type="button"
              aria-pressed={on}
              aria-label={showLabel ? undefined : item.label}
              title={showLabel ? undefined : item.label}
              onClick={() => select(item.value)}
              className={`relative flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-2 border text-sm font-medium leading-5 tracking-[0.4px] whitespace-nowrap focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) ${
                showLabel ? "px-3" : "w-[38px]"
              } ${last ? "" : "-mr-px"} ${first ? "rounded-l-md" : ""} ${last ? "rounded-r-md" : ""} ${
                on
                  ? "z-10 border-(--border-accent-primary) bg-(--bg-brand) text-(--fg-on-brand)"
                  : "border-(--border) bg-(--card) text-(--foreground)"
              }`}
            >
              {showIcon &&
                (item.icon ?? <Select className="block size-4 shrink-0" />)}
              {showLabel && item.label}
            </button>
          );
        })}
      </div>
    </>
  );
};

export default ToggleGroup;

// @kai/toggle-group 1.0.0
