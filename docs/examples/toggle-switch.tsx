import ToggleSwitch from "@/components/kai/toggle-switch";

export default function ToggleSwitchExample() {
  return (
    <div className="flex items-center gap-10">
      <ToggleSwitch label="Notifications" defaultChecked />
      <ToggleSwitch label="Dark mode" />
    </div>
  );
}
