import type { ComponentProps } from "react";
import { Home } from "@nine-thirty-five/material-symbols-react/outlined/300";
import BottomNavbarItem from "@/components/kai/bottom-navbar-item";

export default function BottomNavbarItemExample(
  props: Partial<ComponentProps<typeof BottomNavbarItem>>,
) {
  return <BottomNavbarItem label="Home" icon={<Home />} selected {...props} />;
}
