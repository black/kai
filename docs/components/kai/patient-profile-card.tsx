import Avatar from "./avatar";
import BodyStack from "./body-stack";
import { ExploreNearby } from "@nine-thirty-five/material-symbols-react/outlined/300";

interface Props {
  /**
   * list: large avatar with name, details and address · card: bordered card with a location row ·
   * mini: compact version of list.
   */
  variant?: "list" | "card" | "mini";
  name?: string;
  gender?: string;
  age?: string;
  /** Shown in the list and mini variants. */
  address?: string;
  /** Shown in the card variant, under the "Location" heading. */
  location?: string;
  locationLabel?: string;
  /** Profile photo URL. Without one, the avatar shows initials. */
  photo?: string;
  /** Avatar initials. Defaults to the first letters of the first two words of the name. */
  initials?: string;
}

const PatientProfileCard = (props: Props) => {
  /* Extract properties */
  const {
    variant = "list",
    name = "Patient Name",
    gender = "Gender",
    age = "Age",
    address = "Karahalli Hosakote Taluk",
    location = "Karahalli, Nalavagilu",
    locationLabel = "Location",
    photo,
    initials,
  } = props;

  /* Business logic */
  const mini = variant === "mini";
  const avatar = (
    <Avatar
      size={mini ? "md" : "lg"}
      src={photo}
      name={name}
      initials={initials}
    />
  );

  const meta = (
    <span className="flex items-center gap-1 whitespace-nowrap">
      <BodyStack as="span">{gender}</BodyStack>
      <span
        aria-hidden
        className="block size-1 shrink-0 rounded-full bg-(--foreground)"
      />
      <BodyStack as="span">{age}</BodyStack>
    </span>
  );

  const nameText = (
    <span
      className={`truncate font-semibold text-(--foreground) ${
        mini
          ? "text-sm leading-5 tracking-[0.1px]"
          : "text-base leading-6 tracking-[0.15px]"
      }`}
    >
      {name}
    </span>
  );

  return (
    <>
      {variant === "card" ? (
        <div className="flex w-full flex-col justify-center gap-2 rounded-lg border border-(--border) bg-(--card) p-4">
          <div className="flex w-full items-center gap-4">
            {avatar}
            <div className="flex min-w-0 flex-1 flex-col justify-center">
              {nameText}
              {meta}
            </div>
          </div>
          <hr className="h-px w-full border-0 bg-(--border)" />
          <div className="flex w-full items-center gap-4">
            <ExploreNearby className="block size-6 shrink-0 text-(--primary)" />
            <div className="flex min-w-0 flex-1 flex-col tracking-[0.4px]">
              <span className="text-[11px] leading-4 text-(--fg-content-disabled)">
                {locationLabel}
              </span>
              <span className="text-xs leading-4 text-(--primary)">
                {location}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4 bg-(--bg-state-transparent)">
          {avatar}
          <div className="flex min-w-0 flex-col justify-center">
            {nameText}
            {meta}
            <span
              className={`truncate tracking-[0.4px] text-(--fg-content-subtle) ${
                mini ? "text-[10px] leading-[14px]" : "text-xs leading-4"
              }`}
            >
              {address}
            </span>
          </div>
        </div>
      )}
    </>
  );
};

export default PatientProfileCard;
