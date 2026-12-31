import "server-only";

import type { ComponentDoc } from "./registry";

/**
 * Controls for the live preview on each component page.
 *
 * They are read from the component's variant props (unions of literals and
 * booleans, see lib/anatomy.ts), so a new component gets dropdowns without any
 * set-up. `examples/<name>.tsx` renders one instance and spreads the chosen
 * values onto it:
 *
 *   export default function ButtonExample(props: Partial<ComponentProps<typeof Button>>) {
 *     return <Button label="Button" {...props} />;
 *   }
 *
 * The table below only covers what can't be read from the source: props to
 * hide, extra controls the example handles itself, and the starting viewport.
 */

export type Viewport = "mobile" | "desktop";

export interface PreviewControl {
  /** "select" is a dropdown of fixed options, "text" a text box, "number" a box for a number. */
  kind: "select" | "text" | "number";
  /** Name shown in the toolbar. */
  name: string;
  /** Options of a dropdown; empty for a text box. */
  options: string[];
  defaultValue: string;
  /** Prop the value is passed as, e.g. `defaultSelected` for a `selected` control. */
  prop: string;
  /** Pass "true"/"false" as booleans. */
  boolean: boolean;
  /** Read by the example only, not a prop of the component (left out of the code line). */
  extra?: boolean;
  /** The component needs this prop, so its box can't be emptied. */
  required?: boolean;
  /** The component's own default, so the code line can leave it out. */
  componentDefault?: string;
  /** For `children`: the JSX the example shows while the text box is empty. */
  slotCode?: string;
}

export interface PreviewConfig {
  controls: PreviewControl[];
  viewport: Viewport;
  /** Boolean prop that opens the component over a backdrop; while true, the frame fills the pane. */
  backdropProp?: string;
  elementProps: ElementProp[];
}

/** An element the example passes as a prop (e.g. an icon), so the code line can show it. */
export interface ElementProp {
  name: string;
  /** The control that decides which element is passed. */
  by?: string;
  /** The JSX, or with `by`, the JSX for each value of that control. */
  code: string | Record<string, string>;
}

interface Extra {
  name: string;
  options: string[];
  defaultValue?: string;
}

interface Override {
  /** Number props to offer, and text props whose name is usually not on-screen text (e.g. a patient's `name`). */
  include?: string[];
  /** Variant props not to offer, e.g. ones the example sets itself. */
  exclude?: string[];
  /** Controls that aren't props of the component; the example reads them. */
  extra?: Extra[];
  /** Starting values that differ from the component's own defaults. */
  defaults?: Record<string, string>;
  /** The elements the example passes as `children`, as JSX for the code line. Typed text replaces them. */
  slotCode?: string;
  /** Viewport the preview opens in. Defaults to desktop. */
  viewport?: Viewport;
  /** Boolean prop that opens the component over a backdrop, which then fills the whole pane. */
  backdropProp?: string;
  /** Elements the example passes as props, for the code line. */
  elementProps?: ElementProp[];
}

