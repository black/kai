"use client";

import { useState, type ComponentProps } from "react";
import AddReason from "@/components/kai/add-reason";
import BottomSheet from "@/components/kai/bottom-sheet";
import Button from "@/components/kai/button";

const reasons = [
  "Patient not at home",
  "Moved to another village",
  "Refused the visit",
  "Other appointment",
];

export default function BottomSheetExample(
  props: Partial<ComponentProps<typeof BottomSheet>>,
) {
  const { title = "Add reason", modal = true, children, ...rest } = props;
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Anything between the tags becomes the sheet's content.
  const content = children ?? (
    <AddReason reasons={reasons} onAdd={close} onTextSubmit={close} />
  );

  // In place, as in Figma.
  if (!modal) {
    return (
      <BottomSheet {...rest} title={title} modal={false}>
        {content}
      </BottomSheet>
    );
  }

  // Over the page.
  return (
    <>
      <Button
        variant="tertiary"
        label="Open bottom sheet"
        onClick={() => setOpen(true)}
      />
      <BottomSheet {...rest} title={title} open={open} onClose={close}>
        {content}
      </BottomSheet>
    </>
  );
}
