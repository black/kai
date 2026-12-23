import type { ComponentProps } from "react";
import ProgramCard from "@/components/kai/program-card";
import { programs } from "./programs";

export default function ProgramCardExample(
  props: Partial<ComponentProps<typeof ProgramCard>>,
) {
  return (
    <div className="w-full max-w-[560px]">
      <ProgramCard program={programs[0]!} onOpen={() => {}} {...props} />
    </div>
  );
}