const overrides: Record<string, Override> = {
  "kpi-card": { include: ["value", "change", "pending", "conversionRate"] },
  button: { extra: [{ name: "icon", options: ["none", "left", "right"] }] },
  // Only screen readers and the tooltip get its label.
  "icon-button": {
    exclude: ["label"],
    elementProps: [{ name: "icon", code: "<Search />" }],
  },
  tooltip: { slotCode: '<TextButton label="Hover me" />' },
  "animated-number": { include: ["value", "decimals"] },
  tag: {
    extra: [{ name: "icon", options: ["none", "left", "right", "both"] }],
  },
  avatar: {
    extra: [{ name: "type", options: ["image", "initials", "icon"] }],
    elementProps: [
      { name: "src", by: "type", code: { image: "photo" } },
      { name: "icon", by: "type", code: { icon: "<Person />" } },
    ],
  },
  // Only screen readers get its label.
  orb: { exclude: ["label"] },
  label: { extra: [{ name: "icon", options: ["none", "shown"] }] },
  link: { extra: [{ name: "icon", options: ["none", "left", "right"] }] },
  breadcrumb: { elementProps: [{ name: "items", code: "items" }] },
  appbar: { elementProps: [{ name: "programs", code: "programs" }] },
  "program-dropdown": {
    elementProps: [{ name: "programs", code: "programs" }],
  },
  "program-card": { elementProps: [{ name: "program", code: "program" }] },
  sidebar: { elementProps: [{ name: "groups", code: "groups" }] },
  "sidebar-item": {
    defaults: { selected: "true" },
    // Nested pages have no icon.
    elementProps: [
      { name: "icon", by: "nested", code: { false: "<SpaceDashboard />" } },
    ],
  },
  "bottom-navbar-item": {
    viewport: "mobile",
    // Bottom Navbar's own switch.
    exclude: ["showPill"],
    defaults: { selected: "true" },
    elementProps: [{ name: "icon", code: "<Home />" }],
  },
  "bottom-navbar": {
    viewport: "mobile",
    elementProps: [{ name: "items", code: "items" }],
  },
  "top-navbar": { viewport: "mobile" },
  toast: {
    elementProps: [
      {
        name: "icon",
        by: "type",
        code: {
          neutral: "<Info />",
          success: "<CheckCircle />",
          warning: "<Warning />",
          danger: "<Cancel />",
        },
      },
    ],
  },
  // Clearing the badge text hides the badge.
  "option-card": { viewport: "mobile" },
  "stats-card": {
    viewport: "mobile",
    include: ["value"],
    // The arrow shows only on a card that opens something.
    elementProps: [{ name: "href", code: '"/scheduled"' }],
  },
  "screening-option": {
    viewport: "mobile",
    elementProps: [
      { name: "icon", by: "type", code: { default: "<BreastScreening />" } },
      { name: "href", code: '"/screening"' },
    ],
  },
  "patient-profile-card": {
    viewport: "mobile",
    include: ["name"],
    extra: [{ name: "avatar", options: ["initials", "photo"] }],
  },
  "program-summary-card": {
    viewport: "mobile",
    elementProps: [
      { name: "patient", code: "patient" },
      { name: "onVoid", code: "voidEnrollment" },
      { name: "onEdit", code: "editEnrollment" },
    ],
  },
  "patient-summary-card": {
    viewport: "mobile",
    elementProps: [
      { name: "patient", code: "patient" },
      { name: "onVoid", code: "voidEnrollment" },
      { name: "onEdit", code: "editEnrollment" },
    ],
  },
  "visit-card": {
    viewport: "mobile",
    elementProps: [
      { name: "onEdit", code: "editVisit" },
      { name: "onVoid", code: "voidVisit" },
    ],
    slotCode: "<VisitDetails />",
  },
  "enrolled-by": { viewport: "mobile" },
  "audio-recorder": { viewport: "mobile" },
  "add-reason": {
    viewport: "mobile",
    extra: [{ name: "selection", options: ["none", "some"] }],
  },
  "reason-note": {
    viewport: "mobile",
    elementProps: [{ name: "labelIcon", code: "<Mic />" }],
    slotCode: '<ReasonsView type="audio" text={summary} tags={tags} />',
  },
  "reasons-view": { viewport: "mobile" },
  "ai-audio-transcription": { viewport: "mobile" },
  // Starts in place, as in Figma; `modal` true shows a button that opens it over the frame.
  "bottom-sheet": {
    viewport: "mobile",
    backdropProp: "modal",
    exclude: ["open"],
    defaults: { modal: "false" },
    slotCode: "<AddReason reasons={reasons} />",
  },
  response: { viewport: "mobile" },
};

/** Props that never make sense as a visual control. */
const ALWAYS_HIDDEN = new Set(["as"]);

/**
 * String props that aren't text on screen: links, images, values, and names only
 * screen readers hear (icon buttons). They stay props; the preview just doesn't offer them.
 */
