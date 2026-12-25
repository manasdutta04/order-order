"use client";

import { useEffect, useRef, useState } from "react";

/** Saaras' REST endpoint takes up to 30 seconds. Stop a little early. */
export const MAX_RECORDING_SECONDS = 25;

type RecorderStatus = "idle" | "starting" | "recording";

const MIME_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

/**
 * Tap-to-start, tap-to-stop microphone recording.
 * Calls `onRecorded` with the finished clip.
 */
export function useRecorder(onRecorded: (clip: Blob) => void) {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  /** Live view of the microphone signal, for drawing a waveform. */
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const recorder = useRef<MediaRecorder | null>(null);
  const context = useRef<AudioContext | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const tick = useRef<number | undefined>(undefined);
  const cap = useRef<number | undefined>(undefined);
  const deliver = useRef(onRecorded);
  const discard = useRef(false);

  useEffect(() => {
    deliver.current = onRecorded;
  }, [onRecorded]);

  function release() {
    window.clearInterval(tick.current);
    window.clearTimeout(cap.current);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    recorder.current = null;
    void context.current?.close();
    context.current = null;
  }

  // Let go of the microphone if the component goes away mid-recording.
  useEffect(() => release, []);

  function stop() {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }

  /** Stops without sending anything. */
  function cancel() {
    discard.current = true;
    stop();
  }

  async function start() {
    setError(null);
    discard.current = false;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("This browser cannot record audio. Type it instead.");
      return;
    }
    setStatus("starting");
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      });
      stream.current = media;

      const mimeType = MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
      const rec = new MediaRecorder(media, mimeType ? { mimeType } : undefined);
      const chunks: Blob[] = [];

      rec.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      rec.onstop = () => {
        const clip = new Blob(chunks, { type: rec.mimeType || mimeType || "audio/webm" });
        release();
        setAnalyser(null);
        setStatus("idle");
        if (clip.size > 0 && !discard.current) deliver.current(clip);
      };

      recorder.current = rec;
      rec.start();

      const ctx = new AudioContext();
      const node = ctx.createAnalyser();
      node.fftSize = 512;
      ctx.createMediaStreamSource(media).connect(node);
      context.current = ctx;
      setAnalyser(node);

      const startedAt = Date.now();
      setSeconds(0);
      tick.current = window.setInterval(
        () => setSeconds(Math.floor((Date.now() - startedAt) / 1000)),
        250,
      );
      cap.current = window.setTimeout(stop, MAX_RECORDING_SECONDS * 1000);
      setStatus("recording");
    } catch (e) {
      release();
      setStatus("idle");
      const blocked = e instanceof DOMException && (e.name === "NotAllowedError" || e.name === "SecurityError");
      setError(
        blocked
          ? "The microphone is blocked. Allow it in your browser, or type it instead."
          : "Could not start the microphone. Type it instead.",
      );
    }
  }

  return { status, seconds, error, analyser, start, stop, cancel };
}
