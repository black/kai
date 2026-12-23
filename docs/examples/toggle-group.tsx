import type { ComponentProps } from "react";
import ToggleGroup from "@/components/kai/toggle-group";

const items = [1, 2, 3].map((n) => ({ value: `${n}`, label: `Label ${n}` }));

export default function ToggleGroupExample(
  props: Partial<ComponentProps<typeof ToggleGroup>>,
) {
  return <ToggleGroup ariaLabel="Options" items={items} {...props} />;
}
