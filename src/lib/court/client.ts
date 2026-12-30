/** Browser-side calls to the court's API routes. */
import { getKey } from "./key";
import { KEY_HEADER } from "./types";
import type {
  ApiError,
  CaseFacts,
  Exchange,
  ExamineResponse,
  JudgeId,
  LangCode,
  VerdictResponse,
} from "./types";

/** A refusal from the court's API. `code` says what kind. */
export class ApiFailure extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = "ApiFailure";
  }
}

/** True when a different or topped-up Sarvam key would fix it. */
export const isKeyProblem = (e: unknown): boolean =>
  e instanceof ApiFailure && ["no_key", "bad_key", "no_credits"].includes(e.code);

const keyHeader = (key = getKey()): Record<string, string> => (key ? { [KEY_HEADER]: key } : {});

async function fail(res: Response): Promise<never> {
  let code = "unknown";
  let message = "The court is having trouble. Please try again.";
  try {
    const body = (await res.json()) as Partial<ApiError>;
    if (body.error?.message) message = body.error.message;
    if (body.error?.code) code = body.error.code;
  } catch {
    // Not JSON: keep the generic message.
  }
  throw new ApiFailure(message, code);
}

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...keyHeader() },
    body: JSON.stringify(body),
  });
  if (!res.ok) return fail(res);
  return (await res.json()) as T;
}

/** Throws unless Sarvam accepts the key and it has credits. */
export async function checkKey(key: string): Promise<void> {
  const res = await fetch("/api/key", { method: "POST", headers: keyHeader(key) });
  if (!res.ok) await fail(res);
}

/** Saaras v4: a recording in, the buyer's words out. */
export async function hear(recording: Blob, lang: LangCode): Promise<string> {
  const form = new FormData();
  form.append("audio", recording, "statement");
  form.append("lang", lang);
  const res = await fetch("/api/hear", { method: "POST", headers: keyHeader(), body: form });
  if (!res.ok) return fail(res);
  const { transcript } = (await res.json()) as { transcript: string };
  return transcript;
}

/** Sarvam 105B: the facts of the case, and the court's next question if it has one. */
export function examine(input: {
  lang: LangCode;
  judge: JudgeId;
  statement: string;
  exchanges: Exchange[];
}): Promise<ExamineResponse> {
  return post<ExamineResponse>("/api/examine", input);
}

/** Sarvam Prism and Sarvam 105B: the jury's findings, the ruling and the judgment. */
export function deliver(input: {
  lang: LangCode;
  judge: JudgeId;
  statement: string;
  exchanges: Exchange[];
  facts: CaseFacts;
  monthlyIncome: number | null;
}): Promise<VerdictResponse> {
  return post<VerdictResponse>("/api/verdict", input);
}

/** Bulbul v4 Flash: the judge's words in, an MP3 of the judge saying them out. */
export async function speak(text: string, lang: LangCode, judge: JudgeId): Promise<Blob> {
  const res = await fetch("/api/speak", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...keyHeader() },
    body: JSON.stringify({ text, lang, judge }),
  });
  if (!res.ok) return fail(res);
  return res.blob();
}

export const errorMessage = (e: unknown): string =>
  e instanceof Error && e.message ? e.message : "The court is having trouble. Please try again.";
