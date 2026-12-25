import type { ComponentProps } from "react";
import BodyStack from "@/components/kai/body-stack";

export default function BodyStackExample(
  props: Partial<ComponentProps<typeof BodyStack>>,
) {
  const { children = "The quick brown fox jumps over the lazy dog.", ...rest } =
    props;
  return <BodyStack {...rest}>{children}</BodyStack>;
}
