"use client";

import { useState } from "react";

interface Props {
  /** Text inside the chip. */
  title: string;
  /** Controlled selected state. Leave unset to let the chip manage it. */
  selected?: boolean;
  /** Initial selected state when uncontrolled. */
  defaultSelected?: boolean;
  /** Called with the new state when the chip is clicked. */
  onChange?: (selected: boolean) => void;
  disabled?: boolean;
}

const Chip = (props: Props) => {
  /* Extract properties */
  const {
    title,
    selected,
    defaultSelected = false,
    onChange,
    disabled = false,
  } = props;

  /* Business logic */
  const [internal, setInternal] = useState(defaultSelected);
  const isSelected = selected ?? internal;

  const toggle = () => {
    const next = !isSelected;
    if (selected === undefined) setInternal(next);
    onChange?.(next);
  };

  const state = isSelected
    ? "border-transparent bg-(--primary) text-(--primary-foreground)"
    : "border-(--input) bg-transparent text-(--foreground) hover:border-(--border-neutral-hover) hover:bg-(--accent)";

  return (
    <>
      <button
        type="button"
        aria-pressed={isSelected}
        disabled={disabled}
        onClick={toggle}
        className={`inline-flex h-10 min-w-[88px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border px-4 py-2 text-center text-xs leading-4 tracking-[0.4px] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${state}`}
      >
        {title}
      </button>
    </>
  );
};

export default Chip;

// @kai/chip 1.1.0
