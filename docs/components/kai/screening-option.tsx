import type { ReactNode } from "react";
import { ChevronRight } from "@nine-thirty-five/material-symbols-react/outlined/300";
import BodyStack from "./body-stack";
import TitleStack from "./title-stack";

interface Props {
  /** Name of the screening. */
  label: string;
  /** "default" is a card with a picture and a second line, "pop-up" a tinted row for lists in a Bottom Sheet. */
  type?: "default" | "pop-up";
  /** Second line, e.g. the tool used. Default type only. */
  description?: string;
  /** Picture of the screening, an svg or img shown at 34px. Default type only. */
  icon?: ReactNode;
  /** Makes the option a link. */
  href?: string;
  /** Makes the option a button. */
  onClick?: () => void;
}

const types = {
  default: {
    box: "gap-4 rounded-lg border border-(--border) bg-(--card) p-3",
    hover: "hover:bg-(--accent) active:bg-(--bg-state-pressed)",
    chevron: "text-(--fg-content-subtle)",
  },
  "pop-up": {
    box: "gap-2 rounded-md bg-(--bg-primary-subtle) py-4 pr-2 pl-4 text-(--fg-accent-brand)",
    hover: "hover:bg-(--bg-primary-subtle-hover) active:opacity-80",
    chevron: "opacity-30",
  },
};

const ScreeningOption = (props: Props) => {
  /* Extract properties */
  const { label, type = "default", description, icon, href, onClick } = props;

  /* Business logic */
  const { box, hover, chevron } = types[type];
  const interactive = href !== undefined || onClick !== undefined;
  const className = `flex w-full items-center text-left ${box} ${
    interactive
      ? `cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-(--ring) ${hover}`
      : ""
  }`;

  const content = (
    <>
      {type === "pop-up" ? (
        <span className="min-w-0 flex-1 text-sm leading-5 break-words">
          {label}
        </span>
      ) : (
        <>
          {icon != null && (
            <span
              aria-hidden
              className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-(--muted) text-(--foreground) [&>*]:size-8.5"
            >
              {icon}
            </span>
          )}
          <span className="flex min-w-0 flex-1 flex-col break-words">
            <TitleStack as="span" size="sm" title={label} />
            {description && (
              <BodyStack as="span" size="sm" type="secondary">
                {description}
              </BodyStack>
            )}
          </span>
        </>
      )}
      <ChevronRight className={`block size-6 shrink-0 ${chevron}`} />
    </>
  );

  return (
    <>
      {href !== undefined ? (
        <a href={href} onClick={onClick} className={className}>
          {content}
        </a>
      ) : onClick ? (
        <button type="button" onClick={onClick} className={className}>
          {content}
        </button>
      ) : (
        <div className={className}>{content}</div>
      )}
    </>
  );
};

export default ScreeningOption;

// @kai/screening-option 1.0.0
