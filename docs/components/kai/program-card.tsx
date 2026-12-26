import {
  ArrowOutward,
  CalendarMonth,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import Avatar from "./avatar";
import BodyStack from "./body-stack";
import Label from "./label";
import Media from "./media";
import TitleStack from "./title-stack";

export interface ProgramOrganization {
  name: string;
  /** Logo image URL. Without one, its initials show. */
  logo?: string;
}

export interface Program {
  /** Unique id, also shown on the card. */
  id: string;
  name: string;
  description?: string;
  /** Image URL. Without one, a placeholder shows. */
  image?: string;
  /** When it runs, as text, e.g. "25 Jun 2026 – 25 Aug 2026". */
  dates?: string;
  /** Who runs it, each with a role such as "Owner" or "Funder". */
  organizers?: (ProgramOrganization & { role: string })[];
  partners?: ProgramOrganization[];
}

interface Props {
  program: Program;
  /** Called by the arrow button. Without it, the button is hidden. */
  onOpen?: () => void;
  /** Name of the arrow button, for screen readers. */
  openLabel?: string;
  organizersLabel?: string;
  partnersLabel?: string;
}

const ProgramCard = (props: Props) => {
  /* Extract properties */
  const {
    program,
    onOpen,
    openLabel = "Open program",
    organizersLabel = "Organizer",
    partnersLabel = "Implementation Partner",
  } = props;

  /* Business logic */
  const { id, name, description, image, dates } = program;
  const organizers = program.organizers ?? [];
  const partners = program.partners ?? [];

  return (
    <>
      <article className="flex w-full flex-col gap-4 rounded-lg border border-(--border) bg-(--card) p-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <Label role="ID" label={id} tone="neutral" />
          {dates && (
            <span className="inline-flex items-center gap-1 rounded-full bg-(--bg-primary-subtle) px-2 py-1 text-xs leading-4 tracking-[0.4px] whitespace-nowrap text-(--fg-accent-brand)">
              <CalendarMonth aria-hidden className="block size-4 shrink-0" />
              {dates}
            </span>
          )}
        </div>

        <hr className="h-px w-full border-0 bg-(--border)" />

        <div className="flex flex-col gap-6">
          <div className="flex items-start gap-4">
            <div className="w-15 shrink-0 overflow-hidden rounded">
              <Media src={image} alt="" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <TitleStack title={name} size="md" as="h3" />
              {description && (
                <BodyStack type="secondary">{description}</BodyStack>
              )}
            </div>
            {onOpen && (
              <button
                type="button"
                aria-label={`${openLabel}: ${name}`}
                onClick={onOpen}
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-(--border) text-(--foreground) transition-colors hover:border-(--border-neutral-hover) hover:bg-(--accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) active:bg-(--bg-state-pressed)"
              >
                <ArrowOutward className="block size-4" />
              </button>
            )}
          </div>

          {(organizers.length > 0 || partners.length > 0) && (
            <div className="flex flex-col gap-4 sm:flex-row">
              {organizers.length > 0 && (
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <TitleStack title={organizersLabel} as="h4" />
                  <ul className="flex flex-col gap-2">
                    {organizers.map((org) => (
                      <li
                        key={`${org.role}-${org.name}`}
                        className="flex items-center gap-2"
                      >
                        <Avatar src={org.logo} name={org.name} />
                        <div className="min-w-0 flex-1">
                          <TitleStack
                            title={org.role}
                            type="secondary"
                            as="p"
                          />
                          <TitleStack title={org.name} size="sm" as="p" />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {organizers.length > 0 && partners.length > 0 && (
                <span
                  aria-hidden
                  className="h-px w-full shrink-0 bg-(--border) sm:h-auto sm:w-px"
                />
              )}
              {partners.length > 0 && (
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <TitleStack title={partnersLabel} as="h4" />
                  <ul className="flex flex-wrap items-center gap-4">
                    {partners.map((org) => (
                      <li key={org.name} title={org.name}>
                        <Avatar src={org.logo} name={org.name} alt={org.name} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </article>
    </>
  );
};

export default ProgramCard;

// @kai/program-card 1.0.1
