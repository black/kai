import Checkbox from "@/components/kai/checkbox";

export default function CheckboxExample() {
  return (
    <div className="flex flex-wrap justify-center gap-10">
      <Checkbox label="Patient" />
      <Checkbox label="Patient" defaultChecked />
    </div>
  );
}
