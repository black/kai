import type { ComponentProps } from "react";
import StatsCard from "@/components/kai/stats-card";

export default function StatsCardExample(
  props: Partial<ComponentProps<typeof StatsCard>>,
) {
  return (
    <div className="w-39">
      <StatsCard value="124" title="Scheduled" href="#scheduled" {...props} />
    </div>
  );
}
