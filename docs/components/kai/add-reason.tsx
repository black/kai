"use client";

import { useState } from "react";
import Button from "./button";
import Checkbox from "./checkbox";
import TitleStack from "./title-stack";
import {
  Mic,
  Send,
} from "@nine-thirty-five/material-symbols-react/outlined/300";

interface Props {
  /** The reasons to choose from. */
  reasons: string[];
  /** Controlled selected reasons. */
  value?: string[];
  /** Selected reasons on first render, when uncontrolled. */
  defaultValue?: string[];
  /** Called with the selected reasons whenever a box is ticked, unticked or cleared. */
  onValueChange?: (value: string[]) => void;
  /** Called with the selected reasons when Add is pressed. */
  onAdd?: (value: string[]) => void;
  /** Heading above the free-text field, shown while nothing is selected. */
  inputLabel?: string;
  placeholder?: string;
  /** Controlled free text. */
  text?: string;
  onTextChange?: (text: string) => void;
  /**
   * Called with the free text when Send or Enter is pressed. The field is then
   * cleared, unless `text` is controlled.
   */
  onTextSubmit?: (text: string) => void;
  /** Called when the microphone button is pressed, to dictate a reason. Shown while the field is empty. */
  onMicClick?: () => void;
  micLabel?: string;
  /** Label of the send button, which replaces the microphone once something is typed. */
  sendLabel?: string;
  clearLabel?: string;
  addLabel?: string;
}

const AddReason = (props: Props) => {
  /* Extract properties */
  const {
    reasons,
    value: valueProp,
    defaultValue = [],
    onValueChange,
    onAdd,
    inputLabel = "Not listed? Share it in your own words",
    placeholder = "Type here...",
    text: textProp,
    onTextChange,
    onTextSubmit,
    onMicClick,
    micLabel = "Dictate a reason",
    sendLabel = "Send",
    clearLabel = "Clear",
    addLabel = "Add",
  } = props;

  /* Business logic */
  const [valueState, setValueState] = useState(defaultValue);
  const [textState, setTextState] = useState("");
  const value = valueProp ?? valueState;
  const text = textProp ?? textState;

  const update = (next: string[]) => {
    if (valueProp === undefined) setValueState(next);
    onValueChange?.(next);
  };
  const toggle = (reason: string) =>
    update(
      value.includes(reason)
        ? value.filter((r) => r !== reason)
        : [...value, reason],
    );
  const setText = (next: string) => {
    if (textProp === undefined) setTextState(next);
    onTextChange?.(next);
  };

  // Once something is typed, the microphone button becomes a send button.
  const typed = text.trim();
  const submit = () => {
    if (!typed) return;
    onTextSubmit?.(typed);
    setText("");
  };

  // Ticking a reason swaps the free-text field for Clear and Add.
  const hasSelection = value.length > 0;

  return (
    <>
      <div className="flex w-full flex-col gap-6">
        <div className="flex w-full flex-col items-start gap-3">
          {reasons.map((reason) => (
            <Checkbox
              key={reason}
              label={reason}
              value={reason}
              checked={value.includes(reason)}
              onChange={() => toggle(reason)}
            />
          ))}
        </div>
        {hasSelection ? (
          <div className="flex w-full gap-4 [&>div>button]:w-full [&>div>button]:min-w-0">
            <div className="min-w-0 flex-1">
              <Button
                variant="tertiary"
                size="md"
                label={clearLabel}
                onClick={() => update([])}
              />
            </div>
            <div className="min-w-0 flex-1">
              <Button
                variant="primary"
                size="md"
                label={addLabel}
                onClick={() => onAdd?.(value)}
              />
            </div>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-3">
            <TitleStack title={inputLabel} size="sm" as="h3" />
            <div className="flex w-full items-stretch gap-2">
              <input
                type="text"
                value={text}
                placeholder={placeholder}
                aria-label={inputLabel}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submit();
                }}
                className="min-w-0 flex-1 rounded-full border border-(--border) bg-(--bg-state-transparent) py-2 pr-2 pl-3 text-xs leading-4 font-medium tracking-[0.4px] text-(--foreground) outline-none placeholder:text-(--fg-content-disabled) focus-visible:border-(--ring)"
              />
              <button
                type="button"
                aria-label={typed ? sendLabel : micLabel}
                onClick={typed ? submit : onMicClick}
                className="flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-(--primary) transition-colors hover:bg-(--bg-primary-hover) active:bg-(--bg-primary-pressed) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring)"
              >
                {typed ? (
                  <Send className="block size-6 text-(--primary-foreground)" />
                ) : (
                  <Mic className="block size-6 text-(--primary-foreground)" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AddReason;

// @kai/add-reason 1.0.1
