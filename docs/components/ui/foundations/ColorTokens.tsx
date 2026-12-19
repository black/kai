import type { ColorToken, PrimitiveColor } from "@/lib/foundations";
import type { FoundationTab } from "./FoundationTabs";
import CopyButton from "@/components/ui/CopyButton";
import DocumentationSection from "@/components/ui/DocumentationSection";


const GROUPS = [
  { prefix: "bg/", id: "background", title: "Background" },
  { prefix: "fg/", id: "foreground", title: "Foreground" },
  { prefix: "border/", id: "border", title: "Border" },
  { prefix: "data-visualization/", id: "data-visualization", title: "Data visualisation" },
];

/** Groups tokens by their second path segment, e.g. bg/primary/hover → "primary". */
function bySubgroup(tokens: ColorToken[]) {
  const map = new Map<string, ColorToken[]>();
  for (const token of tokens) {
    const key = token.name.split("/")[1];
    map.set(key, [...(map.get(key) ?? []), token]);
  }
  return [...map.entries()];
}

/** A checkerboard behind each swatch shows transparent and translucent tokens. */
const checker =
  "bg-[conic-gradient(#0000000f_25%,transparent_0_50%,#0000000f_0_75%,transparent_0)] bg-[length:10px_10px]";

type Kind = "fill" | "text" | "border";
const kindOf = (token: ColorToken): Kind =>
  token.name.startsWith("fg/") ? "text" : token.name.startsWith("border/") ? "border" : "fill";

/** One theme's half of the preview: the token drawn on that theme's canvas. */
const ThemePreview = ({
  hex,
  canvas,
  kind,
  mode,
}: {
  hex: string;
  canvas: string;
  kind: Kind;
  mode: "Light" | "Dark";
}) => {
  const onCanvas = mode === "Light" ? INK : "#f9fafb";
  return (
    <div className="relative flex h-24 flex-1 items-center justify-center" style={{ background: canvas }}>
      <span className="absolute left-2.5 top-2 text-[10px] font-medium" style={{ color: onCanvas, opacity: 0.55 }}>
        {mode === "Light" ? "☀︎ Light" : "☾ Dark"}
      </span>
      {kind === "text" ? (
        <span className="flex flex-col items-center gap-0.5" style={{ color: hex }}>
          <span className="text-[30px] font-medium leading-none tracking-[-0.02em]">Aa</span>
          <span className="text-[10px] font-medium opacity-90">{contrast(hex.slice(0, 7), canvas).toFixed(1)}:1</span>
        </span>
      ) : kind === "border" ? (
        <span className="h-11 w-[62%] rounded-lg border-2" style={{ borderColor: hex }} />
      ) : (
        <span className={`h-11 w-[62%] overflow-hidden rounded-lg ${checker}`}>
          <span
            className="block size-full rounded-lg"
            style={{ background: hex, boxShadow: `inset 0 0 0 1px ${mode === "Light" ? "#0000000f" : "#ffffff14"}` }}
          />
        </span>
      )}
    </div>
  );
};

const ModeRow = ({ mode, hex, primitive }: { mode: "Light" | "Dark"; hex: string; primitive?: string }) => (
  <div className="flex items-center gap-2 font-mono text-[12px]">
    <span className={`size-3.5 shrink-0 overflow-hidden rounded-[4px] border border-line ${checker}`}>
      <span className="block size-full" style={{ background: hex }} />
    </span>
    <span className="w-3 shrink-0 text-muted">{mode === "Light" ? "☀︎" : "☾"}</span>
    <span className="uppercase">{hex}</span>
    {primitive && <span className="ml-auto truncate text-muted">{primitive}</span>}
  </div>
);

