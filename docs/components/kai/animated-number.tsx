"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  /** The number to show. It counts up or down to each new value, and from 0 at first. */
  value: number;
  /**
   * Decimal places for numbers below 1,000: none for a whole number and 1 for others, unless set.
   * Larger numbers are shortened, e.g. 2.4k or 1.3M.
   */
  decimals?: number;
}

/** How long a count takes, in milliseconds. */
const DURATION = 700;

/** Below 1,000 in full; from there with one decimal at most: 2.4k, 10.5k, 1.3M. */
const formatNumber = (number: number, decimals: number) => {
  const size = Math.abs(number);
  const shorten = (unit: number, suffix: string) =>
    `${Math.round((number / unit) * 10) / 10}${suffix}`;

  if (size >= 999_950) return shorten(1_000_000, "M");
  if (size >= 999.5) return shorten(1_000, "k");
  // Adding 0 turns -0, which would show as "-0", into 0.
  return (Number(number.toFixed(decimals)) + 0).toFixed(decimals);
};

const AnimatedNumber = (props: Props) => {
  /* Extract properties */
  const { value, decimals } = props;

  /* Business logic */
  const places = decimals ?? (Number.isInteger(value) ? 0 : 1);
  const [shown, setShown] = useState(0);
  // The number on screen, so a change halfway carries on from there.
  const current = useRef(0);

  useEffect(() => {
    const from = current.current;
    if (from === value) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let start: number | undefined;
    let frame = requestAnimationFrame(function tick(now) {
      start ??= now;
      const progress = reduced ? 1 : Math.min(1, (now - start) / DURATION);
      const eased = 1 - (1 - progress) ** 3;
      current.current = progress < 1 ? from + (value - from) * eased : value;
      setShown(current.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{formatNumber(shown, places)}</>;
};

export default AnimatedNumber;

// @kai/animated-number 1.0.0
