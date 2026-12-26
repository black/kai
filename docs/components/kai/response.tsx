"use client";

import { useState } from "react";
import { CheckCircle } from "@nine-thirty-five/material-symbols-react/outlined/300/filled";

interface Props {
  /** The answer's text. */
  label: string;
  /** Controlled selected state. */
  selected?: boolean;
  /** Selected state on first render, when uncontrolled. */
  defaultSelected?: boolean;
  /** Called with the new state when the response is pressed. */
  onSelectedChange?: (selected: boolean) => void;
  disabled?: boolean;
}

const Response = (props: Props) => {
  /* Extract properties */
  const {
    label,
    selected: selectedProp,
    defaultSelected = false,
    onSelectedChange,
    disabled = false,
  } = props;

  /* Business logic */
  const [selectedState, setSelectedState] = useState(defaultSelected);
  const selected = selectedProp ?? selectedState;
  const toggle = () => {
    if (selectedProp === undefined) setSelectedState(!selected);
    onSelectedChange?.(!selected);
  };

  return (
    <>
      <button
        type="button"
        aria-pressed={selected}
        disabled={disabled}
        onClick={toggle}
        className={`flex h-14 w-full cursor-pointer items-center justify-center gap-4 rounded-lg p-4 text-left text-sm leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) disabled:cursor-not-allowed disabled:opacity-50 ${
          selected
            ? "bg-(--primary) text-(--primary-foreground) enabled:hover:bg-(--bg-primary-hover) enabled:active:bg-(--bg-primary-pressed)"
            : "bg-(--bg-primary-subtle) text-(--fg-accent-brand) enabled:hover:bg-(--bg-primary-subtle-hover) enabled:active:bg-(--bg-primary-subtle-hover)"
        }`}
      >
        <span className="min-w-0 flex-1">{label}</span>
        {selected && <CheckCircle className="block size-6 shrink-0" />}
      </button>
    </>
  );
};

export default Response;

// @kai/response 1.0.0
