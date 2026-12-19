import type { ScaleToken, TextStyle, Tokens } from "@/lib/foundations";
import DocumentationSection from "@/components/ui/DocumentationSection";
import type { FoundationTab } from "./FoundationTabs";

const WEIGHTS: Record<string, number> = { Regular: 400, Medium: 500, Semibold: 600 };
const TW_WEIGHT: Record<string, string> = { Regular: "font-normal", Medium: "font-medium", Semibold: "font-semibold" };

const round = (n: number) => Math.round(n * 100) / 100;
const px = (n: number) => `${round(n)}px`;

/** Tailwind classes that reproduce a text style, e.g. text-[57px]/[64px] tracking-[-0.25px]. */
const classesFor = (style: TextStyle) =>
  [`text-[${px(style.size)}]/[${px(style.lineHeight)}]`, style.tracking ? `tracking-[${px(style.tracking)}]` : null]
    .filter(Boolean)
    .join(" ");

const Code = ({ children }: { children: React.ReactNode }) => (
  <code className="rounded border border-line bg-card px-1.5 py-0.5 font-mono text-[12px]">{children}</code>
);

const StyleTable = ({ styles }: { styles: TextStyle[] }) => {
  const roles = [...new Set(styles.map((s) => s.role))];
  return (
    <div className="space-y-10">
      {roles.map((role) => (
        <div key={role}>
          <p className="eyebrow mb-3">{role}</p>
          <ul className="border-t border-line">
            {styles
              .filter((s) => s.role === role)
              .map((style) => (
                <li
                  key={`${style.platform}/${style.role}/${style.scale}`}
                  className="grid gap-x-6 gap-y-2 border-b border-line py-4 md:grid-cols-[minmax(0,1fr)_260px] md:items-center"
                >
                  <p
                    className="min-w-0 truncate"
                    style={{
                      fontSize: style.size,
                      lineHeight: px(style.lineHeight),
                      letterSpacing: px(style.tracking),
                      fontWeight: WEIGHTS[style.weights[0]],
                    }}
                  >
                    {role} {style.scale}
                  </p>
                  <div className="space-y-1.5 text-sm">
                    <p className="font-mono text-[12px] text-muted">
                      {style.platform}/{style.role}/{style.scale}
                    </p>
                    <p>
                      {style.size}/{style.lineHeight} · tracking {round(style.tracking)}
                    </p>
                    <p className="flex flex-wrap gap-1.5">
                      <Code>{classesFor(style)}</Code>
                      {style.weights.map((w) => (
                        <Code key={w}>{TW_WEIGHT[w]}</Code>
                      ))}
                    </p>
                  </div>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

const ScaleTable = ({
  tokens,
  unit = "",
  preview,
}: {
  tokens: ScaleToken[];
  unit?: string;
  preview?: (token: ScaleToken) => React.ReactNode;
}) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[520px] text-left text-sm">
      <thead>
        <tr className="border-b border-line text-muted">
          <th className="py-2 pr-4 font-normal">Token</th>
          <th className="py-2 pr-4 font-normal">Value</th>
          <th className="py-2 pr-4 font-normal">CSS name</th>
          {preview && <th className="py-2 font-normal">Preview</th>}
        </tr>
      </thead>
      <tbody>
        {tokens.map((token) => (
          <tr key={token.name} className="border-b border-line">
            <td className="py-2.5 pr-4 font-mono text-[13px]">{token.name}</td>
            <td className="py-2.5 pr-4">
              {typeof token.value === "number" ? round(token.value) : token.value}
              {typeof token.value === "number" && unit}
            </td>
            <td className="py-2.5 pr-4 font-mono text-[12px] text-blue">{token.cssVar ?? "—"}</td>
            {preview && <td className="py-2.5">{preview(token)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Platform = ({
  typography,
  platform,
  id,
}: {
  typography: Tokens["typography"];
  platform: "Web" | "Mobile";
  id: string;
}) => {
  const { families, weights, tracking, sizes, lineHeights, textStyles } = typography;
  const key = platform.toLowerCase();
  const styles = textStyles.filter((s) => s.platform === platform);
  const ownSizes = sizes.filter((t) => t.name.split("/")[1] === key);
  const ownLineHeights = lineHeights.filter((t) => t.name.split("/")[1] === key);

  return (
    <>
      <DocumentationSection id={`${id}-styles`} title={`Text styles (${styles.length})`}>
        <p className="mb-6 max-w-2xl text-sm text-muted">
          Each style comes in the weights listed beside it. The preview uses the first weight. Figma sets every
          style in Inter; the components inherit your app&apos;s font, so this site shows them in its own font.
        </p>
        <StyleTable styles={styles} />
      </DocumentationSection>

      <DocumentationSection id={`${id}-sizes`} title={`Font sizes and line heights`}>
        <div className="grid gap-10 xl:grid-cols-2">
          <div>
            <p className="eyebrow mb-3">Font sizes</p>
            <ScaleTable
              tokens={ownSizes}
              unit="px"
              preview={(t) => (
                <span className="block max-w-[220px] truncate leading-none" style={{ fontSize: Math.min(Number(t.value), 48) }}>
                  Aa
                </span>
              )}
            />
          </div>
          <div>
            <p className="eyebrow mb-3">Line heights</p>
            <ScaleTable tokens={ownLineHeights} unit="px" />
          </div>
        </div>
      </DocumentationSection>

      <DocumentationSection id={`${id}-shared`} title="Families, weights and letter spacing">
        <p className="mb-6 max-w-2xl text-sm text-muted">Shared by desktop and mobile.</p>
        <div className="space-y-12">
          <div>
            <p className="eyebrow mb-3">Font families</p>
            <ScaleTable tokens={families} />
          </div>
          <div>
            <p className="eyebrow mb-3">Weights</p>
            <ScaleTable
              tokens={weights}
              preview={(t) => <span style={{ fontWeight: Number(t.value) }}>The quick brown fox</span>}
            />
          </div>
          <div>
            <p className="eyebrow mb-3">Letter spacing</p>
            <ScaleTable
              tokens={tracking}
              unit="px"
              preview={(t) => <span style={{ letterSpacing: `${Number(t.value)}px` }}>LETTER SPACING</span>}
            />
          </div>
        </div>
      </DocumentationSection>
    </>
  );
};

/** Figma calls the desktop styles "Web". */
export const typographyTabs = (typography: Tokens["typography"]): FoundationTab[] => [
  {
    id: "mobile",
    label: "Mobile",
    count: typography.textStyles.filter((s) => s.platform === "Mobile").length,
    content: <Platform typography={typography} platform="Mobile" id="mobile" />,
  },
  {
    id: "desktop",
    label: "Desktop",
    count: typography.textStyles.filter((s) => s.platform === "Web").length,
    content: <Platform typography={typography} platform="Web" id="desktop" />,
  },
];
