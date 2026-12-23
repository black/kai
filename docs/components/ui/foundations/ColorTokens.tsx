import type { ColorToken, PrimitiveColor } from "@/lib/foundations";
import type { FoundationTab } from "./FoundationTabs";
import CopyButton from "@/components/ui/CopyButton";
import DocumentationSection from "@/components/ui/DocumentationSection";
import ColorRamp from "./ColorRamp";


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

const Primitives = ({ primitives }: { primitives: PrimitiveColor[] }) => {
  // Brand first, then the rest in Figma's order.
  const families = [...new Set(primitives.map((c) => c.family))].sort(
    (x, y) => Number(y === "brand") - Number(x === "brand"),
  );
  return (
    <div className="mt-10 space-y-8">
      <p className="max-w-2xl text-sm text-muted">
        The raw palette from the Figma Primitives collection. Click a swatch to copy its hex value. Components use the
        semantic tokens, which point at these.
      </p>
      {families.map((family) => {
        const steps = primitives
          .filter((c) => c.family === family)
          .map((c) => ({
            step: c.step,
            value: c.value,
            // Whichever of white or ink text reads better on the swatch.
            fg: contrast(c.value, "#ffffff") >= contrast(c.value, INK) ? "#ffffff" : INK,
          }));
        const title = family === "ai" ? "AI" : `${family[0].toUpperCase()}${family.slice(1)}`;
        return (
          <section key={family} id={`primitive-${family}`} className="scroll-mt-32">
            <h2 className="mb-3 flex items-baseline gap-2 text-xl tracking-[-0.02em]">
              {title}
              <span className="font-mono text-xs text-muted">{steps.length}</span>
            </h2>
            <ColorRamp family={family} steps={steps} />
          </section>
        );
      })}
    </div>
  );
};

export const colorTabs = (colors: ColorToken[], primitives: PrimitiveColor[]): FoundationTab[] => [
  { id: "primitives", label: "Primitives", count: primitives.length, content: <Primitives primitives={primitives} /> },
  {
    id: "semantic",
    label: "Semantic",
    count: colors.length,
    content: <Semantic colors={colors} primitives={primitives} />,
  },
];
