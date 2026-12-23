import type { ComponentProps } from "react";
import Chip from "@/components/kai/chip";

export default function ChipExample(
  props: Partial<ComponentProps<typeof Chip>>,
) {
  return <Chip title="Design" {...props} />;
}
