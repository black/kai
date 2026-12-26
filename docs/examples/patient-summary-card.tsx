"use client";

import type { ComponentProps } from "react";
import PatientSummaryCard from "@/components/kai/patient-summary-card";

const patient = {
  name: "Patient Name",
  gender: "Gender",
  age: "Age",
  location: "Karahalli, Nalavagilu",
};

export default function PatientSummaryCardExample(
  props: Partial<ComponentProps<typeof PatientSummaryCard>>,
) {
  return (
    <PatientSummaryCard
      enrolledDate="19 May, 2026"
      worker="Thanush"
      patient={patient}
      onVoid={() => {}}
      onEdit={() => {}}
      {...props}
    />
  );
}
