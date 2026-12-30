"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MAX_RECORDING_SECONDS, useRecorder } from "@/hooks/useRecorder";
import { withKey } from "@/lib/court/key";
import { hush, unlockVoice } from "@/lib/court/voice";
import { ArrowIcon, CheckIcon, MicIcon } from "./Icons";
import { LanguageSelect } from "./Pickers";

/** One field, two ways in. Speaking leads until you type something; then sending does. */
export function Composer({
  label,
  placeholder,
  submitLabel,
  autoFocus,
  pickLanguage,
  onText,
  onClip,
}: {
  label: string;
  placeholder: string;
  submitLabel: string;
  /** Focus the field on devices with a real keyboard. Phones would cover the page. */
  autoFocus?: boolean;
  pickLanguage?: boolean;
  onText: (text: string) => void;
  onClip: (clip: Blob) => void;
}) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const recorder = useRecorder(onClip);
  const live = recorder.status === "recording";
  const typed = text.trim().length > 0;

  useEffect(() => {
    if (autoFocus && window.matchMedia("(pointer: fine)").matches) field.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  function record() {
    hush();
    unlockVoice();
    void recorder.start();
  }

  return (
    <div>
      <form
        className="rounded-[1.75rem] bg-white p-3 text-ink shadow-[0_18px_40px_-18px_rgb(20_21_15/0.45)] ring-ink transition-shadow focus-within:ring-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!typed) return;
          unlockVoice();
          withKey(() => {
            onText(text);
            setText("");
          });
        }}
      >
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        {live ? (
          <div className="flex h-22 items-center gap-4 px-3">
            <Waveform analyser={recorder.analyser} />
            <span className="title shrink-0 text-2xl tabular-nums" role="timer" aria-label="Seconds left">
              0:{String(Math.max(0, MAX_RECORDING_SECONDS - recorder.seconds)).padStart(2, "0")}
            </span>
          </div>
        ) : (
          <textarea
            ref={field}
            id={id}
            value={text}
            rows={2}
            maxLength={600}
            enterKeyHint="send"
            placeholder={placeholder}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            className="spoken block h-22 w-full resize-none bg-transparent px-3 pt-2.5 text-xl outline-none placeholder:text-mute"
          />
        )}
        <div className="flex items-center justify-between gap-2">
          {live ? (
            <>
              <button type="button" className="btn hover:bg-mist" onClick={recorder.cancel}>
                Discard
              </button>
              <button type="button" className="btn btn-gold grow sm:grow-0" onClick={recorder.stop}>
                <CheckIcon />
                Done speaking
              </button>
            </>
          ) : (
            <>
              {pickLanguage ? <LanguageSelect compact /> : <span />}
              <div className="flex min-w-0 gap-2">
                <button
                  type="button"
                  className={`btn btn-gold ${typed ? "w-12 !px-0 !pt-0" : "!px-6"}`}
                  aria-label="Speak"
                  disabled={recorder.status === "starting"}
                  onClick={() => withKey(record)}
                >
                  <MicIcon />
                  {!typed && "Speak"}
                </button>
                {typed && (
                  <button type="submit" className="btn btn-ink !px-5">
                    {submitLabel}
                    <ArrowIcon size={20} />
                  </button>
                )}
              </div>
            </>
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
    ctx.fillStyle = getComputedStyle(el).color;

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
