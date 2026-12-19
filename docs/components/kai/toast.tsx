"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import closeDanger from "./toast/close-danger.svg";
import closeNeutral from "./toast/close-neutral.svg";
import closeSuccess from "./toast/close-success.svg";
import closeWarning from "./toast/close-warning.svg";

/* Draws a single-colour SVG from Figma in the current text colour, so it follows the colour tokens. */
const maskStyle = (src: string): CSSProperties => ({
  maskImage: `url(${src})`,
  WebkitMaskImage: `url(${src})`,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
});

interface Props {
  /** Message shown in the toast. */
  message: ReactNode;
  /** Color scheme. */
  type?: "neutral" | "success" | "warning" | "danger";
  /** 20px icon before the message. It inherits the tone's text color. */
  icon?: ReactNode;
  /** Show the close button. */
  isDismissible?: boolean;
  /** Called when the close button is clicked. The toast hides itself either way. */
  onDismiss?: () => void;
}

const tones = {
  neutral: { box: "bg-(--popover) text-(--foreground)", close: closeNeutral },
  success: { box: "bg-(--bg-feedback-success-subtle) text-(--fg-feedback-success)", close: closeSuccess },
  warning: { box: "bg-(--bg-feedback-warning-subtle) text-(--fg-feedback-warning)", close: closeWarning },
  danger: { box: "bg-(--bg-feedback-destructive-subtle) text-(--fg-feedback-destructive)", close: closeDanger },
};

const Toast = (props: Props) => {
  /* Extract properties */
  const { message, type = "neutral", icon, isDismissible = true, onDismiss } = props;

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
        className={`flex w-[328px] max-w-full items-center gap-2 rounded px-2 py-4 drop-shadow-[0_0_2px_rgba(0,0,0,0.15)] ${tone.box}`}
      >
        {icon != null && (
          <span aria-hidden className="flex size-5 shrink-0 items-center justify-center [&>svg]:size-5">
            {icon}
          </span>
        )}
        <p className="min-w-0 flex-1 text-xs leading-4 tracking-[0.4px]">{message}</p>
        {isDismissible && (
          <button
            type="button"
            aria-label="Dismiss"
            onClick={dismiss}
            className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm opacity-80 transition-opacity hover:opacity-100"
          >
            <span aria-hidden style={maskStyle(tone.close.src)} className="block size-5 bg-current" />
          </button>
        )}
      </div>
    </>
  );
};

export default Toast;
