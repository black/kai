import type { ReactNode } from "react";

interface Props {
  /** Text inside the tag. */
  label: string;
  /** 16px icon before the label. It inherits the text color. */
  iconLeft?: ReactNode;
  /** 16px icon after the label. It inherits the text color. */
  iconRight?: ReactNode;
}

const iconClass =
  "flex size-4 shrink-0 items-center justify-center [&>svg]:size-4";

const Tag = (props: Props) => {
  /* Extract properties */
  const { label, iconLeft, iconRight } = props;

  /* Business logic */

  return (
    <>
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-(--muted) px-2 py-1 text-xs leading-4 tracking-[0.4px] text-(--fg-content-subtle)">
        {iconLeft != null && (
          <span aria-hidden className={iconClass}>
            {iconLeft}
          </span>
        )}
        <span>{label}</span>
        {iconRight != null && (
          <span aria-hidden className={iconClass}>
            {iconRight}
          </span>
        )}
      </span>
    </>
  );
};

export default Tag;

// @kai/tag 2.1.1
