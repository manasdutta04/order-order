/**
 * What the court asks of Sarvam AI, one function per step of a trial.
 * Pulls in the Sarvam SDK, so client.ts loads this file only when a trial needs it.
 */
import type { SarvamAI } from "sarvamai";
import { chatJson, chatText, MODELS, sarvamWith } from "../sarvam";
import { LANGUAGES, MAX_QUESTIONS, voiceFor } from "./bench";
import { CourtError } from "./errors";
import { askJury } from "./jury";
import { getKey } from "./key";
import { examinePrompt, examineSchema, judgmentPrompt } from "./prompts";
import { CATEGORIES } from "./types";
import type { CaseFacts, Category, Exchange, ExamineResponse, JudgeId, LangCode, VerdictResponse } from "./types";
import { decide, moneyMath } from "./verdict";

export { toCourtError } from "../sarvam";

/** The case as the court has heard it so far. */
export interface Hearing {
  lang: LangCode;
  judge: JudgeId;
  statement: string;
  exchanges: Exchange[];
}

/** Asks Sarvam to name the language of one word, the smallest paid request there is. */
export async function checkKey(key: string): Promise<void> {
  await sarvamWith(key).text.identifyLanguage({ input: "namaste" });
}

function extensionFor(mime: string): string {
  if (mime.includes("mp4") || mime.includes("m4a") || mime.includes("aac")) return "m4a";
  if (mime.includes("ogg")) return "ogg";
  if (mime.includes("wav")) return "wav";
  if (mime.includes("mpeg")) return "mp3";
  return "webm";
}

/** Saaras v4: a recording in, the buyer's words out. It takes up to 30 seconds; the recorder stops at 25. */
export async function hear(recording: Blob, lang: LangCode): Promise<string> {
  const client = sarvamWith(getKey());
  if (recording.size === 0) throw new CourtError("no_audio", "The court heard nothing. Please record again.");

  // Browsers label recordings like "audio/webm;codecs=opus". Send the bare type.
  const mime = recording.type.split(";")[0].trim() || "audio/webm";
  const res = await client.speechToText.transcribe({
    file: new File([recording], `statement.${extensionFor(mime)}`, { type: mime }),
    model: MODELS.hear,
    // codemix keeps English words in Latin script and Indian-language words
    // in their own script, which is how people actually talk about shopping.
    mode: "codemix",
    language_code: LANGUAGES[lang].stt,
  });

  const transcript = res.transcript?.trim();
  if (!transcript) {
    throw new CourtError("no_speech", "The court could not make out any words. Speak up and try again.");
  }
  return transcript;
}

/** What the model writes down. Nothing in it is trusted until it is checked. */
interface ClerkNotes {
  item?: unknown;
  price_inr?: unknown;
  category?: unknown;
  reason?: unknown;
  heard_enough?: unknown;
  question?: unknown;
}

const text = (value: unknown, fallback: string, max: number) =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, max) : fallback;

const price = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) && value > 0 && value < 1e9 ? Math.round(value) : null;

const category = (value: unknown): Category =>
  CATEGORIES.includes(value as Category) ? (value as Category) : "other";

/** Sarvam 105B: the facts of the case, and the court's next question if it has one. */
export async function examine({ lang, judge, statement, exchanges }: Hearing): Promise<ExamineResponse> {
  const mayAsk = exchanges.length < MAX_QUESTIONS;
  const notes = await chatJson<ClerkNotes>({
    client: sarvamWith(getKey()),
    model: MODELS.judge,
    ...examinePrompt(judge, lang, statement, exchanges),
    schemaName: "case_notes",
    schema: examineSchema(mayAsk),
    temperature: 0.5,
    maxTokens: 400,
  });

  const question = mayAsk && notes.heard_enough !== true ? text(notes.question, "", 300) : "";
  return {
    facts: {
      item: text(notes.item, "this purchase", 120),
      price: price(notes.price_inr),
      category: category(notes.category),
      reason: text(notes.reason, "not stated", 300),
    },
    question: question || null,
  };
}

const hearingDateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  timeZone: "Asia/Kolkata",
});

/**
 * The jury finds, the rule book rules, the judge speaks.
 *
 * 1. Sarvam Prism (Decisions API) returns probabilities: regret, kind of
 *    purchase, urgency, affordability, duplication.
 * 2. Plain rules in verdict.ts turn those into buy / wait / skip.
 * 3. Sarvam 105B writes the judgment in the judge's persona and the buyer's
 *    language. It explains the ruling; it cannot change it.
 */
export async function deliver(
  input: Hearing & { facts: CaseFacts; monthlyIncome: number | null },
): Promise<VerdictResponse> {
  const { lang, judge, statement, exchanges, facts, monthlyIncome } = input;
  const client = sarvamWith(getKey());

  const jury = await askJury({ client, facts, statement, exchanges, monthlyIncome });
  const verdict = decide(jury, facts.price);
  const money = moneyMath(facts.price, monthlyIncome);

  const hearingDate =
    verdict.ruling === "wait"
      ? hearingDateFormat.format(new Date(Date.now() + verdict.coolingHours * 60 * 60 * 1000))
      : null;

  const judgment = await chatText({
    client,
    model: MODELS.judge,
    ...judgmentPrompt({ judge, lang, facts, statement, exchanges, jury, verdict, money, hearingDate }),
    temperature: 0.8,
    maxTokens: 500,
  });
  return { jury, verdict, money, judgment };
}

/** Bulbul: the judge's words in, an MP3 of the judge saying them out. */
export async function speak(line: string, lang: LangCode, judge: JudgeId): Promise<Blob> {
  const voice = voiceFor(lang, judge);
  const res = await sarvamWith(getKey()).textToSpeech.convert({
    text: line.slice(0, 900),
    language_code: LANGUAGES[lang].tts,
    model: voice.model,
    // The SDK's speaker type lags behind the newest voices, so the ID is cast.
    speaker: voice.speaker as SarvamAI.TextToSpeechSpeaker,
    output_audio_codec: "mp3",
    enable_preprocessing: true,
  });

  const audio = res.audios[0];
  if (!audio) throw new CourtError("no_voice", "The judge lost their voice. Please try again.");
  return new Blob([Uint8Array.from(atob(audio), (c) => c.charCodeAt(0))], { type: "audio/mpeg" });
}
