# KAI UI

Copy-paste React components, distributed as a [shadcn](https://ui.shadcn.com) registry and documented on a static Next.js site.

- **Docs:** https://black.github.io/kai/
- **Registry:** `https://black.github.io/kai/r/{name}.json`

| Level | Components |
| --- | --- |
| Atoms | [Button](https://black.github.io/kai/components/button/), [Tag](https://black.github.io/kai/components/tag/), [Label](https://black.github.io/kai/components/label/), [Title Stack](https://black.github.io/kai/components/title-stack/), [Chip](https://black.github.io/kai/components/chip/), [Body Stack](https://black.github.io/kai/components/body-stack/), [Checkbox](https://black.github.io/kai/components/checkbox/), [Toggle Switch](https://black.github.io/kai/components/toggle-switch/), [Media](https://black.github.io/kai/components/media/), [Avatar](https://black.github.io/kai/components/avatar/), [Orb](https://black.github.io/kai/components/orb/), [Link](https://black.github.io/kai/components/link/), [Response](https://black.github.io/kai/components/response/) |
| Molecules | [Toast](https://black.github.io/kai/components/toast/), [Toggle Group](https://black.github.io/kai/components/toggle-group/), [Breadcrumb](https://black.github.io/kai/components/breadcrumb/), [Pagination](https://black.github.io/kai/components/pagination/), [Bottom Navbar](https://black.github.io/kai/components/bottom-navbar/), [Option Card](https://black.github.io/kai/components/option-card/), [Stats Card](https://black.github.io/kai/components/stats-card/), [Screening Option](https://black.github.io/kai/components/screening-option/), [Enrolled By](https://black.github.io/kai/components/enrolled-by/), [Card Actions](https://black.github.io/kai/components/card-actions/) |
| Organisms | [KPI Card](https://black.github.io/kai/components/kpi-card/), [Appbar](https://black.github.io/kai/components/appbar/), [Sidebar](https://black.github.io/kai/components/sidebar/), [Top Navbar](https://black.github.io/kai/components/top-navbar/), [Patient Profile Card](https://black.github.io/kai/components/patient-profile-card/), [Program Summary Card](https://black.github.io/kai/components/program-summary-card/), [Patient Summary Card](https://black.github.io/kai/components/patient-summary-card/), [Audio Recorder](https://black.github.io/kai/components/audio-recorder/), [Add Reason](https://black.github.io/kai/components/add-reason/), [Reason Note](https://black.github.io/kai/components/reason-note/), [AI Audio Transcription](https://black.github.io/kai/components/ai-audio-transcription/), [Bottom Sheet](https://black.github.io/kai/components/bottom-sheet/) |

Each component page starts with the install command, then has a live preview and its code, its props and variants, and the source. Parts that only one component uses, such as the Sidebar's item, are documented on that component's page. The switch in the site header narrows the list to mobile or web components.

## Using the components

Add the KAI registry to your project's `components.json`:

```json
{
  "registries": {
    "@kai": "https://black.github.io/kai/r/{name}.json"
  }
}
```

Add the colour tokens, then install any component by name:

```bash
npx shadcn@latest add @kai/tokens
npx shadcn@latest add @kai/button
```

The full guide, including the CSS set-up, dark mode and fonts, is on the [Getting Started](https://black.github.io/kai/getting-started/) page.

The component's source is copied into `components/kai/` in your project, along with any other KAI components it uses, so you own the code and can change it freely.

```tsx
import Button from "@/components/kai/button";

export default function Page() {
  return <Button label="Click me" />;
}
```

Text, icons, menus and lists are all props, so you fill the components from your own data:

```tsx
<Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Reports" }]} />

<Appbar title="Dashboard" programs={programs} program={programId} onProgramChange={setProgramId} />
```

## Repository layout

```
kai/
├── registry.json          # Registry manifest: every component's name, title, description, files
├── r/                     # Built registry items served to the shadcn CLI (one JSON per component)
├── docs/                  # Documentation site (Next.js, static export)
│   ├── components/kai/    # Component source shown in the docs and installed by the CLI
│   ├── examples/          # One demo per component: the Preview and Code tabs
│   ├── lib/registry.ts    # Reads registry.json + files on disk to build every docs page
│   ├── lib/preview.ts     # Controls shown above each live preview
│   ├── lib/tokens.json    # Colour tokens, light and dark (`npm run tokens` builds the CSS)
│   ├── components/ui/     # Docs-site UI (page template, sidebar, code blocks, theme toggle)
│   └── app/               # Routes: /getting-started, /foundations/[slug], /foundations/symbols, /components/[name], /preview/[name] (/ redirects to Getting Started)
└── .github/workflows/
    └── deploy-docs.yml    # Builds the docs and publishes them with r/ to GitHub Pages
```

## Adding a component

The docs are generated from `registry.json` and files on disk, so there is no docs page to write by hand.

1. **Write the component** at `docs/components/kai/<name>.tsx`. Reuse the library's components and colour tokens, and take text, icons and lists as props.
2. **Register it** in `registry.json`:

   ```json
   {
     "name": "badge",
     "type": "registry:component",
     "title": "Badge",
     "description": "A small status label.",
     "categories": ["atom", "mobile", "web"],
     "registryDependencies": ["@kai/tokens"],
     "files": [
       {
         "path": "components/ui/badge.tsx",
         "type": "registry:component",
         "target": "components/kai/badge.tsx"
       }
     ]
   }
   ```

   - `categories`: one level (`atom`, `molecule` or `organism`), which sets the sidebar group, and `mobile`, `web` or both, which the header switch filters by.
   - `registryDependencies`: `@kai/tokens`, plus every KAI component it imports, such as `@kai/label`. The CLI installs them too.
   - `meta`: `{ "parent": "sidebar" }` for a part that only that component uses. It is then documented on the parent's page instead of getting its own page and sidebar entry. Leave it out for anything used on its own or by several components.
   - `dependencies`: `["@nine-thirty-five/material-symbols-react"]` if it imports icons.

   The docs read the source from `docs/<target>`, so `target` must match where you saved the file in step 1.

3. **Add an example** at `docs/examples/<name>.tsx` with a default export:

   ```tsx
   import type { ComponentProps } from "react";
   import Badge from "@/components/kai/badge";

   export default function BadgeExample(
     props: Partial<ComponentProps<typeof Badge>>,
   ) {
     return <Badge label="New" {...props} />;
   }
   ```

   This file is rendered as the live preview, and its source is shown in the Code tab next to it. Spread `props` last: the dropdowns and text boxes above the preview pass their values through it. They are read from the component's props; anything that can't be read goes in `docs/lib/preview.ts`. Without it, the page still builds and shows a "No preview yet" note.

4. **Publish the registry item** as `r/<name>.json` with the component's source embedded under `files[].content`. Use an existing file in `r/` as the template. This is the file the shadcn CLI downloads, so update it every time you change the component.

The sidebar entry, the `/components/<name>` page, the install command, the preview, its code and the source code all appear automatically.

## Running the docs locally

```bash
cd docs
npm install
npm run dev
```

Open http://localhost:3000.

To build the static site into `docs/out/`, run:

```bash
npm run build
```

The site is built with `output: "export"`, so `next start` is not used. Serve `docs/out/` with any static file server.

## Deployment

Every push to `main` that touches `docs/`, `r/` or the workflow runs [`deploy-docs.yml`](.github/workflows/deploy-docs.yml). The workflow:

1. Builds the docs with `PAGES_BASE_PATH=/kai`, so links and assets work under `https://black.github.io/kai/`.
2. Copies `r/` into `docs/out/r` so the registry is served next to the docs.
3. Publishes `docs/out` to GitHub Pages.

If the repository is renamed or served from a custom domain, change or remove `PAGES_BASE_PATH` in the workflow.

To reproduce the Pages build locally, run this from PowerShell:

```powershell
$env:PAGES_BASE_PATH='/kai'; npm run build
```

Avoid Git Bash for this command, because it rewrites `/kai` into a Windows path.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, static export)
- [Tailwind CSS 4](https://tailwindcss.com)
- [Shiki](https://shiki.style) for build-time syntax highlighting
- [Material Symbols](https://fonts.google.com/icons) (Outlined, weight 300) for the components' icons, from [`@nine-thirty-five/material-symbols-react`](https://www.npmjs.com/package/@nine-thirty-five/material-symbols-react)
- [Geist](https://vercel.com/font), and [Lucide](https://lucide.dev) icons for the docs site's own interface
