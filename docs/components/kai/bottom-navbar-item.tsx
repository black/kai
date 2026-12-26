import type { ReactNode } from "react";

interface Props {
  /** Text under the icon. Cut with "…" when it doesn't fit. */
  label: string;
  /** 24px icon. It inherits the item's text color. */
  icon: ReactNode;
  /** Marks the current page: brand colors, with a pill behind the icon. */
  selected?: boolean;
  /** Draw the pill when selected. Bottom Navbar turns this off and slides one shared pill instead. */
  showPill?: boolean;
  onClick?: () => void;
}

const BottomNavbarItem = (props: Props) => {
  /* Extract properties */
  const { label, icon, selected = false, showPill = true, onClick } = props;

  return (
    <>
      <button
        type="button"
        aria-current={selected ? "page" : undefined}
        onClick={onClick}
        className="relative isolate flex h-[42px] w-full max-w-[82px] cursor-pointer flex-col items-center justify-center gap-px rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring)"
      >
        {/* The selected item sits on a 56×26 pill behind its icon. */}
        {selected && showPill && (
          <span
            aria-hidden
            className="absolute top-[-1px] left-1/2 -z-10 h-[26px] w-14 max-w-full -translate-x-1/2 rounded-full bg-(--bg-primary-subtle)"
          />
        )}
        <span
          aria-hidden
          className={`flex size-6 shrink-0 items-center justify-center transition-colors duration-300 motion-reduce:transition-none [&>svg]:size-6 ${selected ? "text-(--primary)" : "text-(--foreground)"}`}
        >
          {icon}
        </span>
        <span
          className={`h-4 w-full truncate text-center text-[11px] leading-4 transition-colors duration-300 motion-reduce:transition-none ${
            selected ? "text-(--fg-accent-brand)" : "text-(--foreground)"
          }`}
        >
          {label}
        </span>
      </button>
    </>
  );
};

export default BottomNavbarItem;

// @kai/bottom-navbar-item 1.0.0
