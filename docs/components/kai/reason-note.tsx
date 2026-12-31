import type { ReactNode } from "react";
import IconButton from "./icon-button";
import Label from "./label";
import TitleStack from "./title-stack";
import TextButton from "./text-button";
import { Delete } from "@nine-thirty-five/material-symbols-react/outlined/300";

interface Props {
  /** Heading at the top left. */
  title?: string;
  /** Status label next to the delete button, e.g. "Audio Note". Pass an empty string to hide it. */
  label?: string;
  /** 16px icon in the status label, e.g. a microphone for an audio note. */
  labelIcon?: ReactNode;
  labelTone?: "positive" | "warning" | "danger" | "neutral" | "highlight";
  /** The note itself, usually a Reasons View. The card is as tall as its content. */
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
    labelIcon,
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
            {label && <Label label={label} tone={labelTone} icon={labelIcon} />}
            {showDelete && (
              <IconButton
                icon={<Delete />}
                label={deleteLabel}
                type="destructive"
                appearance="standard"
                onClick={onDelete}
              />
            )}
          </div>
        </div>
        <div className="w-full">{children}</div>
        {showTranscript && (
          <TextButton
            type="secondary"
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

// @kai/reason-note 1.1.1
