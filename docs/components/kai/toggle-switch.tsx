import type { ChangeEvent } from "react";

interface Props {
  /** Accessible name, read by screen readers. Not shown on screen. */
  label: string;
  /** Controlled on/off state. */
  checked?: boolean;
  /** Initial state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called when the switch is toggled. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  name?: string;
  disabled?: boolean;
}

const ToggleSwitch = (props: Props) => {
  /* Extract properties */
  const {
    label,
    checked,
    defaultChecked,
    onChange,
    name,
    disabled = false,
  } = props;

  /* Business logic */
  // A visually hidden native checkbox with role="switch" handles keyboard, forms and
  // screen readers. Its checked state moves the track and knob through `peer-checked:`.
  // Geometry from Figma: a 31×20 control with a 24×16 track and a 20px knob; the track
  // sits at x=7 when off and x=0 when on, the knob at x=0 when off and x=11 when on.

  return (
    <>
      <label className="relative inline-block h-5 w-[31px] shrink-0 cursor-pointer has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
        <input
          type="checkbox"
          role="switch"
          aria-label={label}
          className="peer sr-only"
          checked={checked}
          defaultChecked={defaultChecked}
          onChange={onChange}
          name={name}
          disabled={disabled}
        />
        <span
          aria-hidden
          className="absolute left-[7px] top-0.5 h-4 w-6 rounded-full bg-(--bg-surface-subtle) transition-all peer-checked:left-0 peer-checked:bg-(--bg-primary-subtle)"
        />
        <span
          aria-hidden
          className="absolute left-0 top-0 size-5 rounded-full bg-(--input) transition-all peer-checked:left-[11px] peer-checked:bg-(--primary) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--ring)"
        />
      </label>
    </>
  );
};

export default ToggleSwitch;

// @kai/toggle-switch 1.1.0
