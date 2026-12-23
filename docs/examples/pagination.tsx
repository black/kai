import type { ComponentProps } from "react";
import Pagination from "@/components/kai/pagination";

export default function PaginationExample(
  props: Partial<ComponentProps<typeof Pagination>>,
) {
  return <Pagination totalPages={10} defaultPage={2} {...props} />;
}
