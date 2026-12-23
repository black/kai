import type { ComponentProps } from "react";
import {
  ArrowForward,
  Description,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import Link from "@/components/kai/link";

type Props = Partial<ComponentProps<typeof Link>> & {
  icon?: "none" | "left" | "right";
};

export default function LinkExample(props: Props) {
  const { icon = "none", children = "Read the guide", ...rest } = props;
  return (
    <Link
      href="#"
      iconLeft={icon === "left" ? <Description /> : undefined}
      iconRight={icon === "right" ? <ArrowForward /> : undefined}
      {...rest}
    >
      {children}
    </Link>
  );
}
