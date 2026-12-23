import type { ComponentProps } from "react";
import ReasonsView from "@/components/kai/reasons-view";

export default function ReasonsViewExample(
  props: Partial<ComponentProps<typeof ReasonsView>>,
) {
  return (
    <ReasonsView
      tags={["Pain", "Eating", "Medication", "Follow-up"]}
      items={[
        "Patient not at home",
        "Moved to another village",
        "Refused the visit",
      ]}
      {...props}
    />
  );
}
