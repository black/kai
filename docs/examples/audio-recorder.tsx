import type { ComponentProps } from "react";
import AudioRecorder from "@/components/kai/audio-recorder";

export default function AudioRecorderExample(
  props: Partial<ComponentProps<typeof AudioRecorder>>,
) {
  return <AudioRecorder {...props} />;
}
