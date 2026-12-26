"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

interface Props {
  /** Keeps the tabs' ids apart when a page has several. */
  id: string;
  /** Names the group of tabs for screen readers. */
  label: string;
  tabs: { id: string; label: string; content: ReactNode }[];
  /** Tab open at first. Defaults to the first one. */
  defaultTab?: string;
}

/** Tabs with their panels, such as Preview and Code on a component page. */
const Tabs = (props: Props) => {
  const { id, label, tabs, defaultTab } = props;

  const [active, setActive] = useState(() =>
    Math.max(
      tabs.findIndex((tab) => tab.id === defaultTab),
      0,
    ),
  );
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Arrow keys move between tabs; Tab moves on to the open panel.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = (active + step + tabs.length) % tabs.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="mb-4 flex gap-1 border-b border-line"
      >
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            id={`${id}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`${id}-panel-${tab.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`-mb-px cursor-pointer border-b-2 px-3 py-2.5 text-sm transition-colors ${
              i === active
                ? "border-blue text-blue"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {tabs.map((tab, i) => (
        <div
          key={tab.id}
          id={`${id}-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${tab.id}`}
          hidden={i !== active}
        >
          {tab.content}
        </div>
      ))}
    </>
  );
};

export default Tabs;
