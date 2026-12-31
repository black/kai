import type { ComponentProps } from "react";
import { Search } from "@nine-thirty-five/material-symbols-react/outlined/300";
import IconButton from "@/components/kai/icon-button";

export default function IconButtonExample(
  props: Partial<ComponentProps<typeof IconButton>>,
) {
  return <IconButton icon={<Search />} label="Search" {...props} />;
}
