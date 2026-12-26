import type { ReactNode } from "react";
import {
  Chat,
  ChevronRight,
  Download,
  LeftPanelClose,
  MenuBook,
  Notifications,
  Sunny,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import type { Program } from "./program-card";
import ProgramDropdown from "./program-dropdown";
import TitleStack from "./title-stack";

export interface AppbarAction {
  /** Accessible name, also shown as the tooltip. */
  label: string;
  /** Icon inside the 40px round button, 20px. */
  icon: ReactNode;
  onClick?: () => void;
}

/** The five actions in the Figma design. */
export const defaultAppbarActions: AppbarAction[] = [
  {
    label: "Notifications",
    icon: <Notifications className="block size-5 shrink-0" />,
  },
  { label: "Download", icon: <Download className="block size-5 shrink-0" /> },
  {
    label: "Documentation",
    icon: <MenuBook className="block size-5 shrink-0" />,
  },
  { label: "Feedback", icon: <Chat className="block size-5 shrink-0" /> },
  { label: "Toggle theme", icon: <Sunny className="block size-5 shrink-0" /> },
];

interface Props {
  /** Name of the current page, after the program. */
  title?: string;
  /** The programs in the dropdown before the title. Leave out to hide the dropdown. */
  programs?: Program[];
  /** Id of the selected program (controlled). */
  program?: string;
  /** Id of the program selected at first, when uncontrolled. */
  defaultProgram?: string;
  /** Called with the id of the program the user picks. */
  onProgramChange?: (id: string) => void;
  /** Called by the arrow button on a program's card. Without it, the button is hidden. */
  onProgramOpen?: (id: string) => void;
  /** Shown on the dropdown until a program is selected. */
  programPlaceholder?: string;
  /** Called by the sidebar toggle on the far left. */
  onSidebarToggle?: () => void;
  /** Round icon buttons on the right. Defaults to the five in the design. */
  actions?: AppbarAction[];
  /** Accessible name of the sidebar toggle. */
  sidebarToggleLabel?: string;
}

const Appbar = (props: Props) => {
  /* Extract properties */
  const {
    title = "Dashboard",
    programs,
    program,
    defaultProgram,
    onProgramChange,
    onProgramOpen,
    programPlaceholder,
    onSidebarToggle,
    actions = defaultAppbarActions,
    sidebarToggleLabel = "Toggle sidebar",
  } = props;

  /* Business logic */
  // Shared by the sidebar toggle and the icon buttons: transparent, --accent on hover, --bg-state-pressed when pressed.
  const ghost =
    "cursor-pointer text-(--foreground) transition-colors hover:bg-(--accent) active:bg-(--bg-state-pressed) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring)";

  return (
    <>
      <header className="flex w-full items-center justify-between gap-4 overflow-visible bg-(--card) px-4 py-3">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            aria-label={sidebarToggleLabel}
            onClick={onSidebarToggle}
            className={`flex shrink-0 items-center justify-center rounded-md p-2 ${ghost}`}
          >
            <LeftPanelClose className="block size-5 shrink-0" />
          </button>
          {programs && (
            <>
              <ProgramDropdown
                programs={programs}
                value={program}
                defaultValue={defaultProgram}
                onValueChange={onProgramChange}
                onProgramOpen={onProgramOpen}
                placeholder={programPlaceholder}
              />
              <ChevronRight
                aria-hidden
                className="block size-5 shrink-0 text-(--fg-content-disabled)"
              />
            </>
          )}
          <div className="min-w-0 [&>*]:truncate">
            <TitleStack title={title} size="md" as="p" />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              aria-label={action.label}
              title={action.label}
              onClick={action.onClick}
              className={`flex size-10 items-center justify-center rounded-full ${ghost}`}
            >
              {action.icon}
            </button>
          ))}
        </div>
      </header>
    </>
  );
};

export default Appbar;

// @kai/appbar 1.0.1
