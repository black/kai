import type { ComponentProps } from "react";
import OptionCard from "@/components/kai/option-card";

export default function OptionCardExample(
  props: Partial<ComponentProps<typeof OptionCard>>,
) {
  // Clear the badge text to hide the badge.
  return <OptionCard label="Dashboard" badge="Label" href="#" {...props} />;
}
