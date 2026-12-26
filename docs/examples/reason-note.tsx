import type { ComponentProps } from "react";
import { Mic } from "@nine-thirty-five/material-symbols-react/outlined/300";
import BodyStack from "@/components/kai/body-stack";
import ReasonNote from "@/components/kai/reason-note";

export default function ReasonNoteExample(
  props: Partial<ComponentProps<typeof ReasonNote>>,
) {
  const { children = "Your note goes here.", ...rest } = props;
  return (
    <ReasonNote labelIcon={<Mic />} {...rest}>
      <BodyStack>{children}</BodyStack>
    </ReasonNote>
  );
}
