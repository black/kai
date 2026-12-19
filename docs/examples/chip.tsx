import Chip from "@/components/kai/chip";

export default function ChipExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Chip title="Design" defaultSelected />
      <Chip title="Engineering" />
      <Chip title="Research" />
    </div>
  );
}
