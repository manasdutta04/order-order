"use client";

import { percent, rupees } from "@/lib/court/format";
import { totalSaved, useCourt, useNow } from "@/lib/court/store";
import type { CourtRecord } from "@/lib/court/store";
import { PURCHASE_KINDS } from "@/lib/court/types";
import { INVEST_ANNUAL_RETURN, INVEST_YEARS, moneyMath } from "@/lib/court/verdict";
import { KIND_LABEL } from "./JuryPanel";
import { NewCaseLink } from "./SiteNav";

const sum = (rows: CourtRecord[]) => rows.reduce((n, r) => n + (r.facts.price ?? 0), 0);

export function SavingsView() {
  const { records, monthlyIncome } = useCourt();
  const now = useNow();
  if (now === null) return <main className="flex-1" />;

  const saved = totalSaved(records);
  const money = moneyMath(saved, monthlyIncome);
  const undecided = sum(records.filter((r) => r.outcome === "pending"));
  const spent = sum(records.filter((r) => r.outcome === "bought"));
  const decided = records.filter((r) => r.outcome !== "pending");
  const followed = decided.filter((r) => (r.verdict.ruling === "buy") === (r.outcome === "bought"));

  const kinds = PURCHASE_KINDS.map((kind) => {
    const rows = records.filter((r) => r.jury.kind === kind);
    return { kind, count: rows.length, total: sum(rows) };
  })
    .filter((k) => k.count > 0)
    .sort((a, b) => b.total - a.total);
  const largest = Math.max(1, ...kinds.map((k) => k.total));

  return (
    <main className="flex-1">
      <section className="bg-marigold">
        <div className="wrap py-12 md:py-20">
          <h1 className="text-2xl font-semibold">Money you didn’t spend</h1>
          <p className="display mt-3 text-[clamp(4rem,15vw,11rem)] tabular-nums">{rupees(saved)}</p>
          {saved > 0 && money.investedLater !== null ? (
            <p className="mt-5 max-w-[48ch] text-xl">
              {money.workDays !== null && `That is ${money.workDays} days of your work. `}
              Invested for {INVEST_YEARS} years at an assumed {INVEST_ANNUAL_RETURN * 100}% a year, it would be about{" "}
              {rupees(money.investedLater)}.
            </p>
          ) : (
            <p className="mt-5 max-w-[48ch] text-xl">
              This grows when you mark a case “I didn’t buy it”. Nothing is counted until you do.
            </p>
          )}
        </div>
      </section>

      {records.length === 0 ? (
        <section className="wrap py-14">
          <NewCaseLink className="btn btn-ink">Start your first case</NewCaseLink>
        </section>
      ) : (
        <section className="wrap grid gap-14 py-16 md:py-24 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="title text-4xl">Where it stands</h2>
            <dl className="mt-6 divide-y divide-line border-y border-line text-lg">
              <Fact term="Still undecided" value={rupees(undecided)} />
              <Fact term="Bought after a trial" value={rupees(spent)} />
              <Fact term="Cases heard" value={String(records.length)} />
              <Fact
                term="Times you followed the ruling"
                value={decided.length ? percent(followed.length / decided.length) : "None yet"}
              />
            </dl>
          </div>
          <div>
            <h2 className="title text-4xl">What tempts you</h2>
            <ul className="mt-6 space-y-5">
              {kinds.map((k) => (
                <li key={k.kind}>
                  <div className="flex items-baseline justify-between gap-4 text-lg">
                    <span className="font-semibold">{KIND_LABEL[k.kind]}</span>
                    <span className="tabular-nums">
                      {rupees(k.total)} in {k.count} {k.count === 1 ? "case" : "cases"}
                    </span>
                  </div>
                  <span aria-hidden="true" className="mt-1 block h-3 overflow-hidden rounded-full bg-ink/10">
                    <span className="block h-full rounded-full bg-ink" style={{ width: `${(k.total / largest) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}

function Fact({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 pt-3.5 pb-2.5">
      <dt>{term}</dt>
      <dd className="title text-2xl tabular-nums">{value}</dd>
    </div>
  );
}
