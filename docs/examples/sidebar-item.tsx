import type { ComponentProps } from "react";
import { SpaceDashboard } from "@nine-thirty-five/material-symbols-react/outlined/300";
import SidebarItem from "@/components/kai/sidebar-item";

export default function SidebarItemExample(
  props: Partial<ComponentProps<typeof SidebarItem>>,
) {
  return (
    <div className="flex w-60 justify-center">
      <SidebarItem
        label="Overview"
        icon={props.nested ? undefined : <SpaceDashboard />}
        selected
        {...props}
      />
    </div>
  );
}
