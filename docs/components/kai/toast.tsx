"use client";

import { useState, type ReactNode } from "react";
import { CloseSmall } from "@nine-thirty-five/material-symbols-react/outlined/300";

interface Props {
  /** Message shown in the toast. */
  message: ReactNode;
  /** Color scheme. */
  type?: "neutral" | "success" | "warning" | "danger";
  /** 20px icon before the message. It inherits the tone's text color. */
  icon?: ReactNode;
  /** 20px icon of the close button. It inherits the tone's text color. */
  closeIcon?: ReactNode;
  /** Show the close button. */
  isDismissible?: boolean;
  /** Called when the close button is clicked. The toast hides itself either way. */
  onDismiss?: () => void;
  /** Accessible name of the close button. */
  dismissLabel?: string;
}

const tones = {
  neutral: "bg-(--popover) text-(--foreground)",
  success: "bg-(--bg-feedback-success-subtle) text-(--fg-feedback-success)",
  warning: "bg-(--bg-feedback-warning-subtle) text-(--fg-feedback-warning)",
  danger:
    "bg-(--bg-feedback-destructive-subtle) text-(--fg-feedback-destructive)",
};

const Toast = (props: Props) => {
  /* Extract properties */
  const {
    message,
    type = "neutral",
    icon,
    closeIcon = <CloseSmall />,
    isDismissible = true,
    onDismiss,
    dismissLabel = "Dismiss",
  } = props;

  /* Business logic */
  const [open, setOpen] = useState(true);
  if (!open) return null;

  const tone = tones[type];
  const dismiss = () => {
    setOpen(false);
    onDismiss?.();
  };

  return (
    <>
      <div
        role={type === "danger" ? "alert" : "status"}
        className={`flex w-[328px] max-w-full items-center gap-2 rounded px-2 py-4 drop-shadow-[0_0_2px_rgba(0,0,0,0.15)] ${tone}`}
      >
        {icon != null && (
          <span
            aria-hidden
            className="flex size-5 shrink-0 items-center justify-center [&>svg]:size-5"
          >
            {icon}
          </span>
        )}
        <p className="min-w-0 flex-1 text-xs leading-4 tracking-[0.4px]">
          {message}
        </p>
        {isDismissible && (
          <button
            type="button"
            aria-label={dismissLabel}
            onClick={dismiss}
            className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm opacity-80 transition-opacity hover:opacity-100 [&>svg]:block [&>svg]:size-5"
          >
            {closeIcon}
          </button>
        )}
      </div>
    </>
  );
};

export default Toast;

// @kai/toast 1.2.0
