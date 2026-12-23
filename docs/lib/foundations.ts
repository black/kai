import "server-only";

import tokens from "./tokens.json";

/**
 * Foundations pages (Colors, Typography, Spacing) are generated from lib/tokens.json,
 * the variables exported from the Figma file. `npm run tokens` turns its colours into
 * components/kai/tokens.css, which the components use.
 */

export interface ColorToken {
  name: string;
  cssVar: string;
  light: string;
  dark: string;
  /** True when Figma has no code name for the token and the CSS name was made up here. */
  derivedName: boolean;
}

/** A raw palette colour from the Figma Primitives collection. Semantic tokens point at these. */
export interface PrimitiveColor {
  name: string;
  family: string;
  step: string;
  value: string;
}

export interface ScaleToken {
  name: string;
  value: number | string;
  cssVar: string | null;
}

export interface TextStyle {
  platform: string;
  role: string;
  scale: string;
  size: number;
  lineHeight: number;
  tracking: number;
  weights: string[];
}

export interface Dimension {
  name: string;
  value: number;
  tailwind?: string;
}

export interface Tokens {
  source: string;
  colors: ColorToken[];
  primitives: PrimitiveColor[];
  typography: {
    families: ScaleToken[];
    weights: ScaleToken[];
    tracking: ScaleToken[];
    sizes: ScaleToken[];
    lineHeights: ScaleToken[];
    textStyles: TextStyle[];
  };
  dimensions: Record<
    | "webSpacing"
    | "mobileGap"
    | "mobilePadding"
    | "webRadius"
    | "mobileRadius"
    | "webSize"
    | "mobileSize"
    | "grid"
    | "columns",
    Dimension[]
  >;
  devices: { mode: string; fixed: number; min: number; max: number }[];
}

export const designTokens = tokens as Tokens;

export interface FoundationDoc {
  slug: string;
  title: string;
  description: string;
}

export const FOUNDATIONS: FoundationDoc[] = [
  {
    slug: "colors",
    title: "Colors",
    description:
      "The primitive palette, and the semantic tokens built on it, with light and dark values, which components use so they follow the theme.",
  },
  {
    slug: "typography",
    title: "Typography",
    description: "Text styles for mobile and desktop, with their font sizes, line heights, weights and letter spacing.",
  },
  {
    slug: "spacing",
    title: "Spacing",
    description: "The spacing scale, gaps and padding, and the corner radii, sizes and device widths for mobile and desktop.",
  },
  {
    // Has its own page, app/foundations/symbols, instead of token tabs.
    slug: "symbols",
    title: "Symbols",
    description:
      "Material Symbols, the icons every component uses: Outlined, weight 300, as in the Figma file. Search them, preview them and copy the import.",
  },
];

export function getFoundation(slug: string): FoundationDoc | undefined {
  return FOUNDATIONS.find((f) => f.slug === slug);
}
