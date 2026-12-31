import type { ComponentProps } from "react";
import TextButton from "@/components/kai/text-button";

export default function TextButtonExample(
  props: Partial<ComponentProps<typeof TextButton>>,
) {
  return <TextButton label="View all" {...props} />;
}
