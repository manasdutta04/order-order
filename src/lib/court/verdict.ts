/**
 * The court's rule book.
 *
 * Sarvam Prism gives the probabilities; this file turns them into a ruling.
 * It is plain arithmetic on purpose: the same findings always give the same
 * verdict, and the buyer can be shown exactly why.
 */
import type { Ground, JuryFindings, MoneyMath, Verdict } from "./types";

/** Assumed yearly return when the money is invested instead. An assumption, not a promise. */
export const INVEST_ANNUAL_RETURN = 0.12;
export const INVEST_YEARS = 10;
export const WORKING_DAYS_PER_MONTH = 26;
/** Price of one cutting chai, in rupees. */
export const CHAI_PRICE = 15;

/** The bigger the purchase, the longer it has to wait for its next hearing. */
export function coolingHoursFor(price: number | null): number {
  if (price === null) return 48;
  if (price < 1_000) return 24;
  if (price < 10_000) return 48;
  if (price < 50_000) return 24 * 7;
  return 24 * 30;
}

export function decide(jury: JuryFindings, price: number | null): Verdict {
  const isNeed = jury.kind === "need" && jury.kindProbabilities.need >= 0.5;

  // A real, urgent, affordable need walks free.
  if (isNeed && jury.urgency >= 2.5 && jury.affordable >= 0.5) {
    return { ruling: "buy", grounds: ["real_need", "urgent", "affordable"], coolingHours: 0 };
  }

  // Unlikely to be regretted, easy to afford, and not a duplicate.
  if (jury.regret <= 0.3 && jury.affordable >= 0.6 && jury.duplicate < 0.6) {
    return { ruling: "buy", grounds: ["low_regret", "affordable"], coolingHours: 0 };
  }

  // The jury is nearly certain this ends in regret.
  if (jury.regret >= 0.85) {
    return { ruling: "skip", grounds: ["very_high_regret"], coolingHours: 0 };
  }

  // Likely regret, plus it strains the wallet or repeats something already owned.
  if (jury.regret >= 0.7 && (jury.affordable <= 0.4 || jury.duplicate >= 0.6)) {
    const grounds: Ground[] = ["high_regret"];
    if (jury.affordable <= 0.4) grounds.push("cannot_afford");
    if (jury.duplicate >= 0.6) grounds.push("already_owns");
    return { ruling: "skip", grounds, coolingHours: 0 };
  }

  // Everything in between is adjourned: agli tareekh.
  const grounds: Ground[] = [];
  if (jury.regret >= 0.5) grounds.push("high_regret");
  if (jury.urgency < 2.5) grounds.push("not_urgent");
  if (jury.duplicate >= 0.6) grounds.push("already_owns");
  if (jury.affordable <= 0.4) grounds.push("cannot_afford");
  if (grounds.length === 0) grounds.push("jury_split");
  return { ruling: "wait", grounds, coolingHours: coolingHoursFor(price) };
}

export function moneyMath(price: number | null, monthlyIncome: number | null): MoneyMath {
  if (price === null || price <= 0) {
    return { investedLater: null, workDays: null, chaiCups: null };
  }
  const dailyIncome = monthlyIncome && monthlyIncome > 0 ? monthlyIncome / WORKING_DAYS_PER_MONTH : null;
  return {
    investedLater: Math.round(price * Math.pow(1 + INVEST_ANNUAL_RETURN, INVEST_YEARS)),
    workDays: dailyIncome ? Math.round((price / dailyIncome) * 10) / 10 : null,
    chaiCups: Math.round(price / CHAI_PRICE),
  };
}

/** Plain-English explanation of each ground, shown under the verdict. */
export const GROUND_TEXT: Record<Ground, string> = {
  real_need: "The jury found this is a real need.",
  urgent: "It cannot wait long.",
  affordable: "You can comfortably afford it.",
  low_regret: "You are unlikely to regret it.",
  very_high_regret: "The jury is almost certain you will regret it.",
  high_regret: "You will probably regret it.",
  cannot_afford: "It would strain your money.",
  already_owns: "You already own something that does the job.",
  not_urgent: "Nothing bad happens if it waits.",
  jury_split: "The jury could not agree, so the court wants you to sleep on it.",
};
