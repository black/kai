"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";

export type PreviewValues = Record<
  string,
  string | number | boolean | undefined
>;

interface Props {
  name: string;
}

/** Message the docs page sends with the chosen control values. */
export const VALUES_MESSAGE = "kai-preview-values";
/** Message this page sends with its content height, so the frame can fit it. */
export const HEIGHT_MESSAGE = "kai-preview-height";
/** Message the docs page sends to ask for the height again. */
export const HEIGHT_REQUEST = "kai-preview-height-request";

/** Reads `?size=sm&disabled=true&value:number=5` into props; "true"/"false" become booleans. */
export const parseValues = (search: string): PreviewValues => {
  const values: PreviewValues = {};
  for (const [key, value] of new URLSearchParams(search)) {
    if (key.endsWith(":number"))
      values[key.slice(0, -":number".length)] = Number(value);
    else
      values[key] = value === "true" ? true : value === "false" ? false : value;
  }
  return values;
};

/**
 * Inside the preview iframe: renders `examples/<name>.tsx` once, with the values the
 * docs page picks in its toolbar. Being a separate page gives the preview a real
 * viewport, so mobile really is 375px wide and overlays cover only the frame.
 */
const PreviewHost = (props: Props) => {
  const { name } = props;

  const [Example, setExample] = useState<ComponentType<PreviewValues> | null>(
    null,
  );
  const [values, setValues] = useState<PreviewValues | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    import(`@/examples/${name}.tsx`).then((mod) => {
      if (cancelled) return;
      setExample(() => mod.default);
      // Starting values come from the URL; later ones arrive as messages.
      setValues((current) => current ?? parseValues(window.location.search));
    });
    return () => {
      cancelled = true;
    };
  }, [name]);

  // Values the docs page picks in its toolbar.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === VALUES_MESSAGE) setValues(event.data.values);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Follow the docs page's light/dark theme.
  useEffect(() => {
    if (window.parent === window) return;
    let parentRoot: HTMLElement;
    try {
      parentRoot = window.parent.document.documentElement;
    } catch {
      return;
    }
    const sync = () =>
      document.documentElement.classList.toggle(
        "dark",
        parentRoot.classList.contains("dark"),
      );
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(parentRoot, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  // Report the content height whenever it changes. The content is measured, not the
  // page, because the page stretches to the frame and would never shrink.
  useEffect(() => {
    const el = ref.current;
    const canvas = el?.parentElement;
    if (!el || !canvas || window.parent === window) return;
    const post = () => {
      const style = getComputedStyle(canvas);
      const height =
        el.offsetHeight +
        parseFloat(style.paddingTop) +
        parseFloat(style.paddingBottom);
      window.parent.postMessage(
        { type: HEIGHT_MESSAGE, name, height },
        window.location.origin,
      );
    };
    post();
    const observer = new ResizeObserver(post);
    observer.observe(el);
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === HEIGHT_REQUEST) post();
    };
    window.addEventListener("message", onMessage);
    return () => {
      observer.disconnect();
      window.removeEventListener("message", onMessage);
    };
  }, [name]);

  return (
    <>
      <div className="bg-grid flex min-h-screen items-center justify-center p-6 sm:p-10">
        <div ref={ref} className="flex w-full flex-col items-center">
          {/* Keyed by the values, so uncontrolled props such as `defaultSelected` apply on every change. */}
          {Example && values ? (
            <Example key={JSON.stringify(values)} {...values} />
          ) : null}
        </div>
      </div>
    </>
  );
};

export default PreviewHost;
