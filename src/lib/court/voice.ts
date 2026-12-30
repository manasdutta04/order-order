/**
 * The judge's voice. One audio element lives for the whole visit, for two reasons:
 * phones only allow sound that a tap unlocked, and the judge should keep talking
 * while the page moves from the trial to the verdict.
 */
import { useSyncExternalStore } from "react";
import { speak } from "./client";
import { errorMessage, isKeyProblem } from "./errors";
import type { JudgeId, LangCode } from "./types";

interface VoiceState {
  status: "idle" | "loading" | "speaking";
  /** The line being loaded, spoken, or last spoken. */
  line: string | null;
  /** Why the last line could not be said, or null. */
  failed: string | null;
}

const IDLE: VoiceState = { status: "idle", line: null, failed: null };
/** A valid WAV file with no samples. */
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

let state = IDLE;
let audio: HTMLAudioElement | null = null;
let clip: { key: string; url: string } | null = null;
let turn = 0;
const listeners = new Set<() => void>();

function set(next: Partial<VoiceState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function element(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    const quiet = () => {
      if (state.status === "speaking") set({ status: "idle" });
    };
    audio.onended = quiet;
    audio.onpause = quiet;
  }
  return audio;
}

/** Call inside a tap, before any waiting, so later speech is allowed to play. */
export function unlockVoice(): void {
  if (clip) return;
  const el = element();
  el.src = SILENCE;
  el.play().catch(() => {});
}

export function hush(): void {
  turn += 1;
  audio?.pause();
  set({ status: "idle" });
}

/** Says a line, reusing the clip if it is the one already loaded. */
export async function say(line: string, lang: LangCode, judge: JudgeId): Promise<void> {
  hush();
  const mine = turn;
  const key = `${lang}:${judge}:${line}`;
  const el = element();
  try {
    if (clip?.key !== key) {
      set({ status: "loading", line, failed: null });
      const blob = await speak(line, lang, judge);
      if (mine !== turn) return;
      if (clip) URL.revokeObjectURL(clip.url);
      clip = { key, url: URL.createObjectURL(blob) };
      el.src = clip.url;
    }
    el.currentTime = 0;
    await el.play();
    if (mine === turn) set({ status: "speaking", line, failed: null });
  } catch (e) {
    // The words are always on screen too, so a silent judge is not a dead end.
    if (mine === turn) set({ status: "idle", line, failed: isKeyProblem(e) ? errorMessage(e) : "The voice did not play. Try again." });
  }
}

export function useVoice(): VoiceState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => IDLE,
  );
}
