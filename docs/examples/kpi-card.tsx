import type { ComponentProps } from "react";
import KpiCard from "@/components/kai/kpi-card";

export default function KpiCardExample(
  props: Partial<ComponentProps<typeof KpiCard>>,
) {
  return (
    <KpiCard
      title="Title"
      value={842}
      change={123}
      pending={300}
      conversionRate={14}
      footerText="P90 9.0 days · 128 linked pairs"
      onMoreClick={() => {}}
      {...props}
    />
  );
}
