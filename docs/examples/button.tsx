import type { ComponentProps } from "react";
import {
  Add,
  ArrowForward,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import Button from "@/components/kai/button";

type Props = Partial<ComponentProps<typeof Button>> & {
  icon?: "none" | "left" | "right";
};

export default function ButtonExample(props: Props) {
  const { icon = "none", ...rest } = props;
  return (
    <Button
      label="Button"
      iconLeft={icon === "left" ? <Add /> : undefined}
      iconRight={icon === "right" ? <ArrowForward /> : undefined}
      {...rest}
    />
  );
}
