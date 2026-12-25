/**
 * Everything that talks to Sarvam AI goes through this file.
 * Server only: it reads SARVAM_API_KEY, which must never reach the browser.
 */
import { SarvamAIClient, SarvamAIError, SarvamAITimeoutError } from "sarvamai";

/** The Sarvam models the court runs on. */
export const MODELS = {
  /** Saaras v4, speech to text: hears the buyer. */
  hear: "saaras:v4",
  /** Bulbul v4 Flash, text to speech: the judge's voice. */
  speak: "bulbul:v4-flash",
  /** Sarvam 105B Conversations, tuned for live dialogue: the cross-examination. */
  examine: "sarvam-105b-conversations",
  /** Sarvam 105B, the reasoning model: writes the judgment. */
  judge: "sarvam-105b",
  /** Sarvam Prism on the Decisions API: the jury. */
  jury: "sarvam-prism",
} as const;

/** An error the court can show to the buyer as is. */
export class CourtError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status = 500,
  ) {
    super(message);
    this.name = "CourtError";
  }
}

let client: SarvamAIClient | undefined;

export function sarvam(): SarvamAIClient {
  const apiSubscriptionKey = process.env.SARVAM_API_KEY;
  if (!apiSubscriptionKey) {
    throw new CourtError(
      "no_key",
      "The court is not in session: SARVAM_API_KEY is not set on the server.",
      503,
    );
  }
  client ??= new SarvamAIClient({ apiSubscriptionKey, timeoutInSeconds: 40, maxRetries: 1 });
  return client;
}

function toCourtError(e: unknown): CourtError {
  if (e instanceof CourtError) return e;
  if (e instanceof SarvamAITimeoutError) {
    return new CourtError("timeout", "The court took too long to respond. Please try again.", 504);
  }
  if (e instanceof SarvamAIError) {
    switch (e.statusCode) {
      case 401:
      case 403:
        return new CourtError("bad_key", "The court's Sarvam API key was rejected.", 503);
      case 402:
        return new CourtError("no_credits", "The court has run out of Sarvam credits.", 503);
      case 429:
        return new CourtError("busy", "The court is busy right now. Try again in a moment.", 429);
      case 400:
      case 413:
      case 422:
        return new CourtError("bad_request", "The court could not process that. Please try again.", 400);
      default:
        return new CourtError("upstream", "Sarvam AI had a problem. Please try again.", 502);
    }
  }
  return new CourtError("internal", "Something went wrong in court. Please try again.", 500);
}

/** Turns any thrown value into a JSON error response. Details stay in the server log. */
export function errorResponse(e: unknown): Response {
  const err = toCourtError(e);
  if (err.status >= 500 || !(e instanceof CourtError)) {
    const detail = e instanceof SarvamAIError ? { status: e.statusCode, body: e.body } : e;
    console.error(`[court] ${err.code}`, detail);
  }
  return Response.json({ error: { code: err.code, message: err.message } }, { status: err.status });
}

interface ChatOptions {
  model: typeof MODELS.examine | typeof MODELS.judge;
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
}

/** Plain-text reply from Sarvam 105B. */
export async function chatText(opts: ChatOptions): Promise<string> {
  const res = await sarvam().chat.completionsV2({
    model: opts.model,
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.user },
    ],
    temperature: opts.temperature ?? 0.7,
    max_tokens: opts.maxTokens ?? 1200,
  });
  const text = res.choices[0]?.message?.content?.trim();
  if (!text) throw new CourtError("empty_reply", "The judge was lost for words. Please try again.", 502);
  return text;
}

/** Reply from Sarvam 105B constrained to a JSON schema. */
export async function chatJson<T>(
  opts: ChatOptions & { schemaName: string; schema: Record<string, unknown> },
): Promise<T> {
  const res = await sarvam().chat.completionsV2({
    model: opts.model,
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.user },
    ],
    temperature: opts.temperature ?? 0.4,
    max_tokens: opts.maxTokens ?? 800,
    response_format: {
      type: "json_schema",
      json_schema: { name: opts.schemaName, strict: true, schema: opts.schema },
    },
  });
  const raw = res.choices[0]?.message?.content;
  if (!raw) throw new CourtError("empty_reply", "The court clerk returned a blank page. Please try again.", 502);
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new CourtError("bad_reply", "The court clerk's notes were unreadable. Please try again.", 502);
  }
}
