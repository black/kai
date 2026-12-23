"use client";

import { useEffect, useRef, useState } from "react";
import {
  HEIGHT_MESSAGE,
  HEIGHT_REQUEST,
  VALUES_MESSAGE,
  type PreviewValues,
} from "@/components/ui/PreviewHost";
import type { Viewport } from "@/lib/preview";

interface Props {
  /** Component whose example is shown. */
  name: string;
  /** Accessible name of the frame. */
  title: string;
  viewport: Viewport;
  /** Fill the pane whatever the viewport, so a backdrop covers all of it. */
  fullWidth?: boolean;
  /** Smallest height in px; the frame grows to fit taller content. */
  minHeight: number;
  /** Props passed to the example. Leave out to show it exactly as written. */
  values?: PreviewValues;
  /** Wait to load until the frame is near the screen. */
  lazy?: boolean;
}

const MOBILE_WIDTH = 375;

export const toQuery = (values: PreviewValues) =>
  new URLSearchParams(
    Object.entries(values).map(([k, v]) => [k, String(v)]),
  ).toString();

/**
 * A component's example running in a see-through iframe, so it gets a real viewport.
 * The grid belongs to this pane and never changes; only the frame gets narrower.
 */
const PreviewFrame = (props: Props) => {
  const {
    name,
    title,
    viewport,
    fullWidth = false,
    minHeight,
    values,
    lazy = false,
  } = props;

  const [height, setHeight] = useState(0);
  const frameRef = useRef<HTMLIFrameElement>(null);

  const query = values ? toQuery(values) : "";
  // The frame loads once with the starting values; later changes are posted to it.
  const [src] = useState(
    () => `../../preview/${name}/${query ? `?${query}` : ""}`,
  );
  const latest = useRef(values);

  const send = (message: object) =>
    frameRef.current?.contentWindow?.postMessage(
      message,
      window.location.origin,
    );
  const postValues = () => {
    if (latest.current) send({ type: VALUES_MESSAGE, values: latest.current });
  };

  useEffect(() => {
    latest.current = values;
    postValues();
    // `query` changes exactly when the values do.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      // A page can hold several frames, so only listen to this one.
      if (event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type === HEIGHT_MESSAGE) setHeight(event.data.height);
    };
    window.addEventListener("message", onMessage);
    // The frame may have loaded, and reported its height, before this ran.
    send({ type: HEIGHT_REQUEST });
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <>
      <div className="bg-grid">
        <iframe
          ref={frameRef}
          src={src}
          onLoad={postValues}
          loading={lazy ? "lazy" : undefined}
          title={title}
          className="mx-auto block w-full"
          style={{
            maxWidth:
              viewport === "mobile" && !fullWidth ? MOBILE_WIDTH : undefined,
            height: Math.ceil(Math.max(minHeight, height)),
          }}
        />
      </div>
    </>
  );
};

export default PreviewFrame;
