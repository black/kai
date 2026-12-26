"use client";

import { useState } from "react";
import BodyStack from "./body-stack";
import Button from "./button";
import ReasonsView from "./reasons-view";
import Orb from "./orb";
import TitleStack from "./title-stack";
import {
  ArrowBack,
  ArrowForward,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import { PlayArrow } from "@nine-thirty-five/material-symbols-react/outlined/300/filled";

/* Bar heights in px from the Figma waveform. The row is 20px tall, so taller bars are clipped. */
const sampleLevels = [
  12, 28, 20, 28, 24, 24, 28, 16, 16, 24, 24, 13, 40, 13, 28, 28, 13, 12, 12,
  20, 13, 40, 20, 44, 16, 16, 12, 8, 40, 44, 16, 24, 44, 1, 24, 16, 1, 16, 1,
  40, 8, 44, 1, 8, 12, 36, 44, 12, 24, 1, 24, 32, 32,
];

type State = "transcribing" | "summary" | "transcript";

interface Props {
  /**
   * transcribing: the recording while the AI works · summary: AI summary with Transcript and Save ·
   * transcript: the full transcript with playback.
   */
  state?: State;
  /** State on first render, when uncontrolled. */
  defaultState?: State;
  /** Called when Transcript or the back arrow changes the state. */
  onStateChange?: (state: State) => void;
  /** Recording length, shown as m:ss. */
  duration?: number;
  /** Waveform bar heights in px (1–20 show in full). */
  levels?: number[];
  /** Called when the play button is pressed. */
  onPlay?: () => void;
  /** AI summary text (summary). */
  summary?: string;
  /** Keyword tags under the summary heading (summary). */
  tags?: string[];
  /** The full transcript (transcript). */
  transcript?: string;
  /** Called when Save is pressed (summary). */
  onSave?: () => void;
  recordingLabel?: string;
  transcribingLabel?: string;
  transcriptLabel?: string;
  saveLabel?: string;
  playLabel?: string;
  backLabel?: string;
}

const AiAudioTranscription = (props: Props) => {
  /* Extract properties */
  const {
    state: stateProp,
    defaultState = "transcribing",
    onStateChange,
    duration = 46,
    levels = sampleLevels,
    onPlay,
    summary,
    tags,
    transcript = "I spoke to the patient today. She mentioned that the pain has reduced slightly, but she still feels discomfort while eating. I’ve advised her to continue the medication and avoid spicy food. We’ll follow up again in three days to check if there’s any further improvement.",
    onSave,
    recordingLabel = "Recording",
    transcribingLabel = "Transcribing...",
    transcriptLabel = "Transcript",
    saveLabel = "Save",
    playLabel = "Play recording",
    backLabel = "Back to summary",
  } = props;

  /* Business logic */
  const [stateValue, setStateValue] = useState<State>(defaultState);
  const state = stateProp ?? stateValue;
  const go = (next: State) => {
    if (stateProp === undefined) setStateValue(next);
    onStateChange?.(next);
  };

  const seconds = Math.max(0, Math.floor(duration));
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  // Play button, waveform and length, shared by the transcribing and transcript states.
  const player = (
    <div className="flex w-full items-center gap-4">
      <button
        type="button"
        aria-label={playLabel}
        onClick={onPlay}
        className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-(--secondary) transition-colors hover:bg-(--bg-secondary-hover) active:bg-(--bg-secondary-pressed) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring)"
      >
        <PlayArrow className="block size-6 text-(--foreground)" />
      </button>
      <div
        aria-hidden
        className="flex h-5 min-w-0 flex-1 items-center gap-1 overflow-hidden"
      >
        {levels.map((h, i) => (
          <span
            key={i}
            style={{ height: Math.max(1, h) }}
            className="w-0.5 shrink-0 bg-(--fg-content-subtle)"
          />
        ))}
      </div>
      <span
        aria-label={`Length ${time}`}
        className="shrink-0 whitespace-nowrap tabular-nums"
      >
        <BodyStack as="span">{time}</BodyStack>
      </span>
    </div>
  );

  return (
    <>
      <div className="flex w-full flex-col items-start gap-4 overflow-hidden rounded-lg border border-(--border) bg-(--card) p-4">
        {state === "transcribing" && (
          <>
            <div className="flex w-full flex-col gap-4">
              <TitleStack title={recordingLabel} size="sm" as="h3" />
              {player}
            </div>
            <div role="status" className="flex items-center gap-2">
              <Orb size="xs" />
              <span className="text-sm leading-5 tracking-[0.25px] whitespace-nowrap text-(--fg-accent-ai)">
                {transcribingLabel}
              </span>
            </div>
          </>
        )}
        {state === "summary" && (
          <>
            <ReasonsView type="audio" text={summary} tags={tags} />
            <div className="flex w-full flex-col gap-4 [&>button]:w-full">
              <Button
                variant="tertiary"
                size="md"
                label={transcriptLabel}
                iconRight={<ArrowForward />}
                onClick={() => go("transcript")}
              />
              <Button
                variant="primary"
                size="md"
                label={saveLabel}
                onClick={onSave}
              />
            </div>
          </>
        )}
        {state === "transcript" && (
          <>
            <div className="flex w-full items-center gap-4">
              <button
                type="button"
                aria-label={backLabel}
                onClick={() => go("summary")}
                className="-m-2 flex shrink-0 cursor-pointer items-center justify-center rounded-lg p-2 hover:bg-(--accent) focus-visible:outline-2 focus-visible:outline-(--ring)"
              >
                <ArrowBack className="block size-5 text-(--foreground)" />
              </button>
              <TitleStack title={transcriptLabel} size="sm" as="h3" />
            </div>
            <BodyStack size="sm" type="secondary">
              {transcript}
            </BodyStack>
            {player}
          </>
        )}
      </div>
    </>
  );
};

export default AiAudioTranscription;

// @kai/ai-audio-transcription 1.1.0
