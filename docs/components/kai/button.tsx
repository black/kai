import type { ReactNode } from "react";

interface Props {
  /** Text inside the button. */
  label: string;
  /** Visual style. The ghost ones are text only (dark, brand or red), with a fill on hover and press. */
  variant?:
    | "primary"
    | "secondary"
    | "tertiary"
    | "destructive"
    | "ghost"
    | "ghost-primary"
    | "ghost-destructive";
  /** sm: 12px text, 16px icons. md: 14px text, 20px icons. lg: 16px text, 24px icons. */
  size?: "sm" | "md" | "lg";
  /** Icon before the label. It inherits the text color. */
  iconLeft?: ReactNode;
  /** Icon after the label. It inherits the text color. */
  iconRight?: ReactNode;
  /** Disables the button and shows the disabled style. */
  disabled?: boolean;
  /** Native button type. */
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
}

const variants = {
  primary:
    "bg-(--primary) text-(--primary-foreground) enabled:hover:bg-(--bg-primary-hover) enabled:active:bg-(--bg-primary-pressed) disabled:bg-(--bg-state-disabled)",
  secondary:
    "bg-(--secondary) text-(--foreground) enabled:hover:bg-(--bg-secondary-hover) enabled:active:bg-(--bg-secondary-pressed) disabled:bg-(--bg-state-disabled)",
  tertiary:
    "bg-transparent text-(--foreground) ring-1 ring-inset ring-(--input) enabled:hover:bg-(--accent) enabled:hover:ring-(--border-neutral-hover) enabled:active:bg-(--bg-state-pressed) enabled:active:ring-(--border-neutral-hover) disabled:bg-(--bg-state-disabled) disabled:ring-(--border-neutral-disabled)",
  destructive:
    "bg-(--destructive) text-(--destructive-foreground) enabled:hover:bg-(--bg-destructive-hover) enabled:active:bg-(--bg-destructive-pressed) disabled:bg-(--bg-state-disabled)",
  ghost:
    "bg-transparent text-(--foreground) enabled:hover:bg-(--accent) enabled:active:bg-(--bg-state-pressed)",
  "ghost-primary":
    "bg-transparent text-(--fg-accent-brand) enabled:hover:bg-(--accent) enabled:active:bg-(--bg-state-pressed)",
  "ghost-destructive":
    "bg-transparent text-(--fg-feedback-destructive) enabled:hover:bg-(--accent) enabled:active:bg-(--bg-state-pressed)",
};

const textSizes = {
  sm: "text-xs leading-4",
  md: "text-sm leading-5",
  lg: "text-base leading-6",
};

/* Filled and outlined buttons have a minimum width; ghost buttons hug their text. */
const boxSizes = {
  sm: "min-w-[128px] px-4 py-3",
  md: "min-w-[136px] p-4",
  lg: "min-h-14 min-w-[152px] p-4",
};

const ghostBoxSizes = {
  sm: "p-2",
  md: "px-2 py-3",
  lg: "px-2 py-3",
};

const iconSizes = {
  sm: "size-4 [&>svg]:size-4",
  md: "size-5 [&>svg]:size-5",
  lg: "size-6 [&>svg]:size-6",
};

const Button = (props: Props) => {
  /* Extract properties */
  const {
    label,
    variant = "primary",
    size = "sm",
    iconLeft,
    iconRight,
    disabled = false,
    type = "button",
    onClick,
  } = props;

  /* Business logic */
  const iconClass = `flex shrink-0 items-center justify-center ${iconSizes[size]}`;
  const box = variant.startsWith("ghost")
    ? ghostBoxSizes[size]
    : boxSizes[size];

  return (
    <>
      <button
        type={type}
        disabled={disabled}
        onClick={onClick}
        className={`inline-flex cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-lg font-medium tracking-[0.4px] transition-colors disabled:cursor-not-allowed disabled:text-(--fg-content-disabled) ${box} ${textSizes[size]} ${variants[variant]}`}
      >
        {iconLeft != null && (
          <span aria-hidden className={iconClass}>
            {iconLeft}
          </span>
        )}
        <span>{label}</span>
        {iconRight != null && (
          <span aria-hidden className={iconClass}>
            {iconRight}
          </span>
        )}
      </button>
    </>
  );
};

export default Button;

// @kai/button 2.2.0
