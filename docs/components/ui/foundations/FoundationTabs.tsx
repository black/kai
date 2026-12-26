"use client";

import { useEffect, useState, type ReactNode } from "react";

export interface FoundationTab {
  id: string;
  label: string;
  count?: number;
  content: ReactNode;
}

interface Props {
  tabs: FoundationTab[];
}

/**
 * Tabs for a foundation page. Every panel is in the static HTML; the URL hash
 * (e.g. #primitives) picks the open tab, so a tab can be linked to directly.
 */
const FoundationTabs = (props: Props) => {
  /* Extract properties */
  const { tabs } = props;

  /* Business logic */
  const [active, setActive] = useState(tabs[0]?.id);

  useEffect(() => {
    const sync = () => {
      const id = window.location.hash.slice(1);
      if (tabs.some((t) => t.id === id)) setActive(id);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [tabs]);

  const select = (id: string) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <>
      <div
        role="tablist"
        aria-label="Sections"
        className="sticky top-16 z-10 -mx-4 mt-12 flex gap-1 overflow-x-auto overflow-y-hidden bg-paper/90 shadow-[inset_0_-1px_0_rgb(var(--site-line))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-4 backdrop-blur-md max-lg:static sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0"
      >
        {tabs.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              onClick={() => select(tab.id)}
              className={`shrink-0 cursor-pointer whitespace-nowrap border-b-2 px-3 py-3 text-[15px] transition-colors ${
                selected ? "border-blue text-blue" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {tab.label}
              {tab.count !== undefined && <span className="ml-1.5 font-mono text-xs text-muted">{tab.count}</span>}
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          hidden={tab.id !== active}
        >
          {tab.content}
        </div>
      ))}
    </>
  );
};

export default FoundationTabs;
