"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import BodyStack from "./body-stack";
import TitleStack from "./title-stack";

interface Props {
  /** Shows the sheet. Ignored when `modal` is false, where the sheet is always shown. */
  open?: boolean;
  /** Called by the Close button, the Escape key and a click on the backdrop. */
  onClose?: () => void;
  /** Heading at the top of the panel. */
  title?: string;
  /** The sheet's content: text or any elements. The sheet is as tall as this, and scrolls once it would outgrow the screen. */
  children?: ReactNode;
  closeLabel?: string;
  /**
   * true: slides over the page on a backdrop, pinned to the bottom of the screen.
   * false: renders in place (for previews and custom containers), never taller than a parent with a set height.
   */
  modal?: boolean;
}

const BottomSheet = (props: Props) => {
  /* Extract properties */
  const {
    open = false,
    onClose,
    title = "Title",
    children,
    closeLabel = "Close",
    modal = true,
  } = props;

  /* Business logic */
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const shown = !modal || open;

  // While the modal sheet is open: Escape closes it, the page behind can't scroll, and focus moves into the panel.
  useEffect(() => {
    if (!modal || !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [modal, open, onClose]);

  const sheet = (
    <div className="flex max-h-full min-h-0 w-full flex-col items-end gap-2.5">
      <button
        type="button"
        onClick={onClose}
        className="flex h-[46px] w-[77px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-(--popover) p-2 text-center text-sm leading-5 text-(--fg-content-subtle) transition-colors hover:text-(--foreground) focus-visible:outline-2 focus-visible:outline-(--ring)"
      >
        {closeLabel}
      </button>
      <div
        ref={panelRef}
        role={modal ? "dialog" : "region"}
        aria-modal={modal || undefined}
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex min-h-0 w-full flex-col items-start gap-3 rounded-2xl bg-(--popover) p-4 outline-none"
      >
        <div id={titleId} className="flex min-h-8 w-full shrink-0 items-center">
          <TitleStack title={title} size="md" />
        </div>
        {/* The 4px of padding keeps focus rings from being cut off by the scroll area. */}
        <div className="-m-1 min-h-0 self-stretch overflow-y-auto p-1">
          {typeof children === "string" ? (
            <BodyStack size="md">{children}</BodyStack>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {shown &&
        (modal ? (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            <div
              aria-hidden
              onClick={onClose}
              className="absolute inset-0 bg-(--bg-surface-overlay)"
            />
            <div className="relative flex max-h-[min(792px,calc(100dvh-32px))] w-full max-w-[480px] flex-col px-4 pb-4">
              {sheet}
            </div>
          </div>
        ) : (
          sheet
        ))}
    </>
  );
};

export default BottomSheet;

// @kai/bottom-sheet 1.0.2
