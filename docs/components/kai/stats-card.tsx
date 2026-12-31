import { ArrowOutward } from "@nine-thirty-five/material-symbols-react/outlined/300";
import AnimatedNumber from "./animated-number";

interface Props {
  /** The number, e.g. 124. It counts to each new value. */
  value: number;
  /** What the number counts. Shows up to two lines. */
  title: string;
  /** Colours the card to show how the number is doing. */
  state?: "default" | "warning" | "danger" | "success";
  /** Makes the card a link and shows the arrow. */
  href?: string;
  /** Makes the card a button and shows the arrow. */
  onClick?: () => void;
}

const states = {
  default: "bg-(--background) text-(--foreground)",
  warning: "bg-(--bg-feedback-warning-subtle) text-(--fg-feedback-warning)",
  danger:
    "bg-(--bg-feedback-destructive-subtle) text-(--fg-feedback-destructive)",
  success: "bg-(--bg-feedback-success-subtle) text-(--fg-feedback-success)",
};

const StatsCard = (props: Props) => {
  /* Extract properties */
  const { value, title, state = "default", href, onClick } = props;

  /* Business logic */
  const interactive = href !== undefined || onClick !== undefined;
  const isDefault = state === "default";
  const className = `flex min-h-14 w-full items-start justify-between gap-2 rounded-lg p-2 text-left ${states[state]} ${
    interactive
      ? `cursor-pointer focus-visible:outline-2 focus-visible:outline-(--ring) ${
          isDefault
            ? "transition-colors hover:bg-(--accent) active:bg-(--bg-state-pressed)"
            : "transition-opacity hover:opacity-90 active:opacity-80"
        }`
      : ""
  }`;

  const content = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="truncate text-[22px] font-medium leading-7">
          <AnimatedNumber value={value} />
        </span>
        <span
          className={`line-clamp-2 text-xs font-normal leading-4 tracking-[0.4px] ${
            isDefault ? "text-(--fg-content-subtle)" : ""
          }`}
        >
          {title}
        </span>
      </span>
      {interactive && <ArrowOutward className="block size-6 shrink-0" />}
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

export default StatsCard;

// @kai/stats-card 2.0.0
