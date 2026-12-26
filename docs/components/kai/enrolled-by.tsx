import Label from "./label";

interface Props {
  /** When the patient was enrolled, as text, e.g. "19 May, 2026". */
  date: string;
  dateLabel?: string;
  /** Who enrolled the patient. A long name is cut short. */
  worker?: string;
  workerLabel?: string;
}

const EnrolledBy = (props: Props) => {
  /* Extract properties */
  const { date, dateLabel = "Enrolled", worker, workerLabel = "By" } = props;

  return (
    <>
      <div className="flex w-full items-center justify-between gap-2">
        <span className="flex shrink-0">
          <Label role={dateLabel} label={date} tone="neutral" />
        </span>
        {worker && (
          <span className="flex min-w-0 items-center gap-1 text-xs leading-4 tracking-[0.4px]">
            <span className="shrink-0 text-(--fg-content-subtle)">
              {workerLabel}
            </span>
            <span
              aria-hidden
              className="block size-1 shrink-0 rounded-full bg-(--border)"
            />
            <span className="truncate text-(--fg-accent-brand)">{worker}</span>
          </span>
        )}
      </div>
    </>
  );
};

export default EnrolledBy;

// @kai/enrolled-by 1.0.0
