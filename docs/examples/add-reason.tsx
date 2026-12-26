"use client";

import { useState, type ComponentProps } from "react";
import {
  Chat,
  Check,
  Mic,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import AddReason from "@/components/kai/add-reason";
import ReasonNote from "@/components/kai/reason-note";
import ReasonsView from "@/components/kai/reasons-view";

type Props = Partial<ComponentProps<typeof AddReason>> & {
  selection?: "none" | "some";
};

type Reason =
  | { type: "dropdown"; items: string[] }
  | { type: "text"; text: string }
  | { type: "audio"; text: string; tags: string[] };

const reasons = [
  "Patient not at home",
  "Moved to another village",
  "Refused the visit",
  "Other appointment",
];

/* How the reason was given sets the label of the saved note. */
const labels = {
  dropdown: { label: "Selected", labelIcon: <Check /> },
  text: { label: "Text", labelIcon: <Chat /> },
  audio: { label: "Audio Note", labelIcon: <Mic /> },
};

/* In an app, open the Audio Recorder here and use the summary of the recording. */
const recorded: Reason = {
  type: "audio",
  text: "The patient reports reduced pain but continued discomfort while eating. Advised to continue medication and avoid spicy food.",
  tags: ["Pain", "Eating", "Medication"],
};

export default function AddReasonExample(props: Props) {
  const { selection = "none", ...rest } = props;
  const [reason, setReason] = useState<Reason | null>(null);

  // Once a reason is given, it is shown as a note. Deleting the note starts again.
  if (reason) {
    return (
      <ReasonNote
        {...labels[reason.type]}
        showTranscript={reason.type === "audio"}
        onDelete={() => setReason(null)}
      >
        <ReasonsView {...reason} processing={false} />
      </ReasonNote>
    );
  }

  return (
    <AddReason
      reasons={reasons}
      defaultValue={
        selection === "some" ? [reasons[1]!, reasons[2]!] : undefined
      }
      onAdd={(items) => setReason({ type: "dropdown", items })}
      onTextSubmit={(text) => setReason({ type: "text", text })}
      onMicClick={() => setReason(recorded)}
      {...rest}
    />
  );
}
