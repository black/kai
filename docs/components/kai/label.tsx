import type { ReactNode } from "react";

interface Props {
  /** Text inside the label, or an element such as Animated Number. */
  label: ReactNode;
  /** Color scheme. */
  tone?: "positive" | "warning" | "danger" | "neutral" | "highlight";
  /** Muted prefix shown before the label, e.g. "Role". */
  role?: string;
  /** 16px icon shown before the label. It inherits the tone's text color. Ignored when `role` is set. */
  icon?: ReactNode;
}

const tones = {
  positive: "bg-(--bg-feedback-success-subtle) text-(--fg-feedback-success)",
  warning: "bg-(--bg-feedback-warning-subtle) text-(--fg-feedback-warning)",
  danger:
    "bg-(--bg-feedback-destructive-subtle) text-(--fg-feedback-destructive)",
  neutral: "bg-(--muted) text-(--foreground)",
  highlight: "bg-(--bg-feedback-info-subtle) text-(--bg-feedback-info)",
};

const Label = (props: Props) => {
  /* Extract properties */
  const { label, tone = "positive", role, icon } = props;

  /* Business logic */
  const showIcon = !role && icon != null;
  const spacing = showIcon ? "pl-2 pr-3" : "px-3";

  return (
    <>
      <span
        className={`gap-2 inline-flex items-center whitespace-nowrap rounded-full py-1 text-xs leading-4 tracking-[0.4px] ${spacing} ${tones[tone]}`}
      >
        {role && (
          <span className="font-normal text-(--fg-content-subtle)">{role}</span>
        )}
        {showIcon && (
          <span
            aria-hidden
            className="flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
          >
            {icon}
          </span>
        )}
        <span className="font-medium">{label}</span>
      </span>
    </>
  );
};

export default Label;

// @kai/label 1.2.0
