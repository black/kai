interface Props {
  /** Text of the button. */
  label: string;
  /** Text colour: brand, dark or red. */
  type?: "primary" | "secondary" | "destructive";
  /** sm: 32px tall, 12px text · md: 44px, 14px text · lg: 48px, 16px text. */
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  onClick?: () => void;
}

const types = {
  primary: "text-(--fg-accent-brand)",
  secondary: "text-(--foreground)",
  destructive: "text-(--fg-feedback-destructive)",
};

const sizes = {
  sm: "p-2 text-xs leading-4",
  md: "px-2 py-3 text-sm leading-5",
  lg: "px-2 py-3 text-base leading-6",
};

const TextButton = (props: Props) => {
  /* Extract properties */
  const {
    label,
    type = "primary",
    size = "sm",
    disabled = false,
    onClick,
  } = props;

  /* Business logic */

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`cursor-pointer rounded-lg font-medium tracking-[0.4px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-(--ring) enabled:hover:bg-(--accent) enabled:active:bg-(--bg-state-pressed) disabled:cursor-not-allowed disabled:text-(--fg-content-disabled) ${types[type]} ${sizes[size]}`}
      >
        {label}
      </button>
    </>
  );
};

export default TextButton;

// @kai/text-button 1.0.0
