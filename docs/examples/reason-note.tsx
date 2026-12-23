import type { ComponentProps } from "react";
import BodyText from "@/components/kai/body-text";
import ReasonNote from "@/components/kai/reason-note";

export default function ReasonNoteExample(
  props: Partial<ComponentProps<typeof ReasonNote>>,
) {
  const { children = "Your note goes here.", ...rest } = props;
  return (
    <ReasonNote {...rest}>
      <BodyText>{children}</BodyText>
    </ReasonNote>
  );
}
