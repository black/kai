import type { ComponentProps } from "react";
import AnimatedNumber from "@/components/kai/animated-number";

export default function AnimatedNumberExample(
  props: Partial<ComponentProps<typeof AnimatedNumber>>,
) {
  return (
    <p className="text-3xl font-semibold leading-9 text-(--foreground)">
      <AnimatedNumber value={128} {...props} />
    </p>
  );
}
