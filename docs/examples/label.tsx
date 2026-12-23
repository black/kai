import type { ComponentProps } from "react";
import {
  Check,
  Close,
  Info,
  Remove,
  Warning,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import Label from "@/components/kai/label";

type Props = Partial<ComponentProps<typeof Label>> & {
  icon?: "none" | "shown";
};

const icons = {
  positive: <Check />,
  warning: <Warning />,
  danger: <Close />,
  neutral: <Remove />,
  highlight: <Info />,
};

export default function LabelExample(props: Props) {
  const { icon = "none", tone = "positive", ...rest } = props;
  // A role, when given, replaces the icon.
  return (
    <Label
      label="Label"
      tone={tone}
      icon={icon === "shown" ? icons[tone] : undefined}
      {...rest}
    />
  );
}
