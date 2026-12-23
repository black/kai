import type { ComponentProps } from "react";
import ListItem from "@/components/kai/list-item";

export default function ListItemExample(
  props: Partial<ComponentProps<typeof ListItem>>,
) {
  // Clear the badge text to hide the badge.
  return <ListItem label="Dashboard" badge="Label" href="#" {...props} />;
}
