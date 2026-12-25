import type { ComponentProps } from "react";
import ScreeningOption from "@/components/kai/screening-option";
import breastScreening from "./screening-option/breast-screening.png";

export default function ScreeningOptionExample(
  props: Partial<ComponentProps<typeof ScreeningOption>>,
) {
  return (
    <ScreeningOption
      label="Breast Cancer Screening"
      description="PinkShield AI"
      // Black line art, so it turns white in dark mode.
      // eslint-disable-next-line @next/next/no-img-element
      icon={<img src={breastScreening.src} alt="" className="dark:invert" />}
      href="#screening"
      {...props}
    />
  );
}
