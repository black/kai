"use client";

import type { ComponentProps } from "react";
import ProgramSummaryCard from "@/components/kai/program-summary-card";

const patient = {
  name: "Patient Name",
  gender: "Gender",
  age: "Age",
  address: "Karahalli Hosakote Taluk",
};

const actions: ComponentProps<typeof ProgramSummaryCard>["actions"] = [
  { label: "Exit", type: "destructive", onClick: () => {} },
  { label: "Edit", type: "secondary", onClick: () => {} },
  { label: "Void", type: "primary", onClick: () => {} },
];

export default function ProgramSummaryCardExample(
  props: Partial<ComponentProps<typeof ProgramSummaryCard>>,
) {
  return (
    <ProgramSummaryCard
      title="Non-Communicable Disease (NCD)"
      summary="Summary of the program"
      enrolledDate="19 May, 2026"
      worker="Thanush"
      patient={patient}
      onPatientClick={() => {}}
      actions={actions}
      {...props}
    />
  );
}
