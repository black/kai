import placeholder from "./media/placeholder";

interface Props {
  /** Image URL. Leave unset to show the placeholder. */
  src?: string;
  /** Alternative text. Use "" for decorative images. */
  alt?: string;
  /** Width-to-height ratio of the frame. */
  ratio?: "1:1" | "2:3" | "3:2" | "3:4" | "4:3" | "9:16" | "16:9";
}

const ratios = {
  "1:1": "aspect-square",
  "2:3": "aspect-[2/3]",
  "3:2": "aspect-[3/2]",
  "3:4": "aspect-[3/4]",
  "4:3": "aspect-[4/3]",
  "9:16": "aspect-[9/16]",
  "16:9": "aspect-video",
};

const Media = (props: Props) => {
  /* Extract properties */
  const { src, alt = "", ratio = "1:1" } = props;

  /* Business logic */
  // The frame fills its container's width; the ratio sets its height.
  const source = src ?? placeholder;

  return (
    <>
      <div className={`relative w-full overflow-hidden ${ratios[ratio]}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={source}
          alt={src ? alt : ""}
          className="absolute inset-0 size-full object-cover"
        />
      </div>
    </>
  );
};

export default Media;

// @kai/media 1.1.0
