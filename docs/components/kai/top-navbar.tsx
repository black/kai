"use client";

import {
  ArrowBack,
  BatteryFiveBar,
  Cached,
  NetworkCell,
  NetworkWifi,
  Search,
} from "@nine-thirty-five/material-symbols-react/outlined/300";

interface Props {
  /**
   * default: title with actions · back: back arrow and title · back-with-sublabel: back arrow,
   * title and a second line · search: back arrow and a search field.
   */
  variant?: "default" | "back" | "back-with-sublabel" | "search";
  label?: string;
  sublabel?: string;
  showSync?: boolean;
  showSearch?: boolean;
  onBack?: () => void;
  onSync?: () => void;
  /** Search icon click. In the search variant it also fires on Enter in the field. */
  onSearch?: () => void;
  /** Search variant: the field's value and changes. */
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  /** Shows a mock-up of the phone's status bar (time, camera, signal) above the bar. For demos only. */
  showStatusBar?: boolean;
  time?: string;
  /** Accessible name of the back button. */
  backLabel?: string;
  /** Accessible name of the sync button. */
  syncLabel?: string;
  /** Accessible name of the search button. */
  searchLabel?: string;
}

const TopNavbar = (props: Props) => {
  /* Extract properties */
  const {
    variant = "default",
    label = "DASHBOARD",
    sublabel = "Label",
    showSync = true,
    showSearch = true,
    onBack,
    onSync,
    onSearch,
    searchValue,
    onSearchChange,
    searchPlaceholder = "Search",
    showStatusBar = false,
    time = "9:30",
    backLabel = "Back",
    syncLabel = "Sync",
    searchLabel = "Search",
  } = props;

  /* Business logic */
  const back = variant !== "default";
  const focus =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fg-content-inverse)";
  // 20px icons with a 36px tap area that does not change the layout.
  const iconButton = `-m-2 flex cursor-pointer rounded-full p-2 ${focus}`;
  const title = "text-base leading-6 text-(--fg-content-inverse)";

  const actions = (
    <div className="flex shrink-0 items-center gap-4">
      {showSync && variant !== "search" && (
        <button
          type="button"
          aria-label={syncLabel}
          onClick={onSync}
          className={iconButton}
        >
          <Cached className="block size-5 shrink-0" />
        </button>
      )}
      {showSearch && (
        <button
          type="button"
          aria-label={searchLabel}
          onClick={onSearch}
          className={iconButton}
        >
          <Search className="block size-5 shrink-0" />
        </button>
      )}
    </div>
  );

  return (
    <>
      <header className="flex w-full flex-col bg-(--primary) text-(--fg-content-inverse)">
        {showStatusBar && (
          <div
            aria-hidden
            className="flex h-8 items-center justify-between px-4 text-(--card)"
          >
            <span className="text-xs leading-4">{time}</span>
            <span className="block size-4 rounded-full bg-(--fg-static-dark)" />
            <span className="flex items-center">
              <NetworkWifi className="block size-4 shrink-0" />
              <NetworkCell className="block size-4 shrink-0" />
              <BatteryFiveBar className="block size-4 shrink-0" />
            </span>
          </div>
        )}

        <div className="flex h-14 items-center gap-4 p-4">
          {back && (
            <button
              type="button"
              aria-label={backLabel}
              onClick={onBack}
              className={iconButton}
            >
              <ArrowBack className="block size-5 shrink-0" />
            </button>
          )}

          {variant === "search" ? (
            <input
              type="search"
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onSearch?.()}
              className={`h-9 min-w-0 flex-1 rounded-full border border-(--input) bg-transparent px-4 text-sm leading-5 text-(--fg-content-inverse) placeholder:text-(--fg-content-inverse)/70 ${focus}`}
            />
          ) : variant === "back-with-sublabel" ? (
            <div className="flex min-w-0 flex-1 flex-col whitespace-nowrap">
              <h1 className={`-mb-0.5 truncate ${title}`}>{label}</h1>
              <p className="truncate text-xs leading-4 text-(--fg-content-inverse)">
                {sublabel}
              </p>
            </div>
          ) : (
            <h1
              className={`min-w-0 flex-1 truncate whitespace-nowrap ${title}`}
            >
              {label}
            </h1>
          )}

          {actions}
        </div>
      </header>
    </>
  );
};

export default TopNavbar;

// @kai/top-navbar 2.0.0
