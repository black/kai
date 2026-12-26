"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { StatMinusOne } from "@nine-thirty-five/material-symbols-react/outlined/300";
import BodyStack from "./body-stack";
import ProgramCard, { type Program } from "./program-card";

interface Props {
  /** The programs to choose from. The list can be empty at first and filled when your data arrives. */
  programs: Program[];
  /** Id of the selected program (controlled). */
  value?: string;
  /** Id of the program selected at first, when uncontrolled. */
  defaultValue?: string;
  /** Called with the id of the program the user picks. */
  onValueChange?: (id: string) => void;
  /** Called by the arrow button on a program's card. Without it, the button is hidden. */
  onProgramOpen?: (id: string) => void;
  /** Shown on the button until a program is selected. */
  placeholder?: string;
  /** Shown in the panel while there are no programs. */
  emptyMessage?: string;
}

/* Smallest gap between the panel and the edges of the window. */
const EDGE = 16;

const ProgramDropdown = (props: Props) => {
  /* Extract properties */
  const {
    programs,
    value,
    defaultValue,
    onValueChange,
    onProgramOpen,
    placeholder = "Select program",
    emptyMessage = "No programs yet",
  } = props;

  /* Business logic */
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [internal, setInternal] = useState(defaultValue);
  const [pointedId, setPointedId] = useState<string>();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selectedId = value ?? internal;
  const selected = programs.find((p) => p.id === selectedId);
  // The card shows the program being pointed at, else the selected one.
  const shown =
    programs.find((p) => p.id === pointedId) ?? selected ?? programs[0];

  const toggle = () => {
    setPointedId(undefined);
    setOpen(!open);
  };
  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };
  const select = (id: string) => {
    if (value === undefined) setInternal(id);
    onValueChange?.(id);
    close();
  };

  // Close on a press anywhere else.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // The panel lines up with the button, and moves left when it would leave the window.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const root = rootRef.current;
      const panel = panelRef.current;
      if (!root || !panel) return;
      const start = root.getBoundingClientRect().left;
      const most = document.documentElement.clientWidth - EDGE;
      const over = start + panel.offsetWidth - most;
      panel.style.left = `${-Math.max(0, Math.min(over, start - EDGE))}px`;
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);

  // Start on the selected program, so the arrow keys work right away.
  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const start =
      list?.querySelector<HTMLElement>("[aria-current]") ??
      list?.querySelector<HTMLElement>("button");
    start?.focus();
  }, [open]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const rows = [...(listRef.current?.querySelectorAll("button") ?? [])];
    const from = rows.findIndex((row) => row === document.activeElement);
    rows[(from + step + rows.length) % rows.length]?.focus();
  };

  return (
    <>
      <div
        ref={rootRef}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          // Close when Tab leaves the dropdown.
          if (e.relatedTarget && !rootRef.current?.contains(e.relatedTarget))
            setOpen(false);
        }}
        className="relative w-60 max-w-full min-w-0"
      >
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={toggle}
          className={`flex w-full cursor-pointer items-center gap-2 rounded-full border border-(--border) px-4 py-3 text-left text-sm leading-5 font-medium text-(--foreground) transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) ${
            open
              ? "bg-(--bg-state-selected)"
              : "bg-(--muted) hover:border-(--border-neutral-hover)"
          }`}
        >
          <span className="min-w-0 flex-1 truncate">
            {selected?.name ?? placeholder}
          </span>
          <StatMinusOne
            className={`block size-4 shrink-0 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            ref={panelRef}
            id={panelId}
            className={`absolute top-full left-0 z-20 mt-1.5 flex max-h-[calc(100dvh-80px)] flex-col items-start gap-4 overflow-y-auto rounded-lg bg-(--background) p-4 shadow-[0_2px_5px_0_rgb(0_0_0/0.15)] md:flex-row ${
              shown
                ? "w-[min(859px,calc(100vw-32px))]"
                : "w-[min(278px,calc(100vw-32px))]"
            }`}
          >
            {shown ? (
              <>
                <ul
                  ref={listRef}
                  aria-label={placeholder}
                  className="flex max-h-72 w-full shrink-0 flex-col overflow-y-auto md:w-[251px]"
                >
                  {programs.map((program) => (
                    <li key={program.id}>
                      <button
                        type="button"
                        aria-current={
                          program.id === selected?.id ? "true" : undefined
                        }
                        onClick={() => select(program.id)}
                        onPointerEnter={() => setPointedId(program.id)}
                        onFocus={() => setPointedId(program.id)}
                        className={`w-full cursor-pointer rounded-lg p-2 text-left text-sm leading-5 font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring) ${
                          program.id === selected?.id
                            ? "text-(--fg-accent-brand)"
                            : "text-(--foreground)"
                        } ${program.id === shown.id ? "bg-(--bg-state-selected)" : ""}`}
                      >
                        {program.name}
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="w-full min-w-0 md:flex-1">
                  <ProgramCard
                    program={shown}
                    onOpen={
                      onProgramOpen ? () => onProgramOpen(shown.id) : undefined
                    }
                  />
                </div>
              </>
            ) : (
              <BodyStack type="secondary">{emptyMessage}</BodyStack>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default ProgramDropdown;

// @kai/program-dropdown 1.0.1
