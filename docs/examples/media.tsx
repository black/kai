import type { ComponentProps } from "react";
import Media from "@/components/kai/media";

export default function MediaExample(
  props: Partial<ComponentProps<typeof Media>>,
) {
  const { ratio = "1:1" } = props;
  const [w, h] = ratio.split(":").map(Number);
  // Portrait ratios get a narrower box, so every ratio fits the frame.
  return (
    <div className={w! < h! ? "w-40" : "w-72"}>
      <Media {...props} />
    </div>
  );
}
