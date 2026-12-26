"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

interface Props {
  /** Newest first. The first one shows until another is picked. */
  versions: { version: string; date: string; content: ReactNode }[];
}

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

/** One release at a time, picked from a dropdown. The choice is in the address (#v0.3.0), so it can be linked to. */
const VersionPicker = (props: Props) => {
  const { versions } = props;

  const root = useRef<HTMLDivElement>(null);
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => "",
  );
  const active =
    versions.find(({ version }) => hash === `#v${version}`) ?? versions[0];

  const select = (version: string) => {
    window.history.replaceState(window.history.state, "", `#v${version}`);
    window.dispatchEvent(new Event("hashchange"));
  };

  // A link elsewhere on the page to a version (#v0.3.0) brings the picker into view.
  useEffect(() => {
    const onHashChange = (event: HashChangeEvent) => {
      if (event.isTrusted && window.location.hash.startsWith("#v"))
        root.current?.scrollIntoView();
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <div ref={root}>
      <label className="inline-flex items-center gap-3">
        <span className="text-sm text-muted">Version</span>
        <span className="relative">
          <select
            value={active.version}
            onChange={(event) => select(event.target.value)}
            className="h-10 cursor-pointer appearance-none rounded-md border border-line bg-paper py-0 pl-3.5 pr-10 text-[15px] text-ink transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-blue"
          >
            {versions.map(({ version, date }, i) => (
              <option key={version} value={version}>
                {version} · {date}
                {i === 0 ? " (latest)" : ""}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            strokeWidth={1.5}
            aria-hidden
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
          />
        </span>
      </label>

      {versions.map(({ version, content }) => (
        <div key={version} hidden={version !== active.version} className="pt-6">
          {content}
        </div>
      ))}
    </div>
  );
};

export default VersionPicker;
