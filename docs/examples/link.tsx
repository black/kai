import { ArrowRight, ExternalLink, FileText } from "lucide-react";
import Link from "@/components/kai/link";

export default function LinkExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <Link href="#preview">link</Link>
      <Link href="#preview" iconLeft={<FileText />}>
        Read the guide
      </Link>
      <Link href="#preview" iconRight={<ArrowRight />}>
        Continue
      </Link>
      <Link href="https://github.com/" newTab iconRight={<ExternalLink />}>
        GitHub
      </Link>
      <Link href="#preview" disabled>
        Disabled
      </Link>
    </div>
  );
}