const NOT_VISIBLE_TEXT = new Set([
  "href",
  "src",
  "alt",
  "photo",
  "logo",
  "value",
  "defaultValue",
  "selected",
  "defaultSelected",
  "searchValue",
  "name",
  "ariaLabel",
  "micLabel",
  "sendLabel",
  "playLabel",
  "backLabel",
  "deleteLabel",
  "doneLabel",
  "moreLabel",
  "dismissLabel",
  "syncLabel",
  "searchLabel",
  "sidebarToggleLabel",
  "seekLabel",
  "openLabel",
  // Ids, and text that only shows without programs.
  "program",
  "defaultProgram",
  "emptyMessage",
]);

/** Size scale, so size options read small to large whatever order the union lists them in. */
const SIZE_ORDER = [
  "xxs",
  "xss",
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
  "3xl",
  "4xl",
];

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function getPreviewConfig(doc: ComponentDoc): PreviewConfig {
  const override = overrides[doc.name] ?? {};
  const exclude = new Set(override.exclude ?? []);
  const variants = doc.anatomy.variants;
  const byName = new Map(variants.map((v) => [v.name, v]));

  const controls: PreviewControl[] = [];
  for (const v of variants) {
    if (ALWAYS_HIDDEN.has(v.name) || exclude.has(v.name)) continue;
    // HTML button types (`type="submit"`) change behaviour, not looks.
    if (v.options.join() === "button,submit,reset") continue;
    // `defaultSelected` is offered as `selected`, below.
    if (
      /^default[A-Z]/.test(v.name) &&
      byName.has(v.name.charAt(7).toLowerCase() + v.name.slice(8))
    )
      continue;

    // A controlled prop with an uncontrolled partner (`selected` + `defaultSelected`) is set through
    // the partner, so the preview stays interactive.
    const partner = byName.get(`default${capitalize(v.name)}`);
    const source = partner ?? v;
    const boolean = v.options.join() === "true,false";
    const options =
      v.name === "size"
        ? [...v.options].sort(
            (a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b),
          )
        : v.options;
    const fallback = boolean ? "false" : options[0]!;
    const preferred = override.defaults?.[v.name] ?? source.defaultValue;
    const defaultValue =
      preferred && options.includes(preferred) ? preferred : fallback;

    controls.push({
      kind: "select",
      name: v.name,
      options,
      defaultValue,
      prop: partner ? partner.name : v.name,
      boolean,
      componentDefault: source.defaultValue ?? (boolean ? "false" : undefined),
    });
  }

  for (const extra of override.extra ?? []) {
    controls.push({
      kind: "select",
      name: extra.name,
      options: extra.options,
      defaultValue: extra.defaultValue ?? extra.options[0]!,
      prop: extra.name,
      boolean: false,
      extra: true,
    });
  }

  // Text boxes for the props that put text on screen, starting from the example's text.
  // `children` and `message` count only when the example gives them text (not other elements).
  const taken = new Set(controls.map((c) => c.name));
  const exampleText = doc.anatomy.exampleText;
  for (const t of doc.anatomy.textProps) {
    if (
      taken.has(t.name) ||
      exclude.has(t.name) ||
      ((t.number || NOT_VISIBLE_TEXT.has(t.name)) &&
        !override.include?.includes(t.name))
    )
      continue;
    const isSlot = t.name === "children" || t.name === "message";
    const slotCode = t.name === "children" ? override.slotCode : undefined;
    if (isSlot && exampleText[t.name] === undefined && !slotCode) continue;
    const plainDefault =
      t.defaultValue && !t.defaultValue.includes("${") ? t.defaultValue : null;
    controls.push({
      kind: t.number ? "number" : "text",
      required: t.required,
      name: t.name,
      options: [],
      defaultValue: exampleText[t.name] ?? plainDefault ?? "",
      prop: t.name,
      boolean: false,
      slotCode,
    });
  }

  // Size first, then the other choices, then on/off switches, then text.
  const rank = (c: PreviewControl) =>
    c.kind !== "select" ? 3 : c.name === "size" ? 0 : c.boolean ? 2 : 1;
  controls.sort((a, b) => rank(a) - rank(b));

  return {
    controls,
    viewport: override.viewport ?? "desktop",
    backdropProp: override.backdropProp,
    elementProps: override.elementProps ?? [],
  };
}
