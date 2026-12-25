"use client";

import { useId, useState } from "react";
import { MAX_RECORDING_SECONDS, useRecorder } from "@/hooks/useRecorder";

/** The buyer's turn: tap the seal and speak, or type. */
export function SayOrType({
  prompt,
  placeholder,
  disabled,
  onGesture,
  onClip,
  onText,
}: {
  /** What the court is waiting for, shown under the microphone. */
  prompt: string;
  placeholder: string;
  disabled: boolean;
  /** Runs inside every tap, so the judge's voice is allowed to play later. */
  onGesture: () => void;
  onClip: (clip: Blob) => void;
  onText: (text: string) => void;
}) {
  const inputId = useId();
  const [text, setText] = useState("");
  const recorder = useRecorder(onClip);
  const recording = recorder.status === "recording";

  return (
    <div className="mt-6 flex flex-col items-center gap-4">
      <button
        type="button"
        className={`mic ${recording ? "mic-live" : ""}`}
        disabled={disabled || recorder.status === "starting"}
        aria-label={recording ? "Stop recording" : "Start recording"}
        onClick={() => {
          onGesture();
          if (recording) recorder.stop();
          else void recorder.start();
        }}
      >
        {recording ? <StopIcon /> : <MicIcon />}
      </button>

      <p className="text-center font-type text-sm text-ink-soft" aria-live="polite">
        {recording
          ? `Listening. ${recorder.seconds}s of ${MAX_RECORDING_SECONDS}s. Tap to stop.`
          : prompt}
      </p>

      {recorder.error && (
        <p role="alert" className="text-center font-type text-sm text-stamp">
          {recorder.error}
        </p>
      )}

      <form
        className="flex w-full items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const said = text.trim();
          if (!said) return;
          onGesture();
          setText("");
          onText(said);
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Or type it
        </label>
        <input
          id={inputId}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          maxLength={600}
          autoComplete="off"
          disabled={disabled || recording}
          className="min-w-0 flex-1 border-b-2 border-ink/35 bg-transparent px-1 py-2 font-type text-base text-ink placeholder:text-ink-soft/60 focus:border-ink disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || recording || !text.trim()}
          className="border-2 border-ink px-4 py-2 font-type text-sm tracking-widest text-ink uppercase transition-colors hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink"
        >
          Submit
        </button>
      </form>
    </div>
  );
}

function MicIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path
        d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
    </svg>
  );
}
