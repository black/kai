import { AlertTriangle, Check, Info, Minus, X } from "lucide-react";
import Label from "@/components/kai/label";

const tones = [
  { tone: "positive", icon: <Check /> },
  { tone: "warning", icon: <AlertTriangle /> },
  { tone: "danger", icon: <X /> },
  { tone: "neutral", icon: <Minus /> },
  { tone: "highlight", icon: <Info /> },
] as const;

export default function LabelExample() {
  return (
    <div className="grid grid-cols-3 items-center justify-items-center gap-x-10 gap-y-6">
      {tones.flatMap(({ tone, icon }) => [
        <Label key={`${tone}-label`} tone={tone} label="Label" />,
        <Label key={`${tone}-role`} tone={tone} role="Role" label="Label" />,
        <Label key={`${tone}-icon`} tone={tone} icon={icon} label="Label" />,
      ])}
    </div>
  );
}
