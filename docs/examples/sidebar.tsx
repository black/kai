import type { ComponentProps } from "react";
import {
  CheckCircle,
  FilterList,
  Person,
  SpaceDashboard,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import Sidebar, { type SidebarGroup } from "@/components/kai/sidebar";
import logo from "./sidebar/logo.png";
import avatar from "./sidebar/avatar.png";

/* The AI mark from Figma. It isn't a Material Symbol, so it's passed as an SVG. */
const Sparkle = () => (
  <svg aria-hidden viewBox="0 0 20 20" fill="currentColor">
    <path d="M4.46015 8.91105C4.58237 8.91105 4.666 8.83394 4.67884 8.71832C4.91044 7.00295 4.96833 7.00295 6.74381 6.66247C6.85961 6.64318 6.94322 6.5661 6.94322 6.44403C6.94322 6.32839 6.85961 6.24486 6.74381 6.22559C4.96833 5.98147 4.90399 5.92363 4.67884 4.17616C4.666 4.06054 4.58237 3.97702 4.46015 3.97702C4.34435 3.97702 4.26072 4.06054 4.24784 4.18261C4.03557 5.90436 3.94549 5.89795 2.1829 6.22559C2.0671 6.2513 1.98347 6.32839 1.98347 6.44403C1.98347 6.57251 2.0671 6.64318 2.20862 6.66247C3.95836 6.94514 4.03557 6.99012 4.24784 8.70546C4.26072 8.83394 4.34435 8.91105 4.46015 8.91105ZM8.82163 16.023C8.98889 16.023 9.11111 15.9009 9.14325 15.7275C9.6 12.2068 10.0953 11.6736 13.5819 11.2881C13.7621 11.2688 13.8843 11.1339 13.8843 10.9669C13.8843 10.7998 13.7621 10.6713 13.5819 10.6457C10.0953 10.2602 9.6 9.72694 9.14325 6.20632C9.11111 6.03286 8.98889 5.91722 8.82163 5.91722C8.65437 5.91722 8.53215 6.03286 8.50643 6.20632C8.04968 9.72694 7.54793 10.2602 4.06771 10.6457C3.88118 10.6713 3.75896 10.7998 3.75896 10.9669C3.75896 11.1339 3.88118 11.2688 4.06771 11.2881C7.54148 11.7442 8.02394 12.2133 8.50643 15.7275C8.53215 15.9009 8.65437 16.023 8.82163 16.023Z" />
  </svg>
);

const user = {
  name: "User name",
  email: "user@example.com",
  avatar: avatar.src,
};

const groups: SidebarGroup[] = [
  {
    label: "Dashboard",
    items: [
      { label: "Overview", icon: <SpaceDashboard /> },
      {
        label: "Cascade & Outcomes",
        icon: <FilterList />,
        defaultExpanded: true,
        items: [
          { label: "Funnel" },
          { label: "Trends" },
          { label: "Diagnosis sub-types" },
        ],
      },
      {
        label: "Workers",
        icon: <Person />,
        defaultExpanded: true,
        items: [
          { value: "workers-overview", label: "Overview" },
          { label: "All Workers" },
        ],
      },
      {
        label: "Data Quality",
        icon: <CheckCircle />,
        items: [{ label: "Completeness" }, { label: "Timeliness" }],
      },
      {
        label: "Agreement & AI",
        icon: <Sparkle />,
        items: [{ label: "Agreement" }, { label: "AI review" }],
      },
    ],
  },
];

export default function SidebarExample(
  props: Partial<ComponentProps<typeof Sidebar>>,
) {
  return (
    <div className="flex h-[640px] self-start overflow-hidden rounded-lg border border-(--border)">
      <Sidebar
        groups={groups}
        defaultSelected="Overview"
        logo={logo.src}
        user={user}
        {...props}
      />
    </div>
  );
}
