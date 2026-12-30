/**
 * The jury is Sarvam Prism, on the Decisions API.
 *
 * One request asks five typed questions about the case file. Prism does not
 * write text: it returns a probability for every option, and those numbers
 * are what the buyer sees and what the rule book in verdict.ts rules on.
 */
import type { SarvamAI, SarvamAIClient } from "sarvamai";
import { MODELS } from "../sarvam";
import { CourtError } from "./errors";
import { PURCHASE_KINDS } from "./types";
import type { CaseFacts, Exchange, JuryFindings, PurchaseKind } from "./types";

/** Lowest first, as the Decisions API expects for a score question. */
const URGENCY_LEVELS = [
  "It can wait a year or more",
  "It can wait a few months",
  "It can wait a few weeks",
  "It is needed this week",
  "It is needed today",
];

const QUESTIONS = {
  regret: {
    type: "noul",
    instructions: "Will the buyer regret this purchase within 30 days of making it?",
    criteria: {
      true: "The purchase is impulsive, repeats something they own, is driven by mood, a sale or showing off, will rarely be used, or strains their money.",
      false: "The purchase fills a real, recurring need, will be used often, and is comfortably affordable.",
    },
  },
  kind: {
    type: "choice",
    instructions: "What kind of purchase is this for the buyer?",
    criteria: {
      need: "Something they cannot reasonably do without: an essential, a replacement for a broken necessity, or a requirement for health, work or study.",
      upgrade: "A better version of something they already own that still works.",
      want: "Something nice to have that they have wanted for a while. Not essential.",
      impulse: "A sudden urge set off by a sale, an ad, boredom, a mood, or seeing someone else with it.",
      status: "Bought mainly to impress other people or to keep up with them.",
    },
  },
  urgency: {
    type: "score",
    instructions: "How long can this purchase wait without any real harm to the buyer?",
    criteria: URGENCY_LEVELS,
  },
  affordable: {
    type: "noul",
    instructions: "Can the buyer comfortably afford this right now?",
    criteria: {
      true: "They can pay in full from current income or spare cash, without borrowing, EMI or credit, and without touching savings meant for something else.",
      false: "They would need EMI, a loan, credit card debt, borrowed money or savings meant for something else, or the price is large compared to their income.",
    },
  },
  duplicate: {
    type: "noul",
    instructions: "Does the buyer already own something that does the same job well enough?",
  },
} satisfies Record<string, SarvamAI.SystemOneQuestion>;

const hung = () => new CourtError("hung_jury", "The jury could not reach a finding. Please try again.");

function probability(answer: SarvamAI.SystemOneAnswer | undefined): number {
  if (answer?.type !== "noul" || !Number.isFinite(answer.noul)) throw hung();
  return Math.min(1, Math.max(0, answer.noul));
}

export async function askJury(input: {
  client: SarvamAIClient;
  facts: CaseFacts;
  statement: string;
  exchanges: Exchange[];
  monthlyIncome: number | null;
}): Promise<JuryFindings> {
  const { facts, statement, exchanges, monthlyIncome } = input;

  const res = await input.client.decisions.create({
    model: MODELS.jury,
    state: {
      item: facts.item,
      price_inr: facts.price ?? "not stated",
      category: facts.category,
      stated_reason: facts.reason,
      buyer_statement: statement,
      cross_examination: exchanges.map((e) => ({ court_asked: e.question, buyer_answered: e.answer })),
      buyer_monthly_income_inr: monthlyIncome ?? "not disclosed",
    },
    questions: QUESTIONS,
  });

  const { answers } = res;

  const kindAnswer = answers.kind;
  if (kindAnswer?.type !== "choice") throw hung();
  const kindProbabilities = Object.fromEntries(
    PURCHASE_KINDS.map((k) => [k, kindAnswer.probabilities[k] ?? 0]),
  ) as Record<PurchaseKind, number>;
  const kind = PURCHASE_KINDS.includes(kindAnswer.choice as PurchaseKind)
    ? (kindAnswer.choice as PurchaseKind)
    : PURCHASE_KINDS.reduce((best, k) => (kindProbabilities[k] > kindProbabilities[best] ? k : best));

  const urgencyAnswer = answers.urgency;
  if (urgencyAnswer?.type !== "score" || !Number.isFinite(urgencyAnswer.score)) throw hung();
  const urgency = Math.min(URGENCY_LEVELS.length - 1, Math.max(0, urgencyAnswer.score));

  return {
    regret: probability(answers.regret),
    affordable: probability(answers.affordable),
    duplicate: probability(answers.duplicate),
    kind,
    kindProbabilities,
    urgency,
    urgencyLabel: URGENCY_LEVELS[Math.round(urgency)],
  };
}
