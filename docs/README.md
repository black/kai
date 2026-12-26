# KAI UI — documentation site

The Next.js site behind https://black.github.io/kai/. For how to use the components and how the registry works, see the [project README](../README.md).

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm run build   # static export to out/
```

## How pages are generated

Every component page comes from `../registry.json` plus files on disk, so none is written by hand. Changing a component's props or JSDoc updates its page on the next build. Getting Started, Changes and the Foundations pages have their own routes.

| Source | Becomes |
| --- | --- |
| `../registry.json` item: `name`, `title`, `description`, `categories` (`atom`, `molecule` or `organism`, plus `mobile` and/or `web`) | Sidebar entry under its Atoms / Molecules / Organisms group, whether the header's All / Mobile / Web switch lists it, `/components/<name>` page, title and description, install command |
| `meta.parent` of an item | Documents it in the **Sub-components** section of that component's page, with its own preview, variants and source, instead of on a page of its own. The old address redirects there |
| `components/kai/<name>.tsx` (the item's `target`) | The **Source** code block |
| `examples/<name>.tsx` (default export) | The **Preview** and **Code** tabs under the install card: the live component, and this file |
| The component's props, read by `lib/preview.ts` | The dropdowns and text boxes above the preview, and the code line under it |
| The component source, read by `lib/anatomy.ts` | The **Anatomy** section: variant props (literal unions and booleans, with defaults and JSDoc), library components it imports or lists in `registryDependencies` (and which components use it), other components in the file, and extra `registry:file` assets |
| `components.json` → `registries["@kai"]` | The "Registry JSON" link on each component page |
| `lib/changes.json` | The Changes page, `changes.md`, `changes.json` and `llms.txt`, and the version on each component page and in each published component |

There is no landing page: `/` redirects to the Getting Started guide (`app/getting-started/page.tsx`).

To add a component, follow [Adding a component](../README.md#adding-a-component) in the project README.

## Where things live

| Path | What it does |
| --- | --- |
| `lib/registry.ts` | Reads the registry and files once at build time |
| `app/page.tsx` | Redirects `/` to `/getting-started` |
| `app/getting-started/page.tsx` | The installation guide |
| `app/changes/page.tsx` | Versions, releases and how to update a project |
| `app/changes.md/`, `app/changes.json/`, `app/llms.txt/` | The same for agents, written as files by the static export |
| `lib/changes.ts` | Reads `lib/changes.json` and writes the agent files' text |
| `scripts/build-registry.mjs` | `npm run registry`: puts the versions in the components and rebuilds `../r/`. See [Changing a component](../README.md#changing-a-component) |
| `app/foundations/[slug]/page.tsx` | Colors, Typography and Spacing, from `lib/foundations.ts` and `lib/tokens.json` |
| `app/foundations/symbols/` | Material Symbols browser |
| `app/preview/[name]/` | A component's example on its own; the previews load it in an iframe so it can be shown at mobile or desktop width |
| `app/components/layout.tsx` | Sidebar layout for component pages |
| `app/components/[name]/page.tsx` | One static page per component; parts redirect to their parent's page |
| `components/ui/ComponentPage.tsx` | Template for a component page |
| `components/ui/ComponentExample.tsx` | A component's Preview and Code tabs, for the component and each of its sub-components |
| `components/ui/ComponentPreview.tsx` | Preview pane: Mobile / Desktop toggle, controls and code line |
| `components/ui/Tabs.tsx` | Tabs: Preview / Code on a component page, Changes / New on the Changes page |
| `lib/preview.ts` | Preview controls, with overrides for what can't be read from the props |
| `lib/anatomy.ts` | Reads props, variants and used components from the source |
| `components/kai/tokens.css` | Colour tokens of the components, built from `lib/tokens.json` by `npm run tokens` |
| `components/ui/CodeBlock.tsx` | Code highlighted with Shiki at build time |
| `components/ui/ThemeToggle.tsx` | Light/dark switch, saved in `localStorage` |
| `app/globals.css` | Styles and colours of the docs site itself, for light and dark mode |

## Static export and GitHub Pages

`next.config.ts` sets `output: "export"` and reads the base path from `PAGES_BASE_PATH`. The deploy workflow sets it to `/kai`. Cache Components and Partial Prefetching are turned off because they need a running Next.js server.
