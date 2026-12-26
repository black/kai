interface Props {
  /** Heading text. */
  title: string;
  /** Text size. */
  size?: "xs" | "sm" | "md" | "lg";
  /** "primary" is dark text, "secondary" is muted. */
  type?: "primary" | "secondary";
  /** HTML element to render, for the right heading level. Use "span" inside a button. */
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span";
}

/* Mobile styles first; `md:` switches to the desktop variant. */
const sizes = {
  xs: "text-xs leading-4 font-medium tracking-[0.1px] md:tracking-normal",
  sm: "text-sm leading-5 font-medium tracking-[0.1px] md:tracking-normal",
  md: "text-base leading-6 font-medium tracking-[0.15px] md:tracking-normal",
  lg: "text-[22px] leading-7 font-medium md:text-xl md:leading-7",
};

const types = {
  primary: "text-(--foreground)",
  secondary: "text-(--fg-content-subtle)",
};

const TitleStack = (props: Props) => {
  /* Extract properties */
  const { title, size = "xs", type = "primary", as: Tag = "h2" } = props;

  /* Business logic */
  const className = `${sizes[size]} ${types[type]}`;

  return (
    <>
      <Tag className={className}>{title}</Tag>
    </>
  );
};

export default TitleStack;

// @kai/title-stack 2.0.0
