/**
 * Everything that talks to Sarvam AI goes through this file.
 * Server only. The app has no key of its own: every request carries the visitor's
 * Sarvam key, which is used for that request and then forgotten. Never log it.
 */
import { SarvamAIClient, SarvamAIError, SarvamAITimeoutError } from "sarvamai";
import type { SarvamAI } from "sarvamai";
import { KEY_HEADER, KEY_SHAPE } from "./court/types";

const BAD_KEY = "Sarvam did not accept this API key. Check it and try again.";

/**
 * The Sarvam models the court runs on.
 * The Bulbul voice model is chosen per judge and language in court/bench.ts.
 */
export const MODELS = {
  /** Saaras v4, speech to text: hears the buyer. */
  hear: "saaras:v4",
  /**
   * Sarvam 105B Conversations: the judge's mind, for both the questions and the judgment.
   * This variant is tuned for live dialogue and does not pause to reason, so it answers in
   * well under a second. The reasoning variant (`sarvam-105b`) spent its whole token budget
   * thinking about a three-sentence judgment and returned nothing.
   */
  judge: "sarvam-105b-conversations",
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

/** A Sarvam client that spends the credits of whoever sent this request. */
export function sarvamFor(req: Request): SarvamAIClient {
  const apiSubscriptionKey = req.headers.get(KEY_HEADER)?.trim() ?? "";
  if (!apiSubscriptionKey) throw new CourtError("no_key", "Add your Sarvam API key to start a trial.", 401);
  if (!KEY_SHAPE.test(apiSubscriptionKey)) throw new CourtError("bad_key", BAD_KEY, 401);
  return new SarvamAIClient({ apiSubscriptionKey, timeoutInSeconds: 40, maxRetries: 1 });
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
        return new CourtError("bad_key", BAD_KEY, 401);
      case 402:
        return new CourtError("no_credits", "This Sarvam key has no credits left. Top it up, or use another key.", 402);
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
  client: SarvamAIClient;
  model: typeof MODELS.judge;
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
}

/** The reply text, or null when the model returned none. The reason goes to the server log. */
function replyText(res: SarvamAI.CreateChatCompletionV2Response, model: string): string | null {
  const choice = res.choices[0];
  const text = choice?.message?.content?.trim();
  if (text) return text;
  console.error("[court] empty reply", {
    model,
    finish_reason: choice?.finish_reason,
    usage: res.usage,
    reasoning_chars: choice?.message?.reasoning_content?.length ?? 0,
    refusal: choice?.message?.refusal ?? null,
  });
  return null;
}

/** Plain-text reply from Sarvam 105B. */
export async function chatText(opts: ChatOptions): Promise<string> {
  const res = await opts.client.chat.completionsV2({
    model: opts.model,
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.user },
    ],
    temperature: opts.temperature ?? 0.7,
    max_tokens: opts.maxTokens ?? 500,
  });
  const text = replyText(res, opts.model);
  if (!text) throw new CourtError("empty_reply", "The judge was lost for words. Please try again.", 502);
  return text;
}

type JsonOptions = ChatOptions & { schemaName: string; schema: Record<string, unknown> };

/** Reply from Sarvam 105B constrained to a JSON schema. An unusable reply is asked for once more. */
export async function chatJson<T>(opts: JsonOptions): Promise<T> {
  try {
    return await chatJsonOnce<T>(opts);
  } catch (e) {
    if (e instanceof CourtError && (e.code === "bad_reply" || e.code === "empty_reply")) return chatJsonOnce<T>(opts);
    throw e;
  }
}

async function chatJsonOnce<T>(opts: JsonOptions): Promise<T> {
  const res = await opts.client.chat.completionsV2({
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
  const raw = replyText(res, opts.model);
  if (!raw) throw new CourtError("empty_reply", "The court clerk returned a blank page. Please try again.", 502);
  try {
    return JSON.parse(raw) as T;
  } catch {
    console.error("[court] unreadable JSON", {
      finish_reason: res.choices[0]?.finish_reason,
      completion_tokens: res.usage?.completion_tokens,
      start: raw.slice(0, 200),
      end: raw.slice(-160),
    });
    throw new CourtError("bad_reply", "The court clerk's notes were unreadable. Please try again.", 502);
  }
}
