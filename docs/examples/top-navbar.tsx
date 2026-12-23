import type { ComponentProps } from "react";
import TopNavbar from "@/components/kai/top-navbar";

export default function TopNavbarExample(
  props: Partial<ComponentProps<typeof TopNavbar>>,
) {
  return <TopNavbar {...props} />;
}
