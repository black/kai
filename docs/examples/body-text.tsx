import BodyText from "@/components/kai/body-text";

const sizes = ["sm", "md", "lg"] as const;
const types = ["primary", "secondary"] as const;

export default function BodyTextExample() {
  return (
    <div className="grid grid-cols-3 items-center gap-x-12 gap-y-6">
      {types.flatMap((type) =>
        sizes.map((size) => (
          <BodyText key={`${type}-${size}`} size={size} type={type}>
            Body
          </BodyText>
        )),
      )}
    </div>
  );
}
