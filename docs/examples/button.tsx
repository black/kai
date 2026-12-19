import { ArrowRight, Plus, Trash2 } from "lucide-react";
import Button from "@/components/kai/button";

const variants = ["primary", "secondary", "tertiary", "destructive", "ghost"] as const;
const sizes = ["sm", "md", "lg"] as const;

export default function ButtonExample() {
  return (
    <div className="flex flex-col gap-6">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-3">
          {sizes.map((size) => (
            <Button key={size} label="Button" variant={variant} size={size} />
          ))}
          <Button label="Button" variant={variant} disabled />
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button label="Add item" iconLeft={<Plus />} />
        <Button label="Continue" variant="secondary" size="md" iconRight={<ArrowRight />} />
        <Button label="Delete" variant="destructive" size="lg" iconLeft={<Trash2 />} />
      </div>
    </div>
  );
}
