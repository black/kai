import SectionHeader from "@/components/kai/section-header";

const sizes = ["xs", "sm", "md", "lg"] as const;
const types = ["primary", "secondary"] as const;

export default function SectionHeaderExample() {
  return (
    <div className="grid grid-cols-2 items-center gap-x-12 gap-y-6 sm:grid-cols-4">
      {types.flatMap((type) =>
        sizes.map((size) => (
          <SectionHeader key={`${type}-${size}`} title="Section Title" size={size} type={type} />
        )),
      )}
    </div>
  );
}
