import type { ComponentProps } from "react";
import BodyText from "@/components/kai/body-text";

export default function BodyTextExample(
  props: Partial<ComponentProps<typeof BodyText>>,
) {
  const { children = "The quick brown fox jumps over the lazy dog.", ...rest } =
    props;
  return <BodyText {...rest}>{children}</BodyText>;
}
