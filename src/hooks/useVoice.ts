"use client";

import { useEffect, useRef, useState } from "react";

/** A valid WAV file with no samples, used to unlock audio playback on a tap. */
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

/**
 * Plays the judge's voice through one reused audio element.
 *
 * Phones only let a page play sound in response to a tap. The judge speaks a
 * few seconds after the tap, once Sarvam has replied, so `unlock()` is called
 * inside the tap and the same element is reused for the real audio later.
 */
export function useVoice() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const clipUrl = useRef<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [hasClip, setHasClip] = useState(false);

  function element(): HTMLAudioElement {
    if (!audio.current) {
      const el = new Audio();
      el.onplay = () => setSpeaking(true);
      el.onpause = () => setSpeaking(false);
      el.onended = () => setSpeaking(false);
      audio.current = el;
    }
    return audio.current;
  }

  useEffect(
    () => () => {
      audio.current?.pause();
      if (clipUrl.current) URL.revokeObjectURL(clipUrl.current);
    },
    [],
  );

  /** Call from inside a tap or click handler. */
  function unlock() {
    const el = element();
    if (clipUrl.current) return;
    el.src = SILENCE;
    el.play().catch(() => {});
  }

  /** Plays a clip. Resolves false if the browser refused to autoplay it. */
  async function play(clip: Blob): Promise<boolean> {
    const el = element();
    el.pause();
    if (clipUrl.current) URL.revokeObjectURL(clipUrl.current);
    clipUrl.current = URL.createObjectURL(clip);
    el.src = clipUrl.current;
    setHasClip(true);
    try {
      await el.play();
      return true;
    } catch {
      return false;
    }
  }

  function replay() {
    const el = element();
    if (!clipUrl.current) return;
    el.currentTime = 0;
    el.play().catch(() => {});
  }

  function stop() {
    audio.current?.pause();
  }

  /** Forget the current clip, for example when a new case starts. */
  function clear() {
    audio.current?.pause();
    if (clipUrl.current) URL.revokeObjectURL(clipUrl.current);
    clipUrl.current = null;
    setHasClip(false);
  }

  return { speaking, hasClip, unlock, play, replay, stop, clear };
}
