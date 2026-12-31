"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronDown, Monitor, Smartphone } from "lucide-react";
import type { PreviewValues } from "@/components/ui/PreviewHost";
import PreviewFrame, { toQuery } from "@/components/ui/PreviewFrame";
import CopyButton from "@/components/ui/CopyButton";
import type { ElementProp, PreviewControl, Viewport } from "@/lib/preview";

interface Props {
  name: string;
  /** Component name for the code line, e.g. "Button". */
  tag: string;
  controls: PreviewControl[];
  viewport: Viewport;
  /** Boolean prop that opens the component over a backdrop. */
  backdropProp?: string;
  /** Elements the example passes as props, shown in the code line. */
  elementProps: ElementProp[];
}

const VIEWPORTS = [
  { id: "mobile", label: "Mobile", icon: Smartphone },
  { id: "desktop", label: "Desktop", icon: Monitor },
] as const;

/** Smallest pane height, by the viewport the component opens in, so switching doesn't resize the pane. */
const MIN_HEIGHT = { mobile: 480, desktop: 320 } as const;

const toValues = (
  controls: PreviewControl[],
  chosen: Record<string, string>,
): PreviewValues =>
  Object.fromEntries(
    controls.flatMap((c): [string, PreviewValues[string]][] => {
      const value = chosen[c.name] ?? c.defaultValue;
      // A text box that starts empty passes nothing until typed in, so the component's
      // own default applies. One cleared by the user passes "" (e.g. to hide a badge).
      if (c.kind !== "select" && value === "" && c.defaultValue === "")
        return [];
      // An emptied number box leaves the prop out, unless the component needs it.
      if (c.kind === "number") {
        if (value !== "") return [[c.prop, Number(value)]];
        return c.required ? [] : [[c.prop, undefined]];
      }
      return [[c.prop, c.boolean ? value === "true" : value]];
    }),
  );

/** The JSX the current choices amount to, e.g. `<Button label="Save" size="lg" />`. */
const toCode = (
  tag: string,
  controls: PreviewControl[],
  values: PreviewValues,
  elementProps: ElementProp[],
) => {
  const attrs: string[] = [];
  let children: string | null = null;
  for (const c of controls) {
    if (c.slotCode && !(c.prop in values)) children = c.slotCode;
    if (c.extra || values[c.prop] === undefined) continue;
    // Leave out values the component uses anyway.
    if (c.kind === "select" && String(values[c.prop]) === c.componentDefault)
      continue;
    const value = values[c.prop]!;
    if (c.prop === "children") children = String(value);
    else if (value === true) attrs.push(c.prop);
    else if (value === false) attrs.push(`${c.prop}={false}`);
    else if (typeof value === "number") attrs.push(`${c.prop}={${value}}`);
    else attrs.push(`${c.prop}=${JSON.stringify(value)}`);
  }
  for (const { name, by, code } of elementProps) {
    const element =
      typeof code === "string" ? code : code[String(by && values[by])];
    if (element) attrs.push(`${name}={${element}}`);
  }
  const open = attrs.length ? `<${tag} ${attrs.join(" ")}` : `<${tag}`;
  return children === null ? `${open} />` : `${open}>${children}</${tag}>`;
};

/**
 * The live preview on a component page: one instance of the component on the grid,
 * with a Mobile/Desktop toggle and a small dropdown for each variant prop.
 */
const ComponentPreview = (props: Props) => {
  const {
    name,
    tag,
    controls,
    viewport: initialViewport,
    backdropProp,
    elementProps,
  } = props;
  const selects = controls.filter((c) => c.kind === "select");
  const texts = controls.filter((c) => c.kind !== "select");

  const [viewport, setViewport] = useState<Viewport>(initialViewport);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const values = toValues(controls, chosen);
  const code = toCode(tag, controls, values, elementProps);
  const query = toQuery(values);
  const minHeight = MIN_HEIGHT[initialViewport];

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-line">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-3 py-2.5">
          <div
            role="group"
            aria-label="Viewport"
            className="flex rounded-md border border-line p-0.5"
          >
            {VIEWPORTS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={viewport === id}
                onClick={() => setViewport(id)}
                className={`inline-flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 text-xs transition-colors ${
                  viewport === id
                    ? "bg-blue text-paper"
                    : "text-muted hover:text-ink"
                }`}
              >
                <Icon size={13} strokeWidth={1.75} aria-hidden />
                {label}
              </button>
            ))}
          </div>

          {selects.map((control) => (
            <label key={control.name} className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-muted">
                {control.name}
              </span>
              <span className="relative">
                <select
                  value={chosen[control.name] ?? control.defaultValue}
                  onChange={(e) =>
                    setChosen((prev) => ({
                      ...prev,
                      [control.name]: e.target.value,
                    }))
                  }
                  className="h-7 cursor-pointer appearance-none rounded-md border border-line bg-paper py-0 pl-2.5 pr-7 text-xs text-ink transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-blue"
                >
                  {control.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={12}
                  strokeWidth={1.75}
                  aria-hidden
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted"
                />
              </span>
            </label>
          ))}

          <a
            href={`../../preview/${name}/${query ? `?${query}` : ""}`}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1 text-xs text-muted transition-colors hover:text-ink"
          >
            Open
            <ArrowUpRight size={13} strokeWidth={1.75} aria-hidden />
          </a>
        </div>

        {/* Text and number props, one box each */}
        {texts.length > 0 && (
          <div className="grid gap-x-4 gap-y-2 border-b border-line px-3 py-2.5 sm:grid-cols-2">
            {texts.map((control) => (
              <label
                key={control.name}
                className="flex min-w-0 items-center gap-2"
              >
                <span className="w-28 shrink-0 truncate font-mono text-[11px] text-muted">
                  {control.name}
                </span>
                <input
                  type={control.kind === "number" ? "number" : "text"}
                  step="any"
                  placeholder={control.slotCode}
                  value={chosen[control.name] ?? control.defaultValue}
                  onChange={(e) =>
                    setChosen((prev) => ({
                      ...prev,
                      [control.name]: e.target.value,
                    }))
                  }
                  className="h-7 min-w-0 flex-1 rounded-md border border-line bg-paper px-2.5 text-xs text-ink transition-colors placeholder:text-muted hover:bg-card focus-visible:outline-2 focus-visible:outline-blue"
                />
              </label>
            ))}
          </div>
        )}

        <PreviewFrame
          name={name}
          title={`${name} preview`}
          viewport={viewport}
          fullWidth={!!backdropProp && values[backdropProp] === true}
          minHeight={minHeight}
          values={values}
        />

        {/* The code for what the frame shows */}
        <div className="flex items-center gap-2 border-t border-line pl-4 pr-1">
          <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-3 font-mono text-[12px] text-ink">
            {code}
          </code>
          <CopyButton value={code} />
        </div>
      </div>
    </>
  );
};

export default ComponentPreview;
