"use client";

import { useState, type ReactNode } from "react";
import BottomNavbarItem from "./bottom-navbar-item";

export interface BottomNavbarMenu {
  value: string;
  label: string;
  /** 24px icon. It inherits the item's text color. */
  icon: ReactNode;
}

interface Props {
  /** The menus, up to five. Any after the fifth are not shown. */
  items: BottomNavbarMenu[];
  /** Selected value (controlled). */
  value?: string;
  /** Initially selected value when uncontrolled. Defaults to the first item. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  ariaLabel?: string;
}

const MAX_ITEMS = 5;

const BottomNavbar = (props: Props) => {
  /* Extract properties */
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    ariaLabel = "Main",
  } = props;

  /* Business logic */
  const menus = items.slice(0, MAX_ITEMS);
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value);
  const selected = value ?? internal;
  const select = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  // The pill is centred in a slot as wide as one item, which moves along the row with the selection.
  const index = menus.findIndex((item) => item.value === selected);
  const slotWidth = `min(82px, 100% / ${menus.length})`;
  const progress = menus.length > 1 ? index / (menus.length - 1) : 0;

  return (
    <>
      <nav
        aria-label={ariaLabel}
        className="w-full bg-(--card) p-4 drop-shadow-[0_-2px_1.5px_rgb(0_0_0/0.1)]"
      >
        {/* Items are 82px wide, as in Figma, and share the row equally when that doesn't fit. */}
        <div className="relative">
          {index >= 0 && (
            <span
              aria-hidden
              style={{
                width: slotWidth,
                left: `calc((100% - ${slotWidth}) * ${progress})`,
              }}
              className="absolute top-[-1px] flex justify-center transition-[left] duration-300 ease-out motion-reduce:transition-none"
            >
              <span className="block h-[26px] w-14 max-w-full rounded-full bg-(--bg-primary-subtle)" />
            </span>
          )}
          <ul className="relative flex w-full items-start justify-between">
            {menus.map((item) => (
              <li key={item.value} className="max-w-[82px] min-w-0 flex-1">
                <BottomNavbarItem
                  label={item.label}
                  icon={item.icon}
                  selected={item.value === selected}
                  showPill={false}
                  onClick={() => select(item.value)}
                />
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  );
};

export default BottomNavbar;

// @kai/bottom-navbar 1.0.0
