"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { JUDGES } from "@/lib/court/bench";
import { errorMessage } from "@/lib/court/client";
import { coolingLabel, hearingTime, rupees } from "@/lib/court/format";
import { shareVerdict } from "@/lib/court/share";
import { closeRecord, useCourt, useNow } from "@/lib/court/store";
import type { CourtRecord } from "@/lib/court/store";
import type { Ruling } from "@/lib/court/types";
import { GROUND_TEXT, INVEST_ANNUAL_RETURN, INVEST_YEARS } from "@/lib/court/verdict";
import { hush, say, unlockVoice, useVoice } from "@/lib/court/voice";
import { JuryPanel } from "./JuryPanel";
import { VoiceBars } from "./Pickers";
import { NewCaseLink } from "./SiteNav";

export const RULING: Record<Ruling, { title: string; band: string; dot: string }> = {
  buy: { title: "Buy it.", band: "bg-buy text-white on-dark", dot: "bg-buy" },
  wait: { title: "Not today.", band: "bg-wait text-ink", dot: "bg-wait" },
  skip: { title: "Skip it.", band: "bg-skip text-white on-dark", dot: "bg-skip" },
};

export function CaseReport() {
  const { id } = useParams<{ id: string }>();
  const { records } = useCourt();
  const now = useNow();
  const record = records.find((r) => r.id === id);

  // The server cannot see this browser's cases, so say nothing until we can.
  if (now === null) return <main className="flex-1" />;
  if (!record) {
    return (
      <main className="wrap flex-1 py-20">
        <h1 className="display text-5xl">No such case here</h1>
        <p className="mt-4 text-lg">Cases are kept in the browser they were heard in.</p>
        <Link href="/cases" className="btn btn-ink mt-8">
          See your cases
        </Link>
      </main>
    );
  }
  return <Report record={record} now={now} />;
}

function Report({ record, now }: { record: CourtRecord; now: number }) {
  const { facts, verdict, money } = record;
  const look = RULING[verdict.ruling];
  const price = facts.price;

  return (
    <main className="flex-1">
      <section className={`flood ${look.band}`}>
        <div className="wrap py-12 md:py-20">
          <p className="text-xl font-semibold first-letter:uppercase md:text-2xl">
            {facts.item}
            {price !== null && `, ${rupees(price)}`}
          </p>
          <h1 className="display mt-2 text-[clamp(4.25rem,16vw,12rem)]">{look.title}</h1>
          {record.hearingAt !== null && (
            <p className="mt-4 text-xl font-semibold md:text-2xl">
              Agli tareekh: {hearingTime(record.hearingAt)}. Wait {coolingLabel(verdict.coolingHours)}, then decide.
            </p>
          )}
          <p lang={record.lang === "hinglish" ? "hi" : record.lang} className="spoken mt-8 max-w-[52ch] text-xl md:text-2xl">
            {record.judgment}
          </p>
          <VerdictActions record={record} />
        </div>
      </section>

      <Decision record={record} now={now} />

      <section className="wrap py-16 md:py-24">
        <JuryPanel jury={record.jury} />
      </section>

      <section className="bg-mist py-16 md:py-24">
        <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="title text-4xl">Why the court ruled this way</h2>
            <ul className="mt-6 divide-y divide-line border-y border-line text-lg">
              {verdict.grounds.map((g) => (
                <li key={g} className="pt-3.5 pb-2.5">
                  {GROUND_TEXT[g]}
                </li>
              ))}
            </ul>
          </div>
          {price !== null && (
            <div>
              <h2 className="title text-4xl">What {rupees(price)} really is</h2>
              <dl className="mt-6 divide-y divide-line border-y border-line text-lg">
                {money.workDays !== null ? (
                  <Fact term="Of your working life" value={`${money.workDays} days`} />
                ) : (
                  <div className="pt-3.5 pb-2.5">
                    <Link href="/settings" className="underline underline-offset-4">
                      Add your income to see this in days of work
                    </Link>
                  </div>
                )}
                {money.investedLater !== null && (
                  <Fact
                    term={`Invested for ${INVEST_YEARS} years, assuming ${INVEST_ANNUAL_RETURN * 100}% a year`}
                    value={rupees(money.investedLater)}
                  />
                )}
                {money.chaiCups !== null && (
                  <Fact term="In cutting chai" value={`${money.chaiCups.toLocaleString("en-IN")} cups`} />
                )}
              </dl>
            </div>
          )}
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <h2 className="title text-4xl">What was said</h2>
        <dl className="spoken mt-6 max-w-3xl space-y-6 text-lg">
          <div>
            <dt className="text-mute">You opened with</dt>
            <dd>{record.statement}</dd>
          </div>
          {record.exchanges.map((e) => (
            <div key={e.question}>
              <dt className="text-mute">
                {JUDGES[record.judge].title}: {e.question}
              </dt>
              <dd>{e.answer}</dd>
            </div>
          ))}
        </dl>
        <NewCaseLink className="btn btn-ink mt-12">New case</NewCaseLink>
      </section>
    </main>
  );
}

function VerdictActions({ record }: { record: CourtRecord }) {
  const voice = useVoice();
  const [shareError, setShareError] = useState<string | null>(null);
  const mine = voice.line === record.judgment;
  const speaking = mine && voice.status === "speaking";
  const loading = mine && voice.status === "loading";

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-ink"
          disabled={loading}
          onClick={() => {
            if (speaking) return hush();
            unlockVoice();
            void say(record.judgment, record.lang, record.judge);
          }}
        >
          <VoiceBars on={speaking} />
          {speaking ? "Stop" : loading ? "Loading voice" : `Hear ${JUDGES[record.judge].title}`}
        </button>
        <button
          type="button"
          className="btn btn-line"
          onClick={() => {
            setShareError(null);
            shareVerdict(record).catch((e: unknown) => setShareError(errorMessage(e)));
          }}
        >
          Share as image
        </button>
      </div>
      {(shareError || (mine && voice.failed)) && (
        <p role="alert" className="mt-3 font-semibold">
          {shareError ?? "The voice did not play. Try again."}
        </p>
      )}
    </>
  );
}

/** The court rules, but only the buyer knows what they actually did. */
function Decision({ record, now }: { record: CourtRecord; now: number }) {
  const { facts, outcome, hearingAt } = record;
  const waiting = hearingAt !== null && now < hearingAt;
  const price = facts.price;

  let text: string;
  if (outcome === "dropped") text = price !== null ? `You kept ${rupees(price)}.` : "You did not buy it.";
  else if (outcome === "bought") text = record.verdict.ruling === "buy" ? "Bought, with the court’s blessing." : "Bought against the ruling.";
  else if (waiting) text = "Changed your mind already?";
  else text = "What did you do?";

  return (
    <section aria-label="Your decision" className="border-b border-line">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 py-6">
        <p className="title pt-1 text-2xl">{text}</p>
        {outcome === "pending" ? (
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-ink" onClick={() => closeRecord(record.id, "dropped")}>
              I didn’t buy it
            </button>
            <button type="button" className="btn btn-line" onClick={() => closeRecord(record.id, "bought")}>
              I bought it
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="font-semibold underline underline-offset-4"
            onClick={() => closeRecord(record.id, "pending")}
          >
            Undo
          </button>
        )}
      </div>
    </section>
  );
}

function Fact({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 pt-3.5 pb-2.5">
      <dt>{term}</dt>
      <dd className="title shrink-0 text-2xl tabular-nums">{value}</dd>
    </div>
  );
}
