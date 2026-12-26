import type { ReactNode } from "react";
import Button from "./button";
import Label from "./label";
import TitleStack from "./title-stack";
import { Delete } from "@nine-thirty-five/material-symbols-react/outlined/300";

interface Props {
  /** Heading at the top left. */
  title?: string;
  /** Status label next to the delete button, e.g. "Audio Note". Pass an empty string to hide it. */
  label?: string;
  labelTone?: "positive" | "warning" | "danger" | "neutral" | "highlight";
  /** The note itself, such as an audio player or text. The slot is at least 144px tall. */
  children?: ReactNode;
  /** Shows the delete button. */
  showDelete?: boolean;
  onDelete?: () => void;
  deleteLabel?: string;
  /** Shows the "View Transcript" button under the content. */
  showTranscript?: boolean;
  onViewTranscript?: () => void;
  transcriptLabel?: string;
}

const ReasonNote = (props: Props) => {
  /* Extract properties */
  const {
    title = "Reason",
    label = "Audio Note",
    labelTone = "positive",
    children,
    showDelete = true,
    onDelete,
    deleteLabel = "Delete note",
    showTranscript = true,
    onViewTranscript,
    transcriptLabel = "View Transcript",
  } = props;

  /* Business logic */

  return (
    <>
      <div className="flex w-full flex-col items-start gap-4 overflow-hidden rounded-lg border border-(--border) bg-(--card) p-4">
        <div className="flex w-full items-center gap-4">
          <div className="min-w-0 flex-1">
            <TitleStack title={title} size="sm" as="h3" />
          </div>
          <div className="flex shrink-0 items-center gap-4">
            {label && <Label label={label} tone={labelTone} />}
            {showDelete && (
              <button
                type="button"
                aria-label={deleteLabel}
                onClick={onDelete}
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-(--bg-state-transparent) transition-colors hover:bg-(--accent) active:bg-(--bg-state-pressed) focus-visible:outline-2 focus-visible:outline-(--ring)"
              >
                <Delete className="block size-4 text-(--fg-feedback-destructive)" />
              </button>
            )}
          </div>
        </div>
        <div className="min-h-36 w-full">{children}</div>
        {showTranscript && (
          <Button
            variant="ghost"
            size="sm"
            label={transcriptLabel}
            onClick={onViewTranscript}
          />
        )}
      </div>
    </>
  );
};

export default ReasonNote;

// @kai/reason-note 1.0.1
