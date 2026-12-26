import Button from "./button";

export interface CardAction {
  label: string;
  onClick: () => void;
  /** Text colour. */
  type?: "primary" | "secondary" | "destructive";
}

interface Props {
  /** Buttons, from left to right. */
  actions: CardAction[];
}

const buttonVariants = {
  primary: "ghost-primary",
  secondary: "ghost",
  destructive: "ghost-destructive",
} as const;

const CardActions = (props: Props) => {
  /* Extract properties */
  const { actions } = props;

  return (
    <>
      <div className="flex w-full flex-col gap-3">
        <hr className="h-px w-full border-0 bg-(--border)" />
        <div className="flex flex-wrap items-center justify-end gap-x-4">
          {actions.map((action) => (
            <Button
              key={action.label}
              label={action.label}
              variant={buttonVariants[action.type ?? "secondary"]}
              onClick={action.onClick}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default CardActions;

// @kai/card-actions 1.0.0
