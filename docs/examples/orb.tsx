import type { ComponentProps } from "react";
import Orb from "@/components/kai/orb";

export default function OrbExample(props: Partial<ComponentProps<typeof Orb>>) {
  return <Orb {...props} />;
}
