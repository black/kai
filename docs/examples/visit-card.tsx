"use client";

import type { ComponentProps } from "react";
import BodyStack from "@/components/kai/body-stack";
import VisitCard from "@/components/kai/visit-card";

export default function VisitCardExample(
  props: Partial<ComponentProps<typeof VisitCard>>,
) {
  return (
    <VisitCard
      title="Registration"
      role="By"
      data="Thanush"
      label="19 May, 2026"
      onEdit={() => {}}
      onVoid={() => {}}
      {...props}
    >
      <BodyStack size="sm" type="secondary">
        Registered at home, with consent for screening.
      </BodyStack>
    </VisitCard>
  );
}
