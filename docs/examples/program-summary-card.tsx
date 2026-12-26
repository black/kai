"use client";

import type { ComponentProps } from "react";
import ProgramSummaryCard from "@/components/kai/program-summary-card";

const patient = {
  name: "Patient Name",
  gender: "Gender",
  age: "Age",
  address: "Karahalli Hosakote Taluk",
};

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
      onVoid={() => {}}
      onEdit={() => {}}
      {...props}
    />
  );
}
