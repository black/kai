import type { ComponentProps } from "react";
import SectionHeader from "@/components/kai/section-header";

export default function SectionHeaderExample(
  props: Partial<ComponentProps<typeof SectionHeader>>,
) {
  return <SectionHeader title="Section Title" {...props} />;
}
