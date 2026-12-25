"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

interface Props {
  /** Keeps the tabs' ids apart when a page has several. */
  id: string;
  preview: ReactNode;
  code: ReactNode;
}

/** The example as two tabs: the live preview, and the code that makes it. */
const PreviewTabs = (props: Props) => {
  const { id, preview, code } = props;

  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabs = [
    { id: "preview", label: "Preview", content: preview },
    { id: "code", label: "Code", content: code },
  ];

  // Arrow keys move between tabs; Tab moves on to the open panel.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = (active + 1) % tabs.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <>
      <div
        role="tablist"
        aria-label="Preview and code"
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
                ? "border-ink text-ink"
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

export default PreviewTabs;
