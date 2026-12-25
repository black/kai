import type { ComponentProps } from "react";
import TitleStack from "@/components/kai/title-stack";

export default function TitleStackExample(
  props: Partial<ComponentProps<typeof TitleStack>>,
) {
  return <TitleStack title="Section Title" {...props} />;
}