const SemanticCard = ({
  token,
  title,
  canvas,
  primitive,
}: {
  token: ColorToken;
  title: string;
  canvas: { light: string; dark: string };
  primitive: (hex: string) => string | undefined;
}) => {
  const kind = kindOf(token);
  return (
    <li className="group flex flex-col overflow-hidden rounded-xl border border-line bg-card transition-shadow hover:shadow-[0_8px_28px_-14px_rgb(0_0_0/0.4)]">
      <div className="flex border-b border-line">
        <ThemePreview hex={token.light} canvas={canvas.light} kind={kind} mode="Light" />
        <ThemePreview hex={token.dark} canvas={canvas.dark} kind={kind} mode="Dark" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-3.5">
        <div>
          <p className="text-[16px] leading-snug tracking-[-0.01em]">{title}</p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <code className="min-w-0 break-all font-mono text-[12px] text-blue">{token.cssVar}</code>
            <CopyButton
              value={token.cssVar}
              className="-my-1.5 -mr-1.5 shrink-0 md:opacity-0 md:group-hover:opacity-60 md:focus-visible:opacity-100"
            />
          </div>
          {token.derivedName && <p className="mt-0.5 text-[11px] text-muted">No code name in Figma; named here.</p>}
        </div>
        <div className="mt-auto space-y-1.5 border-t border-line pt-3">
          <ModeRow mode="Light" hex={token.light} primitive={primitive(token.light)} />
          <ModeRow mode="Dark" hex={token.dark} primitive={primitive(token.dark)} />
        </div>
      </div>
    </li>
  );
};

