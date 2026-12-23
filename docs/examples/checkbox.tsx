import type { ComponentProps } from "react";
import Checkbox from "@/components/kai/checkbox";

export default function CheckboxExample(
  props: Partial<ComponentProps<typeof Checkbox>>,
) {
  return <Checkbox label="Patient" {...props} />;
}
