import type { ReactNode } from "react";

interface Props {
  /** Link text. */
  children: ReactNode;
  /** Destination URL. */
  href: string;
  /** 20px icon before the text. It inherits the link color. */
  iconLeft?: ReactNode;
  /** 20px icon after the text. It inherits the link color. */
  iconRight?: ReactNode;
  /** Open in a new tab. */
  newTab?: boolean;
  /** Render as non-interactive gray text. */
  disabled?: boolean;
}

const iconClass =
  "flex size-5 shrink-0 items-center justify-center [&>svg]:size-5";

const Link = (props: Props) => {
  /* Extract properties */
  const {
    children,
    href,
    iconLeft,
    iconRight,
    newTab = false,
    disabled = false,
  } = props;

  /* Business logic */
  // States map to CSS: hover and active (pressed) underline the text, visited keeps its own color.
  const state = disabled
    ? "pointer-events-none text-(--fg-content-disabled)"
    : "text-(--fg-link) visited:text-(--fg-link-visited) hover:text-(--fg-link-hover) active:text-(--fg-link-pressed)";
  const underline = disabled
    ? ""
    : "group-hover:underline group-active:underline";

  return (
    <>
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        target={newTab ? "_blank" : undefined}
        rel={newTab ? "noopener noreferrer" : undefined}
        className={`group inline-flex items-center gap-2.5 text-sm font-medium leading-5 tracking-[0.4px] ${state}`}
      >
        {iconLeft != null && (
          <span aria-hidden className={iconClass}>
            {iconLeft}
          </span>
        )}
        <span className={underline}>{children}</span>
        {iconRight != null && (
          <span aria-hidden className={iconClass}>
            {iconRight}
          </span>
        )}
      </a>
    </>
  );
};

export default Link;

// @kai/link 1.2.0
