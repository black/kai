import { Hash, Star, X } from "lucide-react";
import Tag from "@/components/kai/tag";

export default function TagExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3 rounded-lg bg-(--muted) p-6">
      <Tag label="Label" />
      <Tag label="Design" iconLeft={<Hash />} />
      <Tag label="Engineering" iconRight={<X />} />
      <Tag label="Research" iconLeft={<Star />} iconRight={<X />} />
    </div>
  );
}
