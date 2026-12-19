import KpiCard from "@/components/kai/kpi-card";

export default function KpiCardExample() {
  return (
    <div className="flex flex-wrap justify-center gap-6">
      <KpiCard title="Title" value="000" change="+123" pending="300" conversionRate="14%" />
      <KpiCard
        title="Title"
        value="000"
        change="+123"
        variant="text-footer"
        footerText="P90 9.0 days · 128 linked pairs"
      />
    </div>
  );
}
