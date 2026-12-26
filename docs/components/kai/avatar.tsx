import type { ReactNode } from "react";

interface Props {
  /** xs: 32px · sm: 40px · md: 48px · lg: 64px. */
  size?: "xs" | "sm" | "md" | "lg";
  /** Photo URL. Shown instead of the icon or initials. */
  src?: string;
  /** Icon for when there is no photo, sized by the avatar. Shown instead of the initials. */
  icon?: ReactNode;
  /** Whose avatar it is. Its first letters show when there is no photo or icon. */
  name?: string;
  /** Letters to show instead of the ones from `name`. */
  initials?: string;
  /** Text for screen readers, usually the name. Leave out when the name is written next to the avatar. */
  alt?: string;
}

const sizes = {
  xs: { box: "size-8", text: "text-xs", icon: "size-4 [&>svg]:size-4" },
  sm: { box: "size-10", text: "text-sm", icon: "size-4 [&>svg]:size-4" },
  md: { box: "size-12", text: "text-base", icon: "size-5 [&>svg]:size-5" },
  lg: { box: "size-16", text: "text-xl", icon: "size-6 [&>svg]:size-6" },
};

const Avatar = (props: Props) => {
  /* Extract properties */
  const { size = "sm", src, icon, name = "", initials, alt = "" } = props;

  /* Business logic */
  const { box, text, icon: iconSize } = sizes[size];
  // "Asha Rao" gives AR.
  const letters =
    initials ??
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]!.toUpperCase())
      .join("");

  return (
    <>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className={`block max-w-none shrink-0 rounded-full border border-(--border-static-light) bg-(--bg-state-transparent) object-cover ${box}`}
        />
      ) : (
        <span
          {...(alt
            ? { role: "img", "aria-label": alt }
            : { "aria-hidden": true })}
          className={`flex shrink-0 items-center justify-center rounded-full bg-(--bg-primary-subtle) text-(--fg-accent-brand) ${box}`}
        >
          {icon ? (
            <span className={`flex shrink-0 ${iconSize}`}>{icon}</span>
          ) : (
            <span
              className={`leading-5 tracking-[0.25px] whitespace-nowrap ${text}`}
            >
              {letters}
            </span>
          )}
        </span>
      )}
    </>
  );
};

export default Avatar;

// @kai/avatar 1.1.0
