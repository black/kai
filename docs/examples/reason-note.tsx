import type { ComponentProps } from "react";
import BodyStack from "@/components/kai/body-stack";
import ReasonNote from "@/components/kai/reason-note";

export default function ReasonNoteExample(
  props: Partial<ComponentProps<typeof ReasonNote>>,
) {
  const { children = "Your note goes here.", ...rest } = props;
  return (
    <ReasonNote {...rest}>
      <BodyStack>{children}</BodyStack>
    </ReasonNote>
  );
}
