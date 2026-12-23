import type { ComponentProps } from "react";
import Appbar from "@/components/kai/appbar";
import { programs } from "./programs";

export default function AppbarExample(
  props: Partial<ComponentProps<typeof Appbar>>,
) {
  return (
    // Leaves room for the open dropdown.
    <div className="min-h-104 w-full">
      <Appbar
        title="Dashboard"
        programs={programs}
        defaultProgram={programs[0]!.id}
        onProgramOpen={() => {}}
        {...props}
      />
    </div>
  );
}
