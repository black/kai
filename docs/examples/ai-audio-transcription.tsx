import type { ComponentProps } from "react";
import AiAudioTranscription from "@/components/kai/ai-audio-transcription";

export default function AiAudioTranscriptionExample(
  props: Partial<ComponentProps<typeof AiAudioTranscription>>,
) {
  return (
    <AiAudioTranscription
      tags={["Pain", "Eating", "Medication", "Follow-up"]}
      {...props}
    />
  );
}
