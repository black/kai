"use client";

import type { ComponentProps } from "react";
import CardActions from "@/components/kai/card-actions";

const actions: ComponentProps<typeof CardActions>["actions"] = [
  { label: "Void", type: "primary", onClick: () => {} },
  { label: "Edit", type: "secondary", onClick: () => {} },
];

export default function CardActionsExample(
  props: Partial<ComponentProps<typeof CardActions>>,
) {
  return <CardActions actions={actions} {...props} />;
}
