"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type Direction = "down" | "up" | "left" | "right";

interface Props {
  /** The extra information, in a few words. */
  label: string;
  /** Where the arrow points: "down" puts the tooltip above the element, "left" to the right of it. It flips when there is no room. */
  direction?: Direction;
  /** The element it describes, such as a button. The tooltip shows on hover and keyboard focus. */
  children: ReactNode;
}

/* The arrow pointing up, with rounded corners. The sideways one is a little narrower. */
const upright = {
  width: 21,
  path: "M9.156 1.219c.763-.692 1.926-.692 2.688 0l3.912 3.55c1.355 1.229.485 3.481-1.344 3.481H6.588c-1.829 0-2.699-2.252-1.344-3.481l3.912-3.55Z",
};
const sideways = {
  width: 17,
  path: "M7.008 1.672c.795-.891 2.189-.891 2.984 0l2.897 3.246c1.15 1.289.235 3.332-1.493 3.332H5.604c-1.728 0-2.643-2.043-1.493-3.332l2.897-3.246Z",
};

const directions = {
  down: {
    opposite: "up",
    gap: "pb-2",
    arrow: "-bottom-[5px] -translate-x-1/2 rotate-180",
    shape: upright,
  },
  up: {
    opposite: "down",
    gap: "pt-2",
    arrow: "-top-[5px] -translate-x-1/2",
    shape: upright,
  },
  left: {
    opposite: "right",
    gap: "pl-2",
    arrow: "left-[0.5px] -translate-1/2 -rotate-90",
    shape: sideways,
  },
  right: {
    opposite: "left",
    gap: "pr-2",
    arrow: "right-[0.5px] translate-x-1/2 -translate-y-1/2 rotate-90",
    shape: sideways,
  },
} as const;

/* Smallest distance to the edge of the screen. */
const EDGE = 4;

/* Where the tooltip goes: on the side with room, kept on screen, with the arrow at the element. */
const getPlace = (element: DOMRect, tip: DOMRect, direction: Direction) => {
  const { clientWidth, clientHeight } = document.documentElement;
  const fits = {
    down: element.top >= tip.height,
    up: element.bottom + tip.height <= clientHeight,
    left: element.right + tip.width <= clientWidth,
    right: element.left >= tip.width,
  };
  const { opposite } = directions[direction];
  const side = !fits[direction] && fits[opposite] ? opposite : direction;

  if (side === "down" || side === "up") {
    const center = element.left + element.width / 2;
    const left = Math.max(
      EDGE,
      Math.min(center - tip.width / 2, clientWidth - tip.width - EDGE),
    );
    const top = side === "down" ? element.top - tip.height : element.bottom;
    return { side, box: { left, top }, arrow: { left: center - left } };
  }
  const center = element.top + element.height / 2;
  const top = Math.max(
    EDGE,
    Math.min(center - tip.height / 2, clientHeight - tip.height - EDGE),
  );
  const left = side === "right" ? element.left - tip.width : element.right;
  return { side, box: { left, top }, arrow: { top: center - top } };
};

const Tooltip = (props: Props) => {
  /* Extract properties */
  const { label, direction = "down", children } = props;

  /* Business logic */
  const wrapper = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<ReturnType<typeof getPlace>>();
  const { gap, arrow, shape } = directions[place?.side ?? direction];

  // Screen readers read the label with the element, unless it is already the element's name.
  useEffect(() => {
    const element = wrapper.current?.firstElementChild;
    if (!element || element.getAttribute("aria-label") === label) return;
    element.setAttribute("aria-description", label);
    return () => element.removeAttribute("aria-description");
  }, [label]);

  // A popover is drawn above the whole page, so no card or sheet cuts it off.
  useLayoutEffect(() => {
    if (!open || !wrapper.current || !tip.current) return;
    tip.current.showPopover();
    setPlace(
      getPlace(
        wrapper.current.getBoundingClientRect(),
        tip.current.getBoundingClientRect(),
        direction,
      ),
    );
  }, [open, label, direction]);

  useEffect(() => {
    if (!open) return;
    const hide = () => setOpen(false);
    const hideOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    window.addEventListener("keydown", hideOnEscape);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
      window.removeEventListener("keydown", hideOnEscape);
    };
  }, [open]);

  return (
    <>
      <span
        ref={wrapper}
        className="inline-flex"
        onPointerEnter={(event) => setOpen(event.pointerType === "mouse")}
        onPointerLeave={() => setOpen(false)}
        onFocus={(event) => {
          if (event.target.matches(":focus-visible")) setOpen(true);
        }}
        onBlur={() => setOpen(false)}
      >
        {children}
        {open && (
          <span
            ref={tip}
            popover="manual"
            aria-hidden
            style={place?.box}
            className={`fixed inset-auto m-0 w-max max-w-60 overflow-visible border-0 bg-transparent transition-opacity starting:opacity-0 ${gap}`}
          >
            <span className="relative block min-w-18 rounded-lg bg-(--bg-surface-inverse) px-3 py-1.5 text-center text-xs leading-4 font-normal tracking-[0.1px] whitespace-normal text-(--primary-foreground)">
              {label}
              <svg
                width={shape.width}
                height={11}
                style={place?.arrow}
                className={`absolute fill-(--bg-surface-inverse) ${arrow}`}
              >
                <path d={shape.path} />
              </svg>
            </span>
          </span>
        )}
      </span>
    </>
  );
};

export default Tooltip;

// @kai/tooltip 1.0.0
