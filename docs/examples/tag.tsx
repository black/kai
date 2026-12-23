import type { ComponentProps } from "react";
import {
  Close,
  Tag as TagSymbol,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import Tag from "@/components/kai/tag";

type Props = Partial<ComponentProps<typeof Tag>> & {
  icon?: "none" | "left" | "right" | "both";
};

export default function TagExample(props: Props) {
  const { icon = "none", ...rest } = props;
  return (
    <Tag
      label="Label"
      iconLeft={icon === "left" || icon === "both" ? <TagSymbol /> : undefined}
      iconRight={icon === "right" || icon === "both" ? <Close /> : undefined}
      {...rest}
    />
  );
}
