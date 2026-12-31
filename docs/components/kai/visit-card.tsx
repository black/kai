"use client";

import { useState, type ReactNode } from "react";
import { KeyboardArrowDown } from "@nine-thirty-five/material-symbols-react/outlined/300";
import Label from "./label";
import TitleStack from "./title-stack";
import TextButton from "./text-button";

interface Props {
  /** What the visit is for, e.g. "Breast Screening". */
  title: string;
  /** Muted word before `data`, e.g. "By" or "Scheduled". */
  role: string;
  /** Who or when, e.g. a health worker's name or a date. */
  data: string;
  /** Status or date in the corner. */
  label: string;
  /** Colour of the label. */
  tone?: "positive" | "warning" | "danger" | "neutral" | "highlight";
  onEdit: () => void;
  onVoid: () => void;
  /** Details of the visit. With them, the card gets an arrow that shows and hides them. */
  children?: ReactNode;
}

const VisitCard = (props: Props) => {
  /* Extract properties */
  const { title, role, data, label, tone, onEdit, onVoid, children } = props;

  /* Business logic */
  const [open, setOpen] = useState(false);

  return (
    <>
      <article className="flex min-h-32 w-full flex-col justify-between gap-2.5 rounded-lg bg-(--card) px-4 pt-4 pb-3 ring-1 ring-(--border) ring-inset">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <TitleStack title={title} size="md" as="h3" />
            <p className="flex items-center gap-1 text-xs leading-4 tracking-[0.4px]">
              <span className="shrink-0 text-(--fg-content-subtle)">
                {role}
              </span>
              <span
                aria-hidden
                className="size-1 shrink-0 rounded-full bg-(--bg-state-disabled)"
              />
              <span className="truncate text-(--fg-accent-brand)">{data}</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Label label={label} tone={tone} />
            {children && (
              <button
                type="button"
                aria-label="Details"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="relative cursor-pointer rounded-sm text-(--muted-foreground) before:absolute before:-inset-3 focus-visible:outline-2 focus-visible:outline-(--ring)"
              >
                <KeyboardArrowDown
                  className={`block size-5 transition-transform ${open ? "rotate-180" : ""}`}
                />
              </button>
            )}
          </div>
        </div>

        {open && children}

        <div className="flex justify-end gap-4">
          <TextButton label="Edit" type="secondary" onClick={onEdit} />
          <TextButton label="Void" type="primary" onClick={onVoid} />
        </div>
      </article>
    </>
  );
};

export default VisitCard;

// @kai/visit-card 1.0.1
