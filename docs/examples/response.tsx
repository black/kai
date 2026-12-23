import type { ComponentProps } from "react";
import Response from "@/components/kai/response";

export default function ResponseExample(
  props: Partial<ComponentProps<typeof Response>>,
) {
  return <Response label="English" {...props} />;
}
