import type { ReactNode } from "react";
import Label from "./label";
import BodyStack from "./body-stack";
import {
  ChevronRight,
  SpaceDashboard,
} from "@nine-thirty-five/material-symbols-react/outlined/300";

interface Props {
  label: string;
  /** 24px leading icon. Defaults to the dashboard icon from Figma in the brand colour. */
  icon?: ReactNode;
  /** Text of the status label on the right. Leave empty to hide it. */
  badge?: string;
  badgeTone?: "positive" | "warning" | "danger" | "neutral" | "highlight";
  /** The chevron that shows the card opens another screen. */
  showChevron?: boolean;
  /** Makes the card a link. */
  href?: string;
  /** Makes the card a button. */
  onClick?: () => void;
}

const OptionCard = (props: Props) => {
  /* Extract properties */
  const {
    label,
    icon,
    badge,
    badgeTone = "positive",
    showChevron = true,
    href,
    onClick,
  } = props;

  /* Business logic */
  const interactive = href !== undefined || onClick !== undefined;
  const className = `flex h-14 w-full items-center justify-between gap-4 rounded-lg bg-(--card) py-4 pr-2 pl-4 text-left ${
    interactive
      ? "cursor-pointer hover:bg-(--accent) active:bg-(--bg-state-pressed) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring)"
      : ""
  }`;

  const content = (
    <>
      <span className="flex min-w-0 flex-1 items-center gap-4">
        <span className="flex size-6 shrink-0 items-center justify-center text-(--fg-accent-brand)">
          {icon ?? <SpaceDashboard className="block size-6" />}
        </span>
        <span className="min-w-0 truncate whitespace-nowrap">
          <BodyStack as="span" size="md">
            {label}
          </BodyStack>
        </span>
      </span>
      {(badge || showChevron) && (
        <span className="flex shrink-0 items-center gap-4">
          {badge && <Label label={badge} tone={badgeTone} />}
          {showChevron && (
            <ChevronRight className="block size-6 text-(--fg-content-subtle)" />
          )}
        </span>
      )}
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

export default OptionCard;

// @kai/option-card 2.0.0
