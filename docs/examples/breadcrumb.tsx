import type { ComponentProps } from "react";
import Breadcrumb from "@/components/kai/breadcrumb";

const path = [
  { label: "Home", href: "#" },
  { label: "Documentation", href: "#" },
  { label: "Themes", href: "#" },
  { label: "GitHub", href: "#" },
  { label: "Components", href: "#" },
  { label: "Breadcrumb" },
];

export default function BreadcrumbExample(
  props: Partial<ComponentProps<typeof Breadcrumb>>,
) {
  // Longer than four, so the middle pages fold. Room below for their menu.
  return (
    <div className="pb-32 pt-4">
      <Breadcrumb items={path} {...props} />
    </div>
  );
}
