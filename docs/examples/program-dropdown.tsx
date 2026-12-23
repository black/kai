import type { ComponentProps } from "react";
import ProgramDropdown from "@/components/kai/program-dropdown";
import { programs } from "./programs";

export default function ProgramDropdownExample(
  props: Partial<ComponentProps<typeof ProgramDropdown>>,
) {
  return (
    // Leaves room for the open panel.
    <div className="min-h-96 w-full">
      <ProgramDropdown
        programs={programs}
        onProgramOpen={() => {}}
        {...props}
      />
    </div>
  );
}
