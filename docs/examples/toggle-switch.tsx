import type { ComponentProps } from "react";
import ToggleSwitch from "@/components/kai/toggle-switch";

export default function ToggleSwitchExample(
  props: Partial<ComponentProps<typeof ToggleSwitch>>,
) {
  return <ToggleSwitch label="Notifications" {...props} />;
}
