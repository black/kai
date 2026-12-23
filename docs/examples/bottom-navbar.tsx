import type { ComponentProps } from "react";
import {
  AddCircle,
  Group,
  Home,
  MoreHoriz,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import BottomNavbar from "@/components/kai/bottom-navbar";

const items = [
  { value: "home", label: "Home", icon: <Home /> },
  { value: "register", label: "Register", icon: <AddCircle /> },
  { value: "patients", label: "Patients", icon: <Group /> },
  { value: "more", label: "More", icon: <MoreHoriz /> },
];

export default function BottomNavbarExample(
  props: Partial<ComponentProps<typeof BottomNavbar>>,
) {
  return <BottomNavbar items={items} {...props} />;
}
