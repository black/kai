import type { ComponentProps } from "react";
import PatientProfileCard from "@/components/kai/patient-profile-card";
import photo from "./avatar/photo.jpg";

type Props = Partial<ComponentProps<typeof PatientProfileCard>> & {
  avatar?: "initials" | "photo";
};

export default function PatientProfileCardExample(props: Props) {
  const { avatar = "initials", variant = "list", ...rest } = props;
  return (
    <div className={variant === "isolated" ? "w-full" : "max-w-full"}>
      <PatientProfileCard
        variant={variant}
        photo={avatar === "photo" ? photo.src : undefined}
        {...rest}
      />
    </div>
  );
}