const Semantic = ({ colors, primitives }: { colors: ColorToken[]; primitives: PrimitiveColor[] }) => {
  // Name the primitive behind each value, e.g. brand/600, when one has the same hex.
  const byHex = new Map(primitives.map((c) => [c.value.toLowerCase(), `${c.family}/${c.step}`]));
  const primitive = (hex: string) => byHex.get(hex.toLowerCase());
  // Previews sit on each theme's own canvas colour.
  const canvasToken = colors.find((c) => c.cssVar === "--background");
  const canvas = { light: canvasToken?.light ?? "#ffffff", dark: canvasToken?.dark ?? "#030712" };

  return (
    <>
      <p className="mt-10 max-w-2xl text-sm text-muted">
        Each card shows the token in both themes at once, on that theme&apos;s canvas: fills as a block, text tokens as
        type with their contrast, and borders as an outline. Below are the values and the primitive each one uses.
      </p>
      {GROUPS.map((group) => {
        const tokens = colors.filter((c) => c.name.startsWith(group.prefix));
        if (!tokens.length) return null;
        return (
          <DocumentationSection key={group.id} id={group.id} title={`${group.title} (${tokens.length})`}>
            <div className="space-y-10">
              {bySubgroup(tokens).map(([subgroup, items]) => (
                <div key={subgroup}>
                  <p className="eyebrow mb-3">{subgroup}</p>
                  <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {items.map((token) => (
                      <SemanticCard
                        key={token.name}
                        token={token}
                        title={token.name.split("/").slice(2).join(" / ") || subgroup}
                        canvas={canvas}
                        primitive={primitive}
                      />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </DocumentationSection>
        );
      })}
    </>
  );
};

/** WCAG relative luminance and contrast ratio. */
const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1, 7), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const INK = "#111827";

interface Usage {
  cssVar: string;
  mode: "Light" | "Dark";
}

const PrimitiveCard = ({ color, usedBy }: { color: PrimitiveColor; usedBy: Usage[] }) => {
  // Show whichever of white or ink text reads better on the colour.
  const onWhite = contrast(color.value, "#ffffff");
  const onInk = contrast(color.value, INK);
  const fg = onWhite >= onInk ? "#ffffff" : INK;
  const ratio = Math.max(onWhite, onInk);
  const grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA large" : "Fail";
  const shown = usedBy.slice(0, 4);

  return (
    <li className="group flex flex-col overflow-hidden rounded-xl border border-line bg-card transition-shadow hover:shadow-[0_8px_28px_-14px_rgb(0_0_0/0.4)]">
      <div
        className="flex h-32 flex-col justify-between p-3 shadow-[inset_0_-1px_0_rgb(0_0_0/0.06)]"
        style={{ background: color.value, color: fg }}
      >
        <span className="flex items-center justify-between text-[11px] font-medium">
          <span className="opacity-80">{color.family}</span>
          <span
            className="rounded-full border border-current px-1.5 py-0.5 leading-none"
            title={`${fg === INK ? "Dark" : "White"} text contrast ${ratio.toFixed(2)}:1`}
          >
            {ratio.toFixed(1)} · {grade}
          </span>
        </span>
        <span className="text-[28px] leading-none tracking-[-0.03em]">{color.step}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[13px] uppercase">{color.value}</span>
          <CopyButton
            value={color.value}
            className="-my-1 -mr-1.5 shrink-0 md:opacity-0 md:group-hover:opacity-60 md:focus-visible:opacity-100"
          />
        </div>
        <div className="mt-auto flex flex-wrap gap-1">
          {usedBy.length ? (
            <>
              {shown.map((u) => (
                <span
                  key={u.cssVar + u.mode}
                  title={`${u.cssVar} in ${u.mode.toLowerCase()} mode`}
                  className="inline-flex max-w-full items-center gap-1 rounded-md bg-paper px-1.5 py-0.5 font-mono text-[10.5px] leading-4"
                >
                  <span className="break-all text-blue">{u.cssVar}</span>
                  <span className="shrink-0 text-muted">{u.mode === "Light" ? "☀︎" : "☾"}</span>
                </span>
              ))}
              {usedBy.length > shown.length && (
                <span className="rounded-md px-1.5 py-0.5 font-mono text-[10.5px] leading-4 text-muted">
                  +{usedBy.length - shown.length}
                </span>
              )}
            </>
          ) : (
            <span className="font-mono text-[10.5px] leading-4 text-muted">Not used by a semantic token</span>
          )}
        </div>
      </div>
    </li>
  );
};

const Primitives = ({ primitives, colors }: { primitives: PrimitiveColor[]; colors: ColorToken[] }) => {
  const families = [...new Set(primitives.map((c) => c.family))];
  // Which semantic tokens resolve to each hex, in each theme.
  const usage = new Map<string, Usage[]>();
  for (const token of colors) {
    for (const mode of ["Light", "Dark"] as const) {
      const hex = (mode === "Light" ? token.light : token.dark).toLowerCase();
      usage.set(hex, [...(usage.get(hex) ?? []), { cssVar: token.cssVar, mode }]);
    }
  }

  return (
    <>
      <p className="mt-10 max-w-2xl text-sm text-muted">
        The raw palette from the Figma Primitives collection. Components don&apos;t use these directly: they use the
        semantic tokens, which point at a primitive for each theme. Each card lists those tokens (☀︎ light, ☾ dark) and
        the contrast of the better of white or dark text on the colour: AA is at least 4.5:1, enough for body text.
      </p>
      {families.map((family) => {
        const steps = primitives.filter((c) => c.family === family);
        const title = family === "ai" ? "AI" : `${family[0].toUpperCase()}${family.slice(1)}`;
        return (
          <DocumentationSection key={family} id={`primitive-${family}`} title={`${title} (${steps.length})`}>
            <div className="mb-5 flex h-3 overflow-hidden rounded-full border border-line">
              {steps.map((c) => (
                <span key={c.name} className="flex-1" style={{ background: c.value }} title={`${c.step} ${c.value}`} />
              ))}
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {steps.map((c) => (
                <PrimitiveCard key={c.name} color={c} usedBy={usage.get(c.value.toLowerCase()) ?? []} />
              ))}
            </ul>
          </DocumentationSection>
        );
      })}
    </>
  );
};

export const colorTabs = (colors: ColorToken[], primitives: PrimitiveColor[]): FoundationTab[] => [
  {
    id: "semantic",
    label: "Semantic",
    count: colors.length,
    content: <Semantic colors={colors} primitives={primitives} />,
  },
  { id: "primitives", label: "Primitives", count: primitives.length, content: <Primitives primitives={primitives} colors={colors} /> },
];
