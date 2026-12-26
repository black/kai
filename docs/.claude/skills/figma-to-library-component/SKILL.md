---
name: figma-to-library-component
description: Convert a Figma design (from a Figma URL or node reference supplied in the task) into a React component and add it to the KAI UI component library. Use when the user asks to build, implement or add a component from Figma.
---

# Figma to Library Component

Convert the Figma design provided in the task into a React component and add it to the existing component library.

The Figma source is an input to this skill, not part of it. Work with whichever Figma URL or node is supplied at execution time. Never hardcode a Figma source. If no Figma URL or node is given, ask for one before starting.

## Workflow

1. **Get the source.** Take the Figma URL or node reference from the task. Use the Figma MCP tools (load the `figma-design-to-code` skill before calling `get_design_context`).
2. **Inspect the node.** Read its component properties, variants, nested elements and design tokens (`get_design_context`, `get_variable_defs`, `get_screenshot`).
3. **Implement the component** as a reusable React component, following the mandatory pattern below and the existing library conventions.
4. **Register and publish it** in the library so it is available for use:
   - Component: `docs/components/kai/<name>.tsx`
   - Registry entry in the root `registry.json`, with `name`, `type: "registry:component"`, `title`, `description` and a file whose `target` is `components/kai/<name>.tsx`. Add `categories` with one atomic design level, which sets where it appears in the docs sidebar: `["atom"]` (a single element such as a button, label or input), `["molecule"]` (a few atoms working together, such as a toast) or `["organism"]` (a self-contained section built from molecules or atoms, such as a KPI card). Also add the platform it is for, which sets where the header's All / Mobile / Web switch lists it: `"mobile"` (from a mobile app design), `"web"` (from a web or dashboard design) or both for a shared element such as a button, e.g. `["organism", "mobile"]`
   - Example: `docs/examples/<name>.tsx` with a default export that renders the component. It takes the component's props and spreads them last (`<Badge label="New" {...props} />`), so the preview controls work. It becomes the docs page's Preview and Code tabs. Props that hold an object, list or icon need an `elementProps` entry in `docs/lib/preview.ts` to show in the preview's code line.
   - Version and change: add an entry to the newest release in `docs/lib/changes.json`, or start a new release at the top if that one is already public. Give the component a version (1.0.0 for a new one), and an `action` if projects that use it must change their code. "Changing a component" in the root README explains the types and versions
   - Published item: run `npm run registry` in `docs/`. It writes `r/<name>.json` and the version line at the end of the source; never edit either by hand. Do both steps again after every later change to a component, including to other components you had to update
5. **Verify against the Figma source.**
   - Run `npm run build` in `docs/`.
   - Open `/components/<name>` on the docs dev server and compare it with the Figma screenshot (layout, spacing, colors, typography, variants and states).

## Mandatory component pattern

Always use this exact component structure:

```tsx
"use client"; // Only when required

import ...

interface Props {
  // Component properties
}

const ComponentName = (props: Props) => {
  /* Extract properties */
  const { prop1, prop2 } = props;

  /* Business logic */

  return (
    <>
      {/* Component JSX */}
    </>
  );
};

export default ComponentName;
```

## Constraints

- Never deviate from the prescribed component pattern.
- Always define an explicit `Props` interface.
- Always extract props using object destructuring.
- Use `"use client"` only when client-side functionality is needed (state, effects, event handlers, browser APIs).
- Reuse existing design tokens and library components. Write custom markup only for what the library doesn't have.
- Pass text, icons, menus and lists as props, never built in. Use `children` for a slot that takes any content.
- Move a repeated or self-contained part (a menu row, a dropdown) into its own component file and import it. If only one component uses it, give its registry item `"meta": { "parent": "<name>" }` (in `registry.json` and `r/`), so it is documented on the parent's page instead of being listed separately. Remove `parent` once a second component uses it.
- Keep props few: work out in the component what can be worked out (Breadcrumb folds long paths by itself) instead of adding a prop.
- **Colours always come from the colour tokens, never hex values or Tailwind palette colours.** Every Figma colour variable has a CSS name (`get_design_context` shows it as `var(--primary,#11777c)`; `get_variable_defs` lists them). Use that name with Tailwind's variable syntax: `bg-(--primary)`, `text-(--foreground)`, `border-(--input)`, `ring-(--input)`, `outline-(--ring)`. The tokens live in `docs/lib/tokens.json` and `docs/components/kai/tokens.css` (light, with dark under `.dark`); if Figma uses a colour variable that isn't there, add it to the JSON and run `npm run tokens`. See the Colors page at `/foundations/colors`.
- Give every registry item `"registryDependencies": ["@kai/tokens"]` so installs get the tokens, and add `@kai/<name>` for each library component it imports.
- **Icons are Material Symbols, imported by name; don't download their SVGs.** Import from `@nine-thirty-five/material-symbols-react/outlined/300` (Outlined, weight 300, the Figma style), or `/outlined/300/filled` for filled ones. Find the name on the Symbols page at `/foundations/symbols`. Size and colour them with classes: `<Home className="size-6 text-(--primary)" />`. Add `"dependencies": ["@nine-thirty-five/material-symbols-react"]` to the registry item.
- Single-colour artwork that isn't a Material Symbol (such as the AI sparkle): draw it as an inline `<svg fill="currentColor">` in the component, so it follows light and dark mode. Use `<img>` only for multi-colour artwork or photos.
- Check the component in dark mode too (toggle the theme on the docs site); every colour must change with the theme.
- Preserve the Figma design and its intended behaviour.
- **Use the component's Figma name** (`titlestack` → Title Stack), not one of your own. If the node has only a generic layer name, such as `Instance` or `List Items/Default`, use its page's name (`option-card` → Option Card).
- Follow existing naming, file organisation and export conventions: kebab-case file name, PascalCase component name, default export.
- Do not create duplicate components or modify unrelated library components. If a component with the same name or purpose exists, stop and ask.
