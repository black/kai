import arrowUpRightIcon from "./kpi-card/arrow-up-right.svg";
import arrowUpIcon from "./kpi-card/arrow-up.svg";
import pendingIcon from "./kpi-card/pending.svg";
import type { CSSProperties } from "react";
import Label from "./label";

/* Draws a single-colour SVG from Figma in the current text colour, so it follows the colour tokens. */
const maskStyle = (src: string): CSSProperties => ({
  maskImage: `url(${src})`,
  WebkitMaskImage: `url(${src})`,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
});

interface Props {
  /** Card heading. */
  title: string;
  /** Main metric. */
  value: string;
  /** Change next to the value, e.g. "+123". Hidden when omitted. */
  change?: string;
  /** "default" shows the pending count and conversion rate; "text-footer" shows a line of text. */
  variant?: "default" | "text-footer";
  /** Pending count in the footer (default variant). */
  pending?: string;
  /** Conversion rate pill, e.g. "14%" (default variant). Hidden when omitted. */
  conversionRate?: string;
  /** Footer text (text-footer variant). */
  footerText?: string;
  /** Show the arrow button in the top-right corner. */
  showMore?: boolean;
  /** Called when the arrow button is clicked. */
  onMoreClick?: () => void;
}

const KpiCard = (props: Props) => {
  /* Extract properties */
  const {
    title,
    value,
    change,
    variant = "default",
    pending,
    conversionRate,
    footerText,
    showMore = true,
    onMoreClick,
  } = props;

  /* Business logic */
  const isDefault = variant === "default";

  return (
    <>
      <div className="flex h-[170px] w-[250px] flex-col gap-4 rounded-lg border border-(--border) bg-(--card) p-4 text-(--foreground)">
        <div className="flex min-h-8 w-full items-center justify-between">
          <p className="min-w-0 flex-1 truncate text-sm font-medium leading-5 tracking-[0.4px]">{title}</p>
          {showMore && (
            <button
              type="button"
              aria-label={`Open ${title}`}
              onClick={onMoreClick}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-(--accent) active:bg-(--bg-state-pressed)"
            >
              <span aria-hidden style={maskStyle(arrowUpRightIcon.src)} className="block size-4 bg-current" />
            </button>
          )}
        </div>

        <div className="flex w-full flex-col gap-3 overflow-clip">
          <div className="flex items-center">
            <p className="whitespace-nowrap text-3xl font-semibold leading-9">{value}</p>
            {change && (
              <div className="flex items-center">
                <span aria-hidden style={maskStyle(arrowUpIcon.src)} className="block size-4 bg-(--fg-accent-brand)" />
                <p className="whitespace-nowrap text-xs font-semibold leading-4 tracking-[0.4px] text-(--fg-accent-brand)">
                  {change}
                </p>
              </div>
            )}
          </div>

          <div className="h-px w-full bg-(--border)" />

          <div className="flex w-full items-center justify-between">
            {isDefault ? (
              <>
                {pending && (
                  <div className="flex items-center gap-2">
                    <span aria-hidden style={maskStyle(pendingIcon.src)} className="block size-5 bg-(--muted-foreground)" />
                    <p className="whitespace-nowrap text-base font-medium leading-6 text-(--muted-foreground)">{pending}</p>
                  </div>
                )}
                {conversionRate && <Label tone="highlight" role="CR" label={conversionRate} />}
              </>
            ) : (
              <p className="min-w-0 flex-1 text-xs font-semibold leading-4 text-(--muted-foreground)">{footerText}</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default KpiCard;
