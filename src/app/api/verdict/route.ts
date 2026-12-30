/**
 * POST /api/verdict: the jury finds, the rule book rules, the judge speaks.
 *
 * 1. Sarvam Prism (Decisions API) returns probabilities: regret, kind of
 *    purchase, urgency, affordability, duplication.
 * 2. Plain rules in lib/court/verdict.ts turn those into buy / wait / skip.
 * 3. Sarvam 105B writes the judgment in the judge's persona and the buyer's
 *    language. It explains the ruling; it cannot change it.
 */
import { askJury } from "@/lib/court/jury";
import { judgmentPrompt } from "@/lib/court/prompts";
import type { VerdictResponse } from "@/lib/court/types";
import { decide, moneyMath } from "@/lib/court/verdict";
import { asExchanges, asFacts, asIncome, asJudge, asLang, asText, guard, readJson } from "@/lib/guard";
import { chatText, errorResponse, MODELS, sarvamFor } from "@/lib/sarvam";

export const maxDuration = 60;

const hearingDateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  timeZone: "Asia/Kolkata",
});

export async function POST(req: Request) {
  try {
    guard(req, "verdict");
    const client = sarvamFor(req);

    const body = await readJson(req);
    const lang = asLang(body.lang);
    const judge = asJudge(body.judge);
    const statement = asText(body.statement, "your statement", 800);
    const exchanges = asExchanges(body.exchanges);
    const facts = asFacts(body.facts);
    const monthlyIncome = asIncome(body.monthlyIncome);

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

    const response: VerdictResponse = { jury, verdict, money, judgment };
    return Response.json(response);
  } catch (e) {
    return errorResponse(e);
  }
}
