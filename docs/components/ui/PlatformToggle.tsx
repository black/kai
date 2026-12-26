"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Smartphone } from "lucide-react";

export type PlatformFilter = "all" | "mobile" | "web";

const OPTIONS = [
  { id: "all", label: "All", icon: null },
  { id: "mobile", label: "Mobile", icon: Smartphone },
  { id: "web", label: "Web", icon: Monitor },
] as const;

const read = (): PlatformFilter => {
  const value = document.documentElement.dataset.platform;
  return value === "mobile" || value === "web" ? value : "all";
};

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-platform"],
  });
  return () => observer.disconnect();
};

/** The platform picked in the header. "all" while rendering on the server. */
export const usePlatform = () =>
  useSyncExternalStore(subscribe, read, () => "all" as const);

const setPlatform = (platform: PlatformFilter) => {
  const root = document.documentElement;
  if (platform === "all") delete root.dataset.platform;
  else root.dataset.platform = platform;
  try {
    localStorage.setItem("platform", platform);
  } catch {
    // Storage can be blocked; the choice still holds for this visit.
  }
};

/** All / Mobile / Web switch in the header; filters the component list. */
const PlatformToggle = () => {
  const platform = usePlatform();

  return (
    <div
      role="group"
      aria-label="Show components for"
      className="flex rounded-md border border-line p-0.5"
    >
      {OPTIONS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={platform === id}
          onClick={() => setPlatform(id)}
          className={`inline-flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 text-xs transition-colors ${
            platform === id ? "bg-blue text-paper" : "text-muted hover:text-ink"
          }`}
        >
          {Icon && (
            <Icon
              size={13}
              strokeWidth={1.75}
              aria-hidden
              className="hidden sm:block"
            />
          )}
          {label}
        </button>
      ))}
    </div>
  );
};

export default PlatformToggle;
