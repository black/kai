import type { ComponentProps } from "react";
import { Person } from "@nine-thirty-five/material-symbols-react/outlined/300";
import Avatar from "@/components/kai/avatar";
import photo from "./avatar/photo.jpg";

type Props = Partial<ComponentProps<typeof Avatar>> & {
  type?: "image" | "initials" | "icon";
};

export default function AvatarExample(props: Props) {
  const { type = "image", ...rest } = props;
  return (
    <Avatar
      src={type === "image" ? photo.src : undefined}
      icon={type === "icon" ? <Person /> : undefined}
      initials="AB"
      {...rest}
    />
  );
}
