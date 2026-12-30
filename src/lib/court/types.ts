/** Shared types for the court. Safe to import from both server and client code. */

export const LANG_CODES = [
  "hinglish",
  "hi-IN",
  "en-IN",
  "bn-IN",
  "gu-IN",
  "kn-IN",
  "ml-IN",
  "mr-IN",
  "od-IN",
  "pa-IN",
  "ta-IN",
  "te-IN",
] as const;
export type LangCode = (typeof LANG_CODES)[number];

export const JUDGE_IDS = ["mummy", "ca", "dost", "dadi", "aunty", "vakil"] as const;
export type JudgeId = (typeof JUDGE_IDS)[number];

export const PURCHASE_KINDS = ["need", "upgrade", "want", "impulse", "status"] as const;
export type PurchaseKind = (typeof PURCHASE_KINDS)[number];

export const CATEGORIES = [
  "food",
  "fashion",
  "gadgets",
  "home",
  "travel",
  "entertainment",
  "fitness",
  "education",
  "vehicle",
  "gifting",
  "other",
] as const;
export type Category = (typeof CATEGORIES)[number];

/** buy = acquitted, wait = adjourned to a later hearing, skip = case dismissed. */
export type Ruling = "buy" | "wait" | "skip";

/** What the court understood about the purchase. Always in English. */
export interface CaseFacts {
  item: string;
  /** Price in rupees, or null when the buyer never said. */
  price: number | null;
  category: Category;
  reason: string;
}

/** One round of cross-examination. */
export interface Exchange {
  question: string;
  answer: string;
}

/** What the jury (Sarvam Prism) found. Every number is a probability from 0 to 1 unless noted. */
export interface JuryFindings {
  /** Chance the buyer regrets the purchase within 30 days. */
  regret: number;
  /** Chance the buyer can comfortably afford it. */
  affordable: number;
  /** Chance the buyer already owns something that does the job. */
  duplicate: number;
  /** Most likely kind of purchase. */
  kind: PurchaseKind;
  kindProbabilities: Record<PurchaseKind, number>;
  /** Expected urgency level, 0 (can wait a year) to 4 (needed today). */
  urgency: number;
  urgencyLabel: string;
}

export interface Verdict {
  ruling: Ruling;
  /** Why the rules reached this ruling, as stable keys the UI can explain. */
  grounds: Ground[];
  /** Hours until the next hearing. 0 unless the ruling is "wait". */
  coolingHours: number;
}

export type Ground =
  | "real_need"
  | "urgent"
  | "affordable"
  | "low_regret"
  | "very_high_regret"
  | "high_regret"
  | "cannot_afford"
  | "already_owns"
  | "not_urgent"
  | "jury_split";

export interface MoneyMath {
  /** What the price becomes if invested instead. Null when the price is unknown. */
  investedLater: number | null;
  /** Working days of income the price costs. Null without a price or income. */
  workDays: number | null;
  /** Cups of cutting chai. Null when the price is unknown. */
  chaiCups: number | null;
}

/** What POST /api/examine returns. */
export interface ExamineResponse {
  facts: CaseFacts;
  /** The court's next question, or null when it has heard enough. */
  question: string | null;
}

/** What POST /api/verdict returns. */
export interface VerdictResponse {
  jury: JuryFindings;
  verdict: Verdict;
  money: MoneyMath;
  /** The judgment, written in the buyer's language, ready to be read aloud. */
  judgment: string;
}

/** Request header that carries the visitor's own Sarvam key. */
export const KEY_HEADER = "x-sarvam-key";
/** Printable, no spaces. Whether the key really works is for Sarvam to say. */
export const KEY_SHAPE = /^[\x21-\x7e]{8,200}$/;

export interface ApiError {
  error: { code: string; message: string };
}
