/**
 * Request checks shared by the API routes: a small per-visitor rate limit,
 * so one person cannot tie up the server, and input validation.
 */
import { CATEGORIES, JUDGE_IDS, LANG_CODES } from "./court/types";
import type { CaseFacts, Category, Exchange, JudgeId, LangCode } from "./court/types";
import { MAX_QUESTIONS } from "./court/bench";
import { CourtError } from "./sarvam";

const WINDOW_MS = 10 * 60 * 1000;
const LIMITS = { hear: 40, speak: 40, examine: 40, verdict: 20, key: 20 } as const;
type Bucket = keyof typeof LIMITS;

/** In memory, so it is per server instance: a speed bump, not a wall. */
const hits = new Map<string, { count: number; resetAt: number }>();

export function guard(req: Request, bucket: Bucket): void {
  const visitor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${bucket}:${visitor}`;
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    if (hits.size > 5_000) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    }
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count += 1;
  if (entry.count > LIMITS[bucket]) {
    throw new CourtError(
      "rate_limited",
      "Order! Order! Too many cases from you. Come back in a few minutes.",
      429,
    );
  }
}

const invalid = (what: string) => new CourtError("bad_request", `The court needs ${what}.`, 400);

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw invalid("a JSON body");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) throw invalid("a JSON object");
  return body as Record<string, unknown>;
}

export function asLang(value: unknown): LangCode {
  return LANG_CODES.includes(value as LangCode) ? (value as LangCode) : "hinglish";
}

export function asJudge(value: unknown): JudgeId {
  return JUDGE_IDS.includes(value as JudgeId) ? (value as JudgeId) : "mummy";
}

/** A trimmed, non-empty string no longer than `max` characters. */
export function asText(value: unknown, what: string, max: number): string {
  if (typeof value !== "string") throw invalid(what);
  const text = value.trim();
  if (!text) throw invalid(what);
  return text.slice(0, max);
}

export function asExchanges(value: unknown): Exchange[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw invalid("a list of questions and answers");
  return value.slice(0, MAX_QUESTIONS).map((entry) => {
    const e = (entry ?? {}) as Record<string, unknown>;
    return {
      question: asText(e.question, "each question as text", 400),
      answer: asText(e.answer, "each answer as text", 600),
    };
  });
}

export function asPrice(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0 && value < 1e9
    ? Math.round(value)
    : null;
}

export function asCategory(value: unknown): Category {
  return CATEGORIES.includes(value as Category) ? (value as Category) : "other";
}

export function asFacts(value: unknown): CaseFacts {
  if (typeof value !== "object" || value === null) throw invalid("the facts of the case");
  const f = value as Record<string, unknown>;
  return {
    item: asText(f.item, "the item on trial", 120),
    price: asPrice(f.price),
    category: asCategory(f.category),
    reason: typeof f.reason === "string" && f.reason.trim() ? f.reason.trim().slice(0, 300) : "not stated",
  };
}

/** Monthly income in rupees, or null when the buyer did not share it. */
export function asIncome(value: unknown): number | null {
  return asPrice(value);
}
