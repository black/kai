"use client";

import { useEffect, useRef, useState } from "react";
import Button from "./button";
import SectionHeader from "./section-header";
import BodyText from "./body-text";
import {
  Check,
  Delete,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import {
  Mic,
  Pause,
  PlayArrow,
} from "@nine-thirty-five/material-symbols-react/outlined/300/filled";

export interface AudioRecording {
  /** The audio file. Upload it, or play it with `URL.createObjectURL(blob)`. */
  blob: Blob;
  /** Length in seconds. */
  duration: number;
  /** Loudness from 0 to 1, one value every 100ms. */
  levels: number[];
}

interface Props {
  /** Heading above the waveform. */
  title?: string;
  /** Called when recording starts, after the user allows the microphone. */
  onStart?: () => void;
  /** Called with true on Pause and false on Resume, while recording. */
  onPausedChange?: (paused: boolean) => void;
  /** Called with the finished recording when the done (check) button is pressed. The card becomes a player. */
  onDone?: (recording: AudioRecording) => void;
  /** Called when the recording in progress is deleted. The card closes and the Record button is back. */
  onDelete?: () => void;
  /** Called when the microphone can't be used. */
  onError?: (error: unknown) => void;
  /** Text of the button that opens the recorder and starts recording. */
  recordLabel?: string;
  pauseLabel?: string;
  resumeLabel?: string;
  /** Name of the round play button, for screen readers. */
  playLabel?: string;
  deleteLabel?: string;
  doneLabel?: string;
  seekLabel?: string;
  /** Shown instead of the waveform when the microphone can't be used. */
  errorMessage?: string;
}

type Status =
  "idle" | "starting" | "recording" | "paused" | "finishing" | "recorded";

/** The parts of a recording in progress that have to be shut down. */
interface Session {
  stream: MediaStream;
  recorder: MediaRecorder;
  context: AudioContext;
  timer: number;
  discarded: boolean;
}

const SAMPLE_MS = 100;
/* A bar is 2px wide with a 4px gap, in a row 20px tall. */
const BAR_STEP = 6;
const BAR_HEIGHT = 20;

const formatTime = (time: number) => {
  const seconds = Math.max(0, Math.floor(time));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

/** Squeezes or stretches the levels to `count` bars, keeping the peaks. */
const fitLevels = (levels: number[], count: number) =>
  Array.from({ length: levels.length ? count : 0 }, (_, i) => {
    const from = Math.floor((i * levels.length) / count);
    const to = Math.max(
      from + 1,
      Math.floor(((i + 1) * levels.length) / count),
    );
    return Math.max(...levels.slice(from, to));
  });

/**
 * Loads a recording for playback. Recorded files often don't state their length, which
 * blocks seeking; jumping far past the end makes the browser work it out.
 */
const loadAudio = (url: string) => {
  const audio = new Audio(url);
  audio.addEventListener(
    "loadedmetadata",
    () => {
      if (Number.isFinite(audio.duration)) return;
      audio.addEventListener("seeked", () => (audio.currentTime = 0), {
        once: true,
      });
      audio.currentTime = 1e7;
    },
    { once: true },
  );
  return audio;
};

const AudioRecorder = (props: Props) => {
  /* Extract properties */
  const {
    title = "Recording",
    onStart,
    onPausedChange,
    onDone,
    onDelete,
    onError,
    recordLabel = "Record",
    pauseLabel = "Pause",
    resumeLabel = "Resume",
    playLabel = "Play",
    deleteLabel = "Delete recording",
    doneLabel = "Finish recording",
    seekLabel = "Playback position",
    errorMessage = "Can't use the microphone. Allow access and try again.",
  } = props;

  /* Business logic */
  const [status, setStatus] = useState<Status>("idle");
  const [failed, setFailed] = useState(false);
  const [levels, setLevels] = useState<number[]>([]);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [barCount, setBarCount] = useState(40);

  const sessionRef = useRef<Session | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Goes up on delete and unmount, so a microphone prompt answered later is ignored.
  const attemptRef = useRef(0);
  const waveformRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const lastViewRef = useRef("button");

  // Only the Record button shows until it is pressed. The card stays open to show an error.
  const open = status !== "idle" || failed;
  const recorded = status === "recorded";
  const view = !open ? "button" : recorded ? "player" : "recorder";

  const endSession = (session: Session) => {
    window.clearInterval(session.timer);
    session.stream.getTracks().forEach((track) => track.stop());
    if (session.context.state !== "closed") void session.context.close();
    if (sessionRef.current === session) sessionRef.current = null;
  };

  /** Drops the recording in progress and the finished one. */
  const release = () => {
    attemptRef.current += 1;
    const session = sessionRef.current;
    if (session) {
      session.discarded = true;
      if (session.recorder.state !== "inactive") session.recorder.stop();
      endSession(session);
    }
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      URL.revokeObjectURL(audio.src);
      audioRef.current = null;
    }
  };

  // Turn the microphone off when the component goes away. `release` only reads refs.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => release, []);

  // Show as many bars as fit.
  useEffect(() => {
    const el = waveformRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      setBarCount(Math.max(1, Math.floor((el.clientWidth + 4) / BAR_STEP))),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [view, failed]);

  // The pressed button disappears when the view changes, so move focus to what replaced it.
  useEffect(() => {
    if (lastViewRef.current === view) return;
    lastViewRef.current = view;
    const root = rootRef.current;
    if (view === "recorder") root?.focus();
    else root?.querySelector("button")?.focus();
  }, [view]);

  // Follow the audio while it plays.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () => setPosition(audioRef.current?.currentTime ?? 0),
      50,
    );
    return () => window.clearInterval(timer);
  }, [playing]);

  const start = async () => {
    const attempt = ++attemptRef.current;
    setFailed(false);
    setStatus("starting");
    let stream: MediaStream | null = null;
    let context: AudioContext | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (attempt !== attemptRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      // The analyser reads the loudness for the waveform; it isn't connected to the speakers.
      context = new AudioContext();
      void context.resume();
      const analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);

      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      const recorded: number[] = [];
      let elapsed = 0;
      let last = performance.now();

      const session: Session = {
        stream,
        recorder,
        context,
        discarded: false,
        timer: window.setInterval(() => {
          const now = performance.now();
          const delta = now - last;
          last = now;
          if (recorder.state !== "recording") return;
          elapsed += delta / 1000;
          analyser.getFloatTimeDomainData(samples);
          const rms = Math.sqrt(
            samples.reduce((sum, s) => sum + s * s, 0) / samples.length,
          );
          // Speech is quiet on this scale (about 0.02–0.3), so lift it.
          recorded.push(Math.min(1, Math.sqrt(rms * 3)));
          setDuration(elapsed);
          setLevels([...recorded]);
        }, SAMPLE_MS),
      };
      sessionRef.current = session;

      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      // Also runs when the microphone is unplugged, so nothing recorded is lost.
      recorder.onstop = () => {
        endSession(session);
        if (session.discarded) return;
        const blob = new Blob(chunks, { type: recorder.mimeType });
        const audio = loadAudio(URL.createObjectURL(blob));
        audio.onplay = () => setPlaying(true);
        audio.onpause = () => {
          setPlaying(false);
          setPosition(audio.currentTime);
        };
        audio.onended = () => {
          audio.currentTime = 0;
          setPosition(0);
        };
        audioRef.current = audio;
        setPosition(0);
        setStatus("recorded");
        onDone?.({ blob, duration: elapsed, levels: recorded });
      };

      recorder.start();
      setStatus("recording");
      onStart?.();
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      if (context && context.state !== "closed") void context.close();
      if (sessionRef.current) endSession(sessionRef.current);
      if (attempt !== attemptRef.current) return;
      setStatus("idle");
      setFailed(true);
      onError?.(error);
    }
  };

  const togglePause = () => {
    const recorder = sessionRef.current?.recorder;
    if (!recorder || recorder.state === "inactive") return;
    const pause = recorder.state === "recording";
    if (pause) recorder.pause();
    else recorder.resume();
    setStatus(pause ? "paused" : "recording");
    onPausedChange?.(pause);
  };

  const finish = () => {
    const recorder = sessionRef.current?.recorder;
    if (!recorder || recorder.state === "inactive") return;
    setStatus("finishing");
    recorder.stop();
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch((error) => onError?.(error));
    else audio.pause();
  };

  const seek = (time: number) => {
    if (audioRef.current) audioRef.current.currentTime = time;
    setPosition(time);
  };

  const remove = () => {
    release();
    setStatus("idle");
    setFailed(false);
    setLevels([]);
    setDuration(0);
    setPosition(0);
    setPlaying(false);
    onDelete?.();
  };

  const capturing = status === "recording" || status === "paused";
  // While recording: the newest bars. Afterwards: the whole recording.
  const bars = recorded ? fitLevels(levels, barCount) : levels.slice(-barCount);
  const played = duration ? position / duration : 0;
  const time = formatTime(
    recorded && (playing || position > 0) ? position : duration,
  );

  const main =
    status === "recording"
      ? { label: pauseLabel, icon: <Pause />, onClick: togglePause }
      : status === "paused"
        ? { label: resumeLabel, icon: <PlayArrow />, onClick: togglePause }
        : { label: recordLabel, icon: <Mic />, onClick: start };

  const iconButton =
    "flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring) disabled:cursor-not-allowed disabled:bg-(--bg-state-disabled) disabled:text-(--fg-content-disabled)";

  const waveform = (
    <div
      ref={waveformRef}
      className="relative h-5 min-w-0 flex-1 rounded-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--ring)"
    >
      <div
        aria-hidden
        className="flex h-full items-center gap-1 overflow-hidden"
      >
        {bars.length === 0 && <span className="h-px w-full bg-(--border)" />}
        {bars.map((level, i) => (
          <span
            key={i}
            style={{
              height: Math.max(2, Math.round(level * BAR_HEIGHT)),
            }}
            className={`w-0.5 shrink-0 ${
              !recorded
                ? "bg-(--fg-content-subtle)"
                : i < played * bars.length
                  ? "bg-(--bg-surface-inverse)"
                  : "bg-(--bg-secondary-pressed)"
            }`}
          />
        ))}
      </div>
      {recorded && (
        <input
          type="range"
          aria-label={seekLabel}
          aria-valuetext={`${formatTime(position)} / ${formatTime(duration)}`}
          min={0}
          max={duration}
          step={0.1}
          value={Math.min(position, duration)}
          onChange={(e) => seek(Number(e.target.value))}
          className="absolute inset-0 m-0 size-full cursor-pointer opacity-0"
        />
      )}
    </div>
  );

  if (!open)
    return (
      <>
        <div ref={rootRef} className="flex">
          <Button
            variant="tertiary"
            size="sm"
            label={recordLabel}
            iconLeft={<Mic />}
            onClick={start}
          />
        </div>
      </>
    );

  // Finished: one row to play the recording back.
  if (recorded)
    return (
      <>
        <div
          ref={rootRef}
          role="group"
          aria-label={title}
          className="flex w-full items-center gap-4 rounded-lg border border-(--border) bg-(--card) p-4"
        >
          <button
            type="button"
            aria-label={playing ? pauseLabel : playLabel}
            onClick={togglePlay}
            className={`${iconButton} bg-(--secondary) text-(--fg-feedback-info) hover:bg-(--bg-secondary-hover) active:bg-(--bg-secondary-pressed)`}
          >
            {playing ? (
              <Pause className="block size-6" />
            ) : (
              <PlayArrow className="block size-6" />
            )}
          </button>
          {waveform}
          <span className="min-w-[27px] shrink-0 tabular-nums">
            <BodyText as="span">{time}</BodyText>
          </span>
        </div>
      </>
    );

  return (
    <>
      <div
        ref={rootRef}
        role="group"
        aria-label={title}
        tabIndex={-1}
        className="flex min-h-[167px] w-full flex-col justify-between gap-4 rounded-lg border border-(--border) bg-(--card) p-4 outline-none"
      >
        <div className="flex w-full flex-col gap-4">
          <SectionHeader title={title} size="sm" as="h3" />
          {failed ? (
            <div role="alert">
              <BodyText>{errorMessage}</BodyText>
            </div>
          ) : (
            <div className="flex w-full items-center gap-4">
              <span className="min-w-[27px] shrink-0 tabular-nums">
                <BodyText as="span">{time}</BodyText>
              </span>
              {waveform}
            </div>
          )}
        </div>
        <div className="flex w-full items-center justify-between gap-2">
          <button
            type="button"
            aria-label={deleteLabel}
            disabled={!capturing && !failed}
            onClick={remove}
            className={`${iconButton} bg-(--bg-feedback-destructive-subtle) text-(--fg-feedback-destructive) enabled:hover:bg-(--border-feedback-destructive-subtle) enabled:active:bg-(--bg-state-pressed)`}
          >
            <Delete className="block size-6" />
          </button>
          <div className="flex min-w-0 basis-32 [&>button]:w-full [&>button]:min-w-0">
            <Button
              variant="tertiary"
              size="sm"
              label={main.label}
              iconLeft={main.icon}
              disabled={status === "starting" || status === "finishing"}
              onClick={main.onClick}
            />
          </div>
          <button
            type="button"
            aria-label={doneLabel}
            disabled={!capturing}
            onClick={finish}
            className={`${iconButton} bg-(--primary) text-(--primary-foreground) enabled:hover:bg-(--bg-primary-hover) enabled:active:bg-(--bg-primary-pressed)`}
          >
            <Check className="block size-6" />
          </button>
        </div>
      </div>
    </>
  );
};

export default AudioRecorder;
