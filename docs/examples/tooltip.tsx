import type { ComponentProps } from "react";
import TextButton from "@/components/kai/text-button";
import Tooltip from "@/components/kai/tooltip";

export default function TooltipExample(
  props: Partial<ComponentProps<typeof Tooltip>>,
) {
  return (
    <Tooltip label="More information" {...props}>
      {props.children ?? <TextButton label="Hover me" />}
    </Tooltip>
  );
}
