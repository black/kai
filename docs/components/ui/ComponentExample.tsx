import CodeBlock from "@/components/ui/CodeBlock";
import ComponentPreview from "@/components/ui/ComponentPreview";
import Tabs from "@/components/ui/Tabs";
import { getPreviewConfig } from "@/lib/preview";
import type { ComponentDoc } from "@/lib/registry";

interface Props {
  doc: ComponentDoc;
}

/** A component's example: the live preview, and its code in a second tab. */
const ComponentExample = ({ doc }: Props) => {
  const preview = getPreviewConfig(doc);

  return doc.usage ? (
    <Tabs
      id={doc.name}
      label="Preview and code"
      tabs={[
        {
          id: "preview",
          label: "Preview",
          content: (
            <ComponentPreview
              name={doc.name}
              tag={doc.anatomy.main?.name ?? doc.title.replace(/\s+/g, "")}
              controls={preview.controls}
              viewport={preview.viewport}
              backdropProp={preview.backdropProp}
              elementProps={preview.elementProps}
            />
          ),
        },
        {
          id: "code",
          label: "Code",
          content: (
            <CodeBlock code={doc.usage} title={`examples/${doc.name}.tsx`} />
          ),
        },
      ]}
    />
  ) : (
    <div className="bg-grid flex min-h-80 items-center justify-center rounded-lg border border-line p-6 sm:p-10">
      <p className="eyebrow">No preview yet — add examples/{doc.name}.tsx</p>
    </div>
  );
};

export default ComponentExample;
