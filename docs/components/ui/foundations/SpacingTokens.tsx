import type { ReactNode } from "react";
import type { Dimension, Tokens } from "@/lib/foundations";
import DocumentationSection from "@/components/ui/DocumentationSection";
import type { FoundationTab } from "./FoundationTabs";

const Code = ({ children }: { children: React.ReactNode }) => (
  <code className="rounded border border-line bg-card px-1.5 py-0.5 font-mono text-[12px]">{children}</code>
);

const Bar = ({ value, max }: { value: number; max: number }) => (
  <span
    className="block h-3 rounded-sm bg-blue/70"
    style={{ width: `${Math.max((value / max) * 100, value > 0 ? 0.8 : 0)}%` }}
  />
);

const Rows = ({
  tokens,
  tailwind,
  preview,
}: {
  tokens: Dimension[];
  tailwind?: (t: Dimension) => string | null;
  preview: (t: Dimension) => React.ReactNode;
}) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[560px] text-left text-sm">
      <thead>
        <tr className="border-b border-line text-muted">
          <th className="py-2 pr-4 font-normal">Token</th>
          <th className="w-20 py-2 pr-4 font-normal">Value</th>
          {tailwind && <th className="py-2 pr-4 font-normal">Tailwind</th>}
          <th className="w-[38%] py-2 font-normal">Preview</th>
        </tr>
      </thead>
      <tbody>
        {tokens.map((token) => {
          const tw = tailwind?.(token);
          return (
            <tr key={token.name} className="border-b border-line">
              <td className="py-2.5 pr-4 font-mono text-[12px]">{token.name}</td>
              <td className="py-2.5 pr-4">{token.value === 9999 ? "9999 (full)" : `${token.value}px`}</td>
              {tailwind && <td className="py-2.5 pr-4">{tw ? <Code>{tw}</Code> : <span className="text-muted">—</span>}</td>}
              <td className="py-2.5">{preview(token)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

const Radius = ({ value }: { value: number }) => (
  <span
    className="block size-10 border-2 border-blue bg-blue-soft"
    style={{ borderRadius: Math.min(value, 9999), borderBottomRightRadius: 0 }}
  />
);

type Dimensions = Tokens["dimensions"];
type Devices = Tokens["devices"];

const DeviceTable = ({ devices }: { devices: Devices }) => {
  const widest = 1920;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-muted">
            <th className="py-2 pr-4 font-normal">Device</th>
            <th className="py-2 pr-4 font-normal">Design width</th>
            <th className="py-2 pr-4 font-normal">Min</th>
            <th className="py-2 pr-4 font-normal">Max</th>
            <th className="w-[38%] py-2 font-normal">Range (0–1920px)</th>
          </tr>
        </thead>
        <tbody>
          {devices.map((d) => (
            <tr key={d.mode} className="border-b border-line">
              <td className="py-2.5 pr-4">{d.mode}</td>
              <td className="py-2.5 pr-4">{d.fixed}px</td>
              <td className="py-2.5 pr-4">{d.min}px</td>
              <td className="py-2.5 pr-4">{d.max}px</td>
              <td className="py-2.5">
                <span className="relative block h-3 rounded-sm bg-line">
                  <span
                    className="absolute inset-y-0 rounded-sm bg-blue/60"
                    style={{ left: `${(d.min / widest) * 100}%`, width: `${((d.max - d.min) / widest) * 100}%` }}
                  />
                  <span className="absolute -inset-y-1 w-0.5 bg-ink" style={{ left: `${(d.fixed / widest) * 100}%` }} />
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/** Figma names each web step twice, "web/gap/gap-2-5 · web/padding/p-2-5"; pick one half. */
const webPart = (dimensions: Dimensions, part: 0 | 1): Dimension[] =>
  dimensions.webSpacing.map((d) => ({ ...d, name: d.name.split(" · ")[part] ?? d.name }));

const SideBySide = ({ left, right }: { left: ReactNode; right: ReactNode }) => (
  <div className="grid gap-10 xl:grid-cols-2">
    <div>
      <p className="eyebrow mb-3">Desktop</p>
      {left}
    </div>
    <div>
      <p className="eyebrow mb-3">Mobile</p>
      {right}
    </div>
  </div>
);

const SizeBox = ({ value }: { value: number }) => (
  <span className="block rounded-sm bg-blue/70" style={{ width: value, height: value }} />
);

const isDesktop = (d: Devices[number]) => d.mode.startsWith("Desktop");

export const spacingTabs = (dimensions: Dimensions, devices: Devices): FoundationTab[] => {
  const maxWeb = Math.max(...dimensions.webSpacing.map((d) => d.value));
  const maxMobile = Math.max(...dimensions.mobileGap.map((d) => d.value), ...dimensions.mobilePadding.map((d) => d.value));
  const webGap = webPart(dimensions, 0);
  const webPadding = webPart(dimensions, 1);

  return [
    {
      id: "spacing",
      label: "Spacing",
      count: dimensions.webSpacing.length,
      content: (
        <>
          <DocumentationSection id="spacing-scale" title="Spacing scale">
            <p className="mb-6 max-w-2xl text-sm text-muted">
              One 4px scale behind every gap and padding token. On desktop it matches Tailwind&apos;s spacing scale, so a
              step works with any spacing utility: <Code>gap-2.5</Code>, <Code>p-4</Code>, <Code>mt-6</Code>. Mobile
              uses named steps from the same values (see the Gaps and Padding tabs).
            </p>
            <Rows
              tokens={dimensions.webSpacing.map((d) => ({ ...d, name: d.tailwind ? `spacing-${d.tailwind}` : d.name }))}
              tailwind={(t) => (t.tailwind ? `*-${t.tailwind}` : null)}
              preview={(t) => <Bar value={t.value} max={maxWeb} />}
            />
          </DocumentationSection>

          <DocumentationSection id="spacing-layout" title="Layout grids and columns">
            <div className="grid gap-10 xl:grid-cols-2">
              <div>
                <p className="eyebrow mb-3">Grids</p>
                <Rows
                  tokens={dimensions.grid}
                  preview={(t) => (
                    <span
                      className="block h-10 w-24 rounded-sm border border-line"
                      style={{
                        backgroundImage:
                          "linear-gradient(to right, rgb(var(--site-blue) / 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgb(var(--site-blue) / 0.35) 1px, transparent 1px)",
                        backgroundSize: `${t.value}px ${t.value}px`,
                      }}
                    />
                  )}
                />
              </div>
              <div>
                <p className="eyebrow mb-3">Columns</p>
                <Rows
                  tokens={dimensions.columns}
                  preview={(t) => (
                    <span className="flex h-6 w-40 gap-0.5">
                      {Array.from({ length: t.value }, (_, i) => (
                        <span key={i} className="flex-1 rounded-[2px] bg-blue/60" />
                      ))}
                    </span>
                  )}
                />
              </div>
            </div>
          </DocumentationSection>
        </>
      ),
    },
    {
      id: "gaps",
      label: "Gaps",
      count: webGap.length + dimensions.mobileGap.length,
      content: (
        <DocumentationSection id="gaps-tokens" title="Gaps">
          <p className="mb-6 max-w-2xl text-sm text-muted">Space between items in a row, column or grid.</p>
          <SideBySide
            left={
              <Rows
                tokens={webGap}
                tailwind={(t) => (t.tailwind ? `gap-${t.tailwind}` : null)}
                preview={(t) => <Bar value={t.value} max={maxWeb} />}
              />
            }
            right={<Rows tokens={dimensions.mobileGap} preview={(t) => <Bar value={t.value} max={maxMobile} />} />}
          />
        </DocumentationSection>
      ),
    },
    {
      id: "padding",
      label: "Padding",
      count: webPadding.length + dimensions.mobilePadding.length,
      content: (
        <DocumentationSection id="padding-tokens" title="Padding">
          <p className="mb-6 max-w-2xl text-sm text-muted">Space inside a container, between its edge and its content.</p>
          <SideBySide
            left={
              <Rows
                tokens={webPadding}
                tailwind={(t) => (t.tailwind ? `p-${t.tailwind}` : null)}
                preview={(t) => <Bar value={t.value} max={maxWeb} />}
              />
            }
            right={<Rows tokens={dimensions.mobilePadding} preview={(t) => <Bar value={t.value} max={maxMobile} />} />}
          />
        </DocumentationSection>
      ),
    },
    {
      id: "mobile",
      label: "Mobile",
      count: dimensions.mobileRadius.length + dimensions.mobileSize.length,
      content: (
        <>
          <DocumentationSection id="mobile-radius" title="Corner radius">
            <Rows tokens={dimensions.mobileRadius} preview={(t) => <Radius value={t.value} />} />
          </DocumentationSection>
          <DocumentationSection id="mobile-sizes" title="Sizes">
            <Rows tokens={dimensions.mobileSize} preview={(t) => <SizeBox value={t.value} />} />
          </DocumentationSection>
          <DocumentationSection id="mobile-devices" title="Devices">
            <p className="mb-6 max-w-2xl text-sm text-muted">
              Phone and tablet frames from the Figma Device collection: the width each layout is designed at, and the
              range it should hold up across.
            </p>
            <DeviceTable devices={devices.filter((d) => !isDesktop(d))} />
          </DocumentationSection>
        </>
      ),
    },
    {
      id: "desktop",
      label: "Desktop",
      count: dimensions.webRadius.length + dimensions.webSize.length,
      content: (
        <>
          <DocumentationSection id="desktop-radius" title="Corner radius">
            <Rows
              tokens={dimensions.webRadius}
              tailwind={(t) => t.tailwind ?? null}
              preview={(t) => <Radius value={t.value} />}
            />
          </DocumentationSection>
          <DocumentationSection id="desktop-sizes" title="Sizes">
            <Rows tokens={dimensions.webSize} preview={(t) => <SizeBox value={t.value} />} />
          </DocumentationSection>
          <DocumentationSection id="desktop-devices" title="Devices">
            <DeviceTable devices={devices.filter(isDesktop)} />
          </DocumentationSection>
        </>
      ),
    },
  ];
};
