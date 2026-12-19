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
   - Registry entry in the root `registry.json`, with `name`, `type: "registry:component"`, `title`, `description` and a file whose `target` is `components/kai/<name>.tsx`. Add `categories` with one atomic design level, which sets where it appears in the docs sidebar: `["atom"]` (a single element such as a button, label or input), `["molecule"]` (a few atoms working together, such as a toast) or `["organism"]` (a self-contained section built from molecules or atoms, such as a KPI card)
   - Example: `docs/examples/<name>.tsx` with a default export that renders the component. It becomes the docs preview and usage snippet.
   - Published item: `r/<name>.json`, based on an existing file in `r/`, with the component source embedded in `files[].content`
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
- Reuse existing design tokens and library components.
- **Colours always come from the colour tokens, never hex values or Tailwind palette colours.** Every Figma colour variable has a CSS name (`get_design_context` shows it as `var(--primary,#11777c)`; `get_variable_defs` lists them). Use that name with Tailwind's variable syntax: `bg-(--primary)`, `text-(--foreground)`, `border-(--input)`, `ring-(--input)`, `outline-(--ring)`. The tokens live in `docs/lib/tokens.json` and `docs/components/kai/tokens.css` (light, with dark under `.dark`); if Figma uses a colour variable that isn't there, add it to the JSON and run `npm run tokens`. See the Colors page at `/foundations/colors`.
- Give every registry item `"registryDependencies": ["@kai/tokens"]` so installs get the tokens.
- Icons and images that are a single colour from a token: keep the downloaded Figma SVG, and draw it as a CSS mask filled with the token (`style={{ maskImage: url(icon.src) }}` plus `bg-(--token)` or `bg-current`), so it follows light and dark mode. Use `<img>` only for multi-colour artwork or photos.
- Check the component in dark mode too (toggle the theme on the docs site); every colour must change with the theme.
- Preserve the Figma design and its intended behaviour.
- Follow existing naming, file organisation and export conventions: kebab-case file name, PascalCase component name, default export.
- Do not create duplicate components or modify unrelated library components. If a component with the same name or purpose exists, stop and ask.
