import type { ChangeEvent, CSSProperties } from "react";
import checkedIcon from "./checkbox/check-box.svg";
import uncheckedIcon from "./checkbox/check-box-outline-blank.svg";

/* Draws a single-colour SVG from Figma in the current text colour, so it follows the colour tokens. */
const maskStyle = (src: string): CSSProperties => ({
  maskImage: `url(${src})`,
  WebkitMaskImage: `url(${src})`,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
});

interface Props {
  /** Text next to the box. */
  label: string;
  /** Controlled checked state. */
  checked?: boolean;
  /** Initial checked state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called when the box is toggled. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  name?: string;
  value?: string;
  disabled?: boolean;
}

const Checkbox = (props: Props) => {
  /* Extract properties */
  const { label, checked, defaultChecked, onChange, name, value, disabled = false } = props;

  /* Business logic */
  // The native input stays in the DOM (visually hidden) for keyboard, forms and screen readers.
  // Its state drives the icons (`group-has-checked:`) and the label colour (`peer-checked:`).

  return (
    <>
      <label className="group inline-flex cursor-pointer items-center gap-2.5 has-[:checked]:gap-3.5 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          defaultChecked={defaultChecked}
          onChange={onChange}
          name={name}
          value={value}
          disabled={disabled}
        />
        {/* The wrapper carries the focus ring, which the icon masks would otherwise clip. */}
        <span
          aria-hidden
          className="block size-6 shrink-0 rounded-sm peer-focus-visible:outline-2 peer-focus-visible:outline-(--ring)"
        >
          <span
            style={maskStyle(uncheckedIcon.src)}
            className="block size-6 bg-(--fg-content-subtle) group-has-checked:hidden"
          />
          <span
            style={maskStyle(checkedIcon.src)}
            className="hidden size-6 bg-(--primary) group-has-checked:block"
          />
        </span>
        <span className="text-xs leading-4 text-(--muted-foreground) peer-checked:font-semibold peer-checked:tracking-[0.4px] peer-checked:text-(--primary)">{label}</span>
      </label>
    </>
  );
};

export default Checkbox;
