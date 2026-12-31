import {
  ArrowDownward,
  ArrowOutward,
  ArrowUpward,
  SearchActivity,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import AnimatedNumber from "./animated-number";
import Label from "./label";
import IconButton from "./icon-button";
import Tooltip from "./tooltip";

interface Props {
  /** Card heading. */
  title: string;
  /** Main metric. Like the other numbers, it counts to each new value. */
  value: number;
  /** Unit after the value, e.g. "d" for days or "%". The change gets it too, except "%". */
  unit?: string;
  /** Change from the previous period, next to the value: 123 shows as "+123", -5 with an arrow down. Hidden when omitted. */
  change?: number;
  /** "default" shows the pending count and conversion rate; "text-footer" shows a line of text. */
  variant?: "default" | "text-footer";
  /** Pending count in the footer (default variant). */
  pending?: number;
  /** Conversion rate pill in percent: 14 shows as "14%" (default variant). Hidden when omitted. */
  conversionRate?: number;
  /** Footer text (text-footer variant). */
  footerText?: string;
  /** Show the arrow button in the top-right corner. */
  showMore?: boolean;
  /** Called when the card is clicked anywhere, or its arrow button is used. Needs `showMore`. */
  onMoreClick?: () => void;
  /** Accessible name of the arrow button. Defaults to "Open" and the title. */
  moreLabel?: string;
}

const KpiCard = (props: Props) => {
  /* Extract properties */
  const {
    title,
    value,
    unit = "",
    change,
    variant = "default",
    pending,
    conversionRate,
    footerText,
    showMore = true,
    onMoreClick,
    moreLabel = `Open ${title}`,
  } = props;

  /* Business logic */
  const isDefault = variant === "default";
  const clickable = showMore && onMoreClick !== undefined;
  const ChangeArrow =
    change !== undefined && change < 0 ? ArrowDownward : ArrowUpward;
  // The parts with a tooltip can be focused, so it also shows with the keyboard.
  const hintClass =
    "inline-flex items-center rounded-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ring)";

  return (
    <>
      {/* The arrow button is the control for keyboards and screen readers. Its click reaches the card too, so only the card handles it. */}
      <div
        onClick={clickable ? onMoreClick : undefined}
        className={`flex h-[170px] w-[250px] flex-col gap-4 rounded-lg border border-(--border) bg-(--card) p-4 text-(--foreground) ${
          clickable
            ? "cursor-pointer transition-colors hover:bg-(--accent) active:bg-(--bg-state-pressed)"
            : ""
        }`}
      >
        <div className="flex min-h-8 w-full items-center justify-between">
          <p className="min-w-0 flex-1 truncate text-sm font-medium leading-5 tracking-[0.4px]">
            {title}
          </p>
          {showMore && (
            <IconButton
              icon={<ArrowOutward />}
              label={moreLabel}
              type="secondary"
              appearance="standard"
            />
          )}
        </div>

        <div className="flex w-full flex-col gap-3 overflow-clip">
          <div className="flex items-center">
            <p className="whitespace-nowrap text-3xl font-semibold leading-9">
              <AnimatedNumber value={value} />
              {unit}
            </p>
            {change !== undefined && (
              <Tooltip label="Change from the previous period">
                <span tabIndex={0} className={hintClass}>
                  <ChangeArrow className="block size-4 text-(--fg-accent-brand)" />
                  <span className="whitespace-nowrap text-xs font-semibold leading-4 tracking-[0.4px] text-(--fg-accent-brand)">
                    {change > 0 ? "+" : change < 0 ? "−" : ""}
                    <AnimatedNumber value={Math.abs(change)} />
                    {unit !== "%" && unit}
                  </span>
                </span>
              </Tooltip>
            )}
          </div>

          <div className="h-px w-full bg-(--border)" />

          <div className="flex w-full items-center justify-between">
            {isDefault ? (
              <>
                {pending !== undefined && (
                  <Tooltip label="Pending" direction="up">
                    <span tabIndex={0} className={`gap-2 ${hintClass}`}>
                      <SearchActivity className="block size-5 text-(--muted-foreground)" />
                      <span className="whitespace-nowrap text-base font-medium leading-6 text-(--muted-foreground)">
                        <AnimatedNumber value={pending} />
                      </span>
                    </span>
                  </Tooltip>
                )}
                {conversionRate !== undefined && (
                  <Tooltip label="Conversion rate" direction="up">
                    <span tabIndex={0} className={hintClass}>
                      <Label
                        tone="highlight"
                        role="CR"
                        label={
                          <>
                            <AnimatedNumber value={conversionRate} />%
                          </>
                        }
                      />
                    </span>
                  </Tooltip>
                )}
              </>
            ) : (
              <p className="min-w-0 flex-1 text-xs font-semibold leading-4 text-(--muted-foreground)">
                {footerText}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default KpiCard;

// @kai/kpi-card 2.1.0
