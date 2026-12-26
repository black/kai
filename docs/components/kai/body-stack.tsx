import type { ReactNode } from "react";

interface Props {
  /** Text or inline content. */
  children: ReactNode;
  /** Text size. */
  size?: "sm" | "md" | "lg";
  /** "primary" is dark text, "secondary" is muted. */
  type?: "primary" | "secondary";
  /** HTML element to render. */
  as?: "p" | "span" | "div";
}

/* Mobile styles first; `md:` switches to the desktop variant. */
const sizes = {
  sm: "text-xs leading-4 tracking-[0.4px]",
  md: "text-sm leading-5 tracking-[0.25px] md:tracking-[0.4px]",
  lg: "text-base leading-6 tracking-[0.5px] md:tracking-[0.4px]",
};

const types = {
  primary: "text-(--foreground)",
  secondary: "text-(--muted-foreground)",
};

const BodyStack = (props: Props) => {
  /* Extract properties */
  const { children, size = "sm", type = "primary", as: Tag = "p" } = props;

  /* Business logic */
  const className = `font-normal ${sizes[size]} ${types[type]}`;

  return (
    <>
      <Tag className={className}>{children}</Tag>
    </>
  );
};

export default BodyStack;

// @kai/body-stack 2.0.0
