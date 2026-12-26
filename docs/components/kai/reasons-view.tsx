import BodyStack from "./body-stack";
import Tag from "./tag";
import { CheckCircle } from "@nine-thirty-five/material-symbols-react/outlined/300/filled";

/* The Figma "ai-processing" loop: over 2s the small star grows to 2x and the large one shrinks to half. */
const sparkleKeyframes = `
@keyframes kai-sparkle-grow { 0% { transform: scale(1); animation-timing-function: ease-in } 80%, 100% { transform: scale(2) } }
@keyframes kai-sparkle-shrink { 0% { transform: scale(1); animation-timing-function: ease-out } 80%, 100% { transform: scale(0.5) } }
`;

/* The AI mark from Figma: one star, drawn small and large. It isn't a Material Symbol. */
const Star = ({ className }: { className: string }) => (
  <svg viewBox="0 0 12 12" fill="currentColor" className={className}>
    <path d="M5.99226 12C6.28797 12 6.49032 11.8125 6.5214 11.5313C7.08174 7.35933 7.22179 7.35933 11.5175 6.53127C11.7977 6.48433 12 6.29687 12 6C12 5.71873 11.7977 5.5156 11.5175 5.46873C7.22179 4.875 7.06614 4.73433 6.5214 0.484333C6.49032 0.203133 6.28797 0 5.99226 0C5.71209 0 5.50975 0.203133 5.4786 0.5C4.96501 4.68747 4.74706 4.67187 0.482515 5.46873C0.202343 5.53127 0 5.71873 0 6C0 6.31247 0.202343 6.48433 0.544739 6.53127C4.7782 7.21873 4.96501 7.32813 5.4786 11.5C5.50975 11.8125 5.71209 12 5.99226 12Z" />
  </svg>
);

/** The 24px AI sparkle. `animated` plays the loop shown while AI is working. */
export const AiSparkle = ({ animated = false }: { animated?: boolean }) => (
  <span
    aria-hidden
    className="relative block size-6 shrink-0 text-(--fg-accent-ai)"
  >
    {animated && (
      <style href="kai-ai-sparkle" precedence="default">
        {sparkleKeyframes}
      </style>
    )}
    <Star
      className={`absolute top-[3px] left-[3px] block size-[7px] ${animated ? "motion-safe:animate-[kai-sparkle-grow_2s_infinite]" : ""}`}
    />
    <Star
      className={`absolute top-[9px] left-[9px] block size-3 ${animated ? "motion-safe:animate-[kai-sparkle-shrink_2s_infinite]" : ""}`}
    />
  </span>
);

interface Props {
  /**
   * audio: AI summary heading, keyword tags and the transcript · dropdown: the reasons picked from a list ·
   * text: a typed reason.
   */
  type?: "audio" | "dropdown" | "text";
  /** The transcript (audio) or typed reason (text). */
  text?: string;
  /** Keyword tags under the summary heading (audio). */
  tags?: string[];
  /** Heading next to the sparkle (audio). */
  summaryLabel?: string;
  /** Pulses the sparkle while the summary is being generated (audio). */
  processing?: boolean;
  /** The chosen reasons (dropdown). */
  items?: string[];
}

const ReasonsView = (props: Props) => {
  /* Extract properties */
  const {
    type = "audio",
    text = "The patient reports reduced pain but continued discomfort while eating. Advised to continue medication and avoid spicy food. Follow-up planned in three days.",
    tags = ["Label", "Label", "Label", "Label", "Label"],
    summaryLabel = "Summary",
    processing = true,
    items = ["Body", "Body", "Body"],
  } = props;

  /* Business logic */
  const body = (
    <BodyStack size="sm" type="secondary">
      {text}
    </BodyStack>
  );

  return (
    <>
      {type === "dropdown" && (
        <ul className="flex w-full flex-col gap-3">
          {items.map((item, i) => (
            <li key={i} className="flex w-full items-start gap-2">
              <CheckCircle className="block size-4 shrink-0 text-(--fg-accent-brand)" />
              <div className="min-w-0 flex-1">
                <BodyStack as="span" type="secondary">
                  {item}
                </BodyStack>
              </div>
            </li>
          ))}
        </ul>
      )}
      {type === "text" && <div className="w-full">{body}</div>}
      {type === "audio" && (
        <div className="flex w-full flex-col gap-4">
          <div className="flex items-center gap-2">
            <AiSparkle animated={processing} />
            <span className="text-sm leading-5 tracking-[0.25px] whitespace-nowrap text-(--fg-accent-ai)">
              {summaryLabel}
            </span>
          </div>
          {tags.length > 0 && (
            <ul className="flex w-full flex-wrap gap-x-4 gap-y-2">
              {tags.map((tag, i) => (
                <li key={i}>
                  <Tag label={tag} />
                </li>
              ))}
            </ul>
          )}
          {body}
        </div>
      )}
    </>
  );
};

export default ReasonsView;

// @kai/reasons-view 1.0.1
