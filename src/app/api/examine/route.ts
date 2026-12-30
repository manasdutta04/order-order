/**
 * POST /api/examine: the cross-examination.
 * Sarvam 105B reads what the buyer has said so far, writes down the facts of
 * the case, and either asks its next question or says it has heard enough.
 */
import { MAX_QUESTIONS } from "@/lib/court/bench";
import { examinePrompt, examineSchema } from "@/lib/court/prompts";
import type { ExamineResponse } from "@/lib/court/types";
import { asCategory, asExchanges, asJudge, asLang, asPrice, asText, guard, readJson } from "@/lib/guard";
import { chatJson, errorResponse, MODELS, sarvamFor } from "@/lib/sarvam";

export const maxDuration = 30;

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

export async function POST(req: Request) {
  try {
    guard(req, "examine");
    const client = sarvamFor(req);

    const body = await readJson(req);
    const lang = asLang(body.lang);
    const judge = asJudge(body.judge);
    const statement = asText(body.statement, "your statement", 800);
    const exchanges = asExchanges(body.exchanges);

    const mayAsk = exchanges.length < MAX_QUESTIONS;
    const notes = await chatJson<ClerkNotes>({
      client,
      model: MODELS.judge,
      ...examinePrompt(judge, lang, statement, exchanges),
      schemaName: "case_notes",
      schema: examineSchema(mayAsk),
      temperature: 0.5,
      maxTokens: 400,
    });

    const question = mayAsk && notes.heard_enough !== true ? text(notes.question, "", 300) : "";

    const response: ExamineResponse = {
      facts: {
        item: text(notes.item, "this purchase", 120),
        price: asPrice(notes.price_inr),
        category: asCategory(notes.category),
        reason: text(notes.reason, "not stated", 300),
      },
      question: question || null,
    };
    return Response.json(response);
  } catch (e) {
    return errorResponse(e);
  }
}
