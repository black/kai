import type { ReactNode } from "react";
import Tooltip from "./tooltip";

interface Props {
  /** The icon. It gets the size and colour of the button. */
  icon: ReactNode;
  /** What the button does, e.g. "Search". Read by screen readers and shown in a Tooltip. */
  label: string;
  type?: "primary" | "secondary" | "tertiary" | "destructive";
  /** filled: with a background · outlined: border only · standard: just the icon. */
  appearance?: "filled" | "outlined" | "standard";
  /** sm: 32px, 16px icon · md: 40px, 20px icon · lg: 48px, 24px icon. */
  size?: "sm" | "md" | "lg";
  shape?: "rounded" | "circular";
  disabled?: boolean;
  onClick?: () => void;
}

const iconColors = {
  primary: "text-(--fg-accent-brand)",
  secondary: "text-(--foreground)",
  tertiary: "text-(--fg-content-subtle)",
  destructive: "text-(--fg-feedback-destructive)",
};

const neutralStates =
  "enabled:hover:bg-(--accent) enabled:active:bg-(--bg-state-pressed)";
const states = {
  primary:
    "enabled:hover:bg-(--bg-primary-subtle) enabled:active:bg-(--bg-primary-subtle-hover)",
  secondary: neutralStates,
  tertiary: neutralStates,
  destructive: neutralStates,
};

const filled = {
  primary:
    "bg-(--primary) text-(--primary-foreground) enabled:hover:bg-(--bg-primary-hover) enabled:active:bg-(--bg-primary-pressed)",
  secondary: `bg-(--secondary) ${iconColors.secondary} enabled:hover:bg-(--bg-secondary-hover) enabled:active:bg-(--bg-secondary-pressed)`,
  tertiary: `bg-(--bg-surface-subtle) ${iconColors.tertiary} enabled:hover:bg-(--muted) enabled:active:bg-(--bg-secondary-hover)`,
  /* Figma tints the background with the icon's red: 10% on hover, 20% when pressed. */
  destructive: `bg-(--bg-feedback-destructive-subtle) ${iconColors.destructive} enabled:hover:bg-[color-mix(in_srgb,var(--fg-feedback-destructive)_10%,var(--bg-feedback-destructive-subtle))] enabled:active:bg-[color-mix(in_srgb,var(--fg-feedback-destructive)_20%,var(--bg-feedback-destructive-subtle))]`,
};

const borders = {
  primary: "border-(--border-accent-primary)",
  secondary:
    "border-(--input) enabled:hover:border-(--border-neutral-hover) enabled:active:border-(--border-neutral-hover)",
  tertiary:
    "border-(--border) enabled:hover:border-(--input) enabled:active:border-(--border-neutral-hover)",
  destructive: "border-(--border-feedback-destructive)",
};

/* The invisible `before` box makes the touch area at least 44px. */
const sizes = {
  sm: "size-8 before:-inset-1.5 [&>svg]:size-4",
  md: "size-10 before:-inset-0.5 [&>svg]:size-5",
  lg: "size-12 before:inset-0 [&>svg]:size-6",
};

const shapes = { rounded: "rounded-lg", circular: "rounded-full" };

const IconButton = (props: Props) => {
  /* Extract properties */
  const {
    icon,
    label,
    type = "primary",
    appearance = "filled",
    size = "sm",
    shape = "rounded",
    disabled = false,
    onClick,
  } = props;

  /* Business logic */
  const looks = {
    filled: `${filled[type]} disabled:bg-(--bg-state-disabled)`,
    outlined: `border ${borders[type]} ${iconColors[type]} ${states[type]} disabled:border-(--border-neutral-disabled)`,
    standard: `${iconColors[type]} ${states[type]}`,
  };

  return (
    <>
      <Tooltip label={label}>
        <button
          type="button"
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
          className={`relative inline-flex shrink-0 cursor-pointer items-center justify-center transition-colors before:absolute focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) disabled:cursor-not-allowed disabled:text-(--fg-content-disabled) ${sizes[size]} ${shapes[shape]} ${looks[appearance]}`}
        >
          {icon}
        </button>
      </Tooltip>
    </>
  );
};

export default IconButton;

// @kai/icon-button 1.1.0
