import type { ComponentProps } from "react";
import EnrolledBy from "@/components/kai/enrolled-by";

export default function EnrolledByExample(
  props: Partial<ComponentProps<typeof EnrolledBy>>,
) {
  return <EnrolledBy date="19 May, 2026" worker="Thanush" {...props} />;
}
