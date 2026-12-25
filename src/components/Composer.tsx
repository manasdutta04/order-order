"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MAX_RECORDING_SECONDS, useRecorder } from "@/hooks/useRecorder";
import { hush, unlockVoice } from "@/lib/court/voice";

/** One field, two ways in: hold a conversation by voice, or type. */
export function Composer({
  label,
  placeholder,
  submitLabel,
  autoFocus,
  onText,
  onClip,
}: {
  label: string;
  placeholder: string;
  submitLabel: string;
  autoFocus?: boolean;
  onText: (text: string) => void;
  onClip: (clip: Blob) => void;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const recorder = useRecorder(onClip);
  const live = recorder.status === "recording";

  return (
    <div>
      <form
        className="rounded-2xl bg-white p-2.5 text-ink ring-2 ring-ink"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          unlockVoice();
          onText(text);
          setText("");
        }}
      >
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        {live ? (
          <div className="flex h-24 items-center gap-4 px-3">
            <Waveform analyser={recorder.analyser} />
            <span className="w-16 shrink-0 pt-1 text-right font-semibold tabular-nums" role="timer">
              {recorder.seconds} / {MAX_RECORDING_SECONDS}s
            </span>
          </div>
        ) : (
          <textarea
            id={id}
            value={text}
            rows={2}
            maxLength={600}
            autoFocus={autoFocus}
            placeholder={placeholder}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            className="spoken block h-24 w-full resize-none bg-transparent px-3 pt-3 text-xl outline-none placeholder:text-mute"
          />
        )}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            className={`btn ${live ? "bg-skip text-white" : "btn-gold"}`}
            disabled={recorder.status === "starting"}
            onClick={() => {
              if (live) return recorder.stop();
              hush();
              unlockVoice();
              void recorder.start();
            }}
          >
            {live ? <StopIcon /> : <MicIcon />}
            {live ? "Done speaking" : "Speak"}
          </button>
          {!live && (
            <button type="submit" className="btn btn-ink" disabled={!text.trim()}>
              {submitLabel}
            </button>
          )}
        </div>
      </form>
      {recorder.error && (
        <p role="alert" className="mt-3 font-semibold">
          {recorder.error}
        </p>
      )}
    </div>
  );
}

/** Scrolling bars of the actual microphone level, newest on the right. */
function Waveform({ analyser }: { analyser: AnalyserNode | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !analyser) return;

    const scale = window.devicePixelRatio || 1;
    el.width = el.clientWidth * scale;
    el.height = el.clientHeight * scale;
    ctx.fillStyle = "#14150f";

    const signal = new Uint8Array(analyser.fftSize);
    const bar = 4 * scale;
    const step = 7 * scale;
    const levels: number[] = new Array(Math.ceil(el.width / step)).fill(0);
    let frame = 0;
    let raf = 0;

    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (frame++ % 3) return;
      analyser.getByteTimeDomainData(signal);
      let sum = 0;
      for (const v of signal) sum += ((v - 128) / 128) ** 2;
      levels.push(Math.min(1, Math.sqrt(sum / signal.length) * 5));
      levels.shift();
      ctx.clearRect(0, 0, el.width, el.height);
      levels.forEach((level, i) => {
        const h = Math.max(bar, level * el.height);
        ctx.beginPath();
        ctx.roundRect(i * step, (el.height - h) / 2, bar, h, bar / 2);
        ctx.fill();
      });
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [analyser]);

  return <canvas ref={canvas} className="h-16 min-w-0 flex-1" role="img" aria-label="Listening" />;
}

function MicIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="-mt-1">
      <rect x="8.5" y="2" width="7" height="12" rx="3.5" fill="currentColor" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function StopIcon() {
  return <span aria-hidden="true" className="-mt-1 size-3.5 rounded-[3px] bg-current" />;
}
