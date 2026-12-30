/**
 * The trial in progress. It lives outside React so a case can start on the
 * landing page and carry on, uninterrupted, on the trial page.
 */
import { useSyncExternalStore } from "react";
import { MAX_QUESTIONS } from "./bench";
import { deliver, examine, hear } from "./client";
import { errorMessage, isKeyProblem } from "./errors";
import { fileRecord, getCourt } from "./store";
import type { CaseFacts, Exchange, JudgeId, LangCode } from "./types";
import { hush, say } from "./voice";

export type Phase =
  /** Nothing said yet. */
  | "idle"
  | "hearing"
  | "examining"
  /** The judge asked something and is waiting. */
  | "answering"
  | "deliberating"
  /** Ruled. `recordId` is set. */
  | "done";

export interface Trial {
  phase: Phase;
  lang: LangCode;
  judge: JudgeId;
  statement: string | null;
  exchanges: Exchange[];
  facts: CaseFacts | null;
  question: string | null;
  recordId: string | null;
  /** `needsKey` means only another Sarvam key, or more credits, will help. */
  error: { message: string; retry: (() => void) | null; needsKey: boolean } | null;
}

const EMPTY: Trial = {
  phase: "idle",
  lang: "hinglish",
  judge: "mummy",
  statement: null,
  exchanges: [],
  facts: null,
  question: null,
  recordId: null,
  error: null,
};

let trial = EMPTY;
/** Goes up on every reset, so replies to an abandoned case are ignored. */
let session = 0;
const listeners = new Set<() => void>();

function set(next: Partial<Trial>) {
  trial = { ...trial, ...next };
  listeners.forEach((l) => l());
}

export function resetTrial(): void {
  session += 1;
  hush();
  trial = EMPTY;
  listeners.forEach((l) => l());
}

/** The buyer said something: their opening statement, or an answer to the question. */
export function submitText(text: string): void {
  const said = text.trim();
  if (!said) return;
  if (trial.question) {
    set({ exchanges: [...trial.exchanges, { question: trial.question, answer: said }], question: null });
  } else {
    const { lang, judge } = getCourt();
    set({ ...EMPTY, lang, judge, statement: said });
  }
  void crossExamine();
}

export async function submitClip(clip: Blob): Promise<void> {
  const mine = session;
  const before = trial.phase;
  hush();
  set({ phase: "hearing", error: null });
  try {
    const text = await hear(clip, trial.question ? trial.lang : getCourt().lang);
    if (mine === session) submitText(text);
  } catch (e) {
    if (mine === session) set({ phase: before, error: { message: errorMessage(e), retry: null, needsKey: isKeyProblem(e) } });
  }
}

async function crossExamine(): Promise<void> {
  const mine = session;
  const { lang, judge, statement, exchanges } = trial;
  if (!statement) return;
  hush();
  set({ phase: "examining", error: null });
  try {
    const res = await examine({ lang, judge, statement, exchanges });
    if (mine !== session) return;
    set({ facts: res.facts });
    if (res.question && exchanges.length < MAX_QUESTIONS) {
      set({ phase: "answering", question: res.question });
      void say(res.question, lang, judge);
    } else {
      await deliberate();
    }
  } catch (e) {
    if (mine === session) set({ error: { message: errorMessage(e), retry: () => void crossExamine(), needsKey: isKeyProblem(e) } });
  }
}

async function deliberate(): Promise<void> {
  const mine = session;
  const { lang, judge, statement, exchanges, facts } = trial;
  if (!statement || !facts) return;
  set({ phase: "deliberating", error: null });
  try {
    const { monthlyIncome } = getCourt();
    const res = await deliver({ lang, judge, statement, exchanges, facts, monthlyIncome });
    if (mine !== session) return;
    const filedAt = Date.now();
    const { ruling, coolingHours } = res.verdict;
    const id = crypto.randomUUID();
    fileRecord({
      id,
      filedAt,
      lang,
      judge,
      statement,
      exchanges,
      facts,
      ...res,
      hearingAt: ruling === "wait" ? filedAt + coolingHours * 3_600_000 : null,
      outcome: "pending",
    });
    set({ phase: "done", recordId: id });
    void say(res.judgment, lang, judge);
  } catch (e) {
    if (mine === session) set({ error: { message: errorMessage(e), retry: () => void deliberate(), needsKey: isKeyProblem(e) } });
  }
}

export function useTrial(): Trial {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => trial,
    () => EMPTY,
  );
}
