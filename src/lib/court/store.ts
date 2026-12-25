/**
 * The court's records, kept in this browser's localStorage.
 * No account and no server database: a judge of this hackathon, or anyone
 * else, can try the app in seconds, and their cases stay on their device.
 */
import { useSyncExternalStore } from "react";
import { JUDGE_IDS, LANG_CODES } from "./types";
import type {
  CaseFacts,
  Exchange,
  JudgeId,
  JuryFindings,
  LangCode,
  MoneyMath,
  Verdict,
} from "./types";

/**
 * pending: the buyer has not said what they did yet.
 * dropped: the buyer did not buy it. Its price counts as saved.
 * bought:  the buyer bought it.
 */
export type Outcome = "pending" | "dropped" | "bought";

export interface CourtRecord {
  id: string;
  filedAt: number;
  lang: LangCode;
  judge: JudgeId;
  statement: string;
  exchanges: Exchange[];
  facts: CaseFacts;
  jury: JuryFindings;
  verdict: Verdict;
  money: MoneyMath;
  judgment: string;
  /** When an adjourned case comes up again. Null unless the ruling was "wait". */
  hearingAt: number | null;
  outcome: Outcome;
}

export interface CourtState {
  lang: LangCode;
  judge: JudgeId;
  /** Optional. Rupees a month. Sharpens the affordability finding. */
  monthlyIncome: number | null;
  records: CourtRecord[];
}

const KEY = "order-order:v1";
const MAX_RECORDS = 200;

const EMPTY: CourtState = { lang: "hinglish", judge: "mummy", monthlyIncome: null, records: [] };

let cache: CourtState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read(): CourtState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const saved = JSON.parse(raw) as Partial<CourtState>;
    return {
      lang: LANG_CODES.includes(saved.lang as LangCode) ? (saved.lang as LangCode) : EMPTY.lang,
      judge: JUDGE_IDS.includes(saved.judge as JudgeId) ? (saved.judge as JudgeId) : EMPTY.judge,
      monthlyIncome:
        typeof saved.monthlyIncome === "number" && saved.monthlyIncome > 0 ? saved.monthlyIncome : null,
      records: Array.isArray(saved.records) ? saved.records : [],
    };
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): CourtState {
  if (!loaded) {
    cache = read();
    loaded = true;
  }
  return cache;
}

const getServerSnapshot = (): CourtState => EMPTY;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Keep two open tabs in step.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = read();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function update(change: (state: CourtState) => CourtState): void {
  cache = change(getSnapshot());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage full or blocked: the session still works, it just will not persist.
  }
  listeners.forEach((listener) => listener());
}

/** Current state, for code outside React. */
export const getCourt = (): CourtState => getSnapshot();

export function useCourt(): CourtState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const setLang = (lang: LangCode) => update((s) => ({ ...s, lang }));
export const setJudge = (judge: JudgeId) => update((s) => ({ ...s, judge }));
export const setMonthlyIncome = (monthlyIncome: number | null) => update((s) => ({ ...s, monthlyIncome }));

export const fileRecord = (record: CourtRecord) =>
  update((s) => ({ ...s, records: [record, ...s.records].slice(0, MAX_RECORDS) }));

export const closeRecord = (id: string, outcome: Outcome) =>
  update((s) => ({
    ...s,
    records: s.records.map((r) => (r.id === id ? { ...r, outcome } : r)),
  }));

/** Forgets every case. Judge, language and income stay. */
export const clearRecords = () => update((s) => ({ ...s, records: [] }));

/** Rupees the buyer kept by not buying things the court heard. */
export function totalSaved(records: CourtRecord[]): number {
  return records.reduce((sum, r) => (r.outcome === "dropped" ? sum + (r.facts.price ?? 0) : sum), 0);
}

/* ---------- A slow clock, so adjourned cases can come due while the page is open ---------- */

let now = 0;

function subscribeClock(listener: () => void): () => void {
  const id = window.setInterval(() => {
    now = Date.now();
    listener();
  }, 30_000);
  return () => window.clearInterval(id);
}

function getNow(): number {
  if (now === 0) now = Date.now();
  return now;
}

/** Current time in milliseconds, refreshed every 30 seconds. Null while rendering on the server. */
export function useNow(): number | null {
  return useSyncExternalStore<number | null>(subscribeClock, getNow, () => null);
}
