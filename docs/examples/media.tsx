import Media from "@/components/kai/media";

const ratios = ["1:1", "2:3", "3:2", "3:4", "4:3", "9:16", "16:9"] as const;

export default function MediaExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      {ratios.map((ratio) => (
        <div key={ratio} className={ratio === "2:3" || ratio === "3:4" || ratio === "9:16" ? "w-24" : "w-[172px]"}>
          <Media ratio={ratio} />
          <p className="mt-2 text-center font-mono text-xs text-(--fg-content-subtle)">{ratio}</p>
        </div>
      ))}
    </div>
  );
}
