import type { ComponentProps } from "react";
import AddReason from "@/components/kai/add-reason";

type Props = Partial<ComponentProps<typeof AddReason>> & {
  selection?: "none" | "some";
};

const reasons = [
  "Patient not at home",
  "Moved to another village",
  "Refused the visit",
  "Other appointment",
];

export default function AddReasonExample(props: Props) {
  const { selection = "none", ...rest } = props;
  return (
    <AddReason
      reasons={reasons}
      defaultValue={
        selection === "some" ? [reasons[1]!, reasons[2]!] : undefined
      }
      {...rest}
    />
  );
}
