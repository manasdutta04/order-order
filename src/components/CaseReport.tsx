"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, useState } from "react";
import type { ReactNode } from "react";
import { JUDGES } from "@/lib/court/bench";
import { errorMessage } from "@/lib/court/errors";
import { hearingTime, rupees } from "@/lib/court/format";
import { shareVerdict } from "@/lib/court/share";
import { closeRecord, useCourt, useNow } from "@/lib/court/store";
import type { CourtRecord } from "@/lib/court/store";
import { GROUND_TEXT, INVEST_ANNUAL_RETURN, INVEST_YEARS } from "@/lib/court/verdict";
import { useVoice } from "@/lib/court/voice";
import { ShareIcon } from "./Icons";
import { JudgePortrait } from "./JudgePortrait";
import { JuryPanel, RegretDial, Row } from "./JuryPanel";
import { HearButton } from "./Pickers";
import { RULING } from "./ruling";
import { NewCaseLink } from "./SiteNav";

export function CaseReport() {
  const id = useSearchParams().get("id");
  const { records } = useCourt();
  const now = useNow();
  const record = records.find((r) => r.id === id);

  // The built page cannot know this browser's cases, so say nothing until we can.
  if (now === null) return <main className="flex-1" />;
  if (!record) {
    return (
      <main className="wrap flex-1 py-20">
        <h1 className="display text-7xl">No such case here</h1>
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
        <div className="wrap grid items-center gap-x-12 gap-y-8 pt-8 pb-24 md:pt-14 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="text-xl font-semibold first-letter:uppercase md:text-2xl">
              {facts.item}
              {price !== null && `, ${rupees(price)}`}
            </p>
            <h1 className="display mt-3 text-[clamp(6.5rem,17vw,14rem)]">{look.title}</h1>
            {record.hearingAt !== null && (
              <p className="mt-5 text-xl font-semibold md:text-2xl">Agli tareekh: {hearingTime(record.hearingAt)}</p>
            )}
          </div>
          <RegretDial regret={record.jury.regret} className="mx-auto w-full max-w-[17rem] lg:max-w-[25rem]" />
        </div>
      </section>

      <div className="wrap relative -mt-16 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Judgment record={record} />
        <Decision record={record} now={now} />
      </div>

      <section className="wrap py-16 md:py-24">
        <h2 className="display mb-10 text-5xl md:text-7xl">What the jury found</h2>
        <JuryPanel jury={record.jury} />
      </section>

      <section className="bg-mist py-16 md:py-24">
        <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="display text-5xl md:text-6xl">Why the court ruled this way</h2>
            <ul className="mt-6 divide-y divide-line text-xl">
              {verdict.grounds.map((g) => (
                <li key={g} className="py-4">
                  {GROUND_TEXT[g]}
                </li>
              ))}
            </ul>
          </div>
          {price !== null && (
            <div>
              <h2 className="display text-5xl md:text-6xl">What {rupees(price)} really is</h2>
              <dl className="mt-6 divide-y divide-line">
                {money.workDays !== null ? (
                  <Row term="Of your working life" value={`${money.workDays} days`} />
                ) : (
                  <div className="py-4 text-lg">
                    <Link href="/settings" className="font-semibold underline underline-offset-4">
                      Add your income to see this in days of work
                    </Link>
                  </div>
                )}
                {money.investedLater !== null && (
                  <Row
                    term={`Invested for ${INVEST_YEARS} years, assuming ${INVEST_ANNUAL_RETURN * 100}% a year`}
                    value={rupees(money.investedLater)}
                  />
                )}
                {money.chaiCups !== null && <Row term="In cutting chai" value={`${money.chaiCups.toLocaleString("en-IN")} cups`} />}
              </dl>
            </div>
          )}
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <h2 className="display text-5xl md:text-6xl">What was said</h2>
        <ol className="spoken mt-8 max-w-3xl space-y-3 text-lg">
          <Said by="You">{record.statement}</Said>
          {record.exchanges.map((e) => (
            <Fragment key={e.question}>
              <Said by={JUDGES[record.judge].title} judge>
                {e.question}
              </Said>
              <Said by="You">{e.answer}</Said>
            </Fragment>
          ))}
        </ol>
        <NewCaseLink className="btn btn-ink mt-12">New case</NewCaseLink>
      </section>
    </main>
  );
}

function Said({ by, judge = false, children }: { by: string; judge?: boolean; children: ReactNode }) {
  return (
    <li className={`w-fit max-w-[88%] rounded-3xl px-5 pt-3 pb-2.5 ${judge ? "bg-mist" : "ml-auto bg-ink text-white"}`}>
      <span className={`block text-sm ${judge ? "text-mute" : "text-white/70"}`}>{by}</span>
      {children}
    </li>
  );
}

function Judgment({ record }: { record: CourtRecord }) {
  const voice = useVoice();
  const [shareError, setShareError] = useState<string | null>(null);
  const talking = voice.line === record.judgment && voice.status === "speaking";
  const title = JUDGES[record.judge].title;

  return (
    <section aria-label={`Judgment by ${title}`} className="grid overflow-hidden rounded-[1.75rem] bg-white shadow-[0_18px_50px_-20px_rgb(20_21_15/0.4)] sm:grid-cols-[13rem_1fr]">
      <div data-judge={record.judge} className="hidden items-end bg-accent sm:flex">
        <JudgePortrait judge={record.judge} talking={talking} className="-mb-1 w-full scale-110 origin-bottom" />
      </div>
      <div className="p-6 md:p-8">
        <div className="flex items-center gap-3">
          <span data-judge={record.judge} className="block size-14 shrink-0 overflow-hidden rounded-full bg-accent sm:hidden">
            <JudgePortrait judge={record.judge} talking={talking} className="w-full scale-110" />
          </span>
          <h2 className="title text-2xl">{title}</h2>
        </div>
        <p lang={record.lang === "hinglish" ? "hi" : record.lang} className="spoken mt-3 text-xl font-medium">
          {record.judgment}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <HearButton line={record.judgment} lang={record.lang} judge={record.judge} label="Hear the ruling" />
          <button
            type="button"
            className="btn bg-mist hover:bg-line"
            onClick={() => {
              setShareError(null);
              shareVerdict(record).catch((e: unknown) => setShareError(errorMessage(e)));
            }}
          >
            <ShareIcon size={20} />
            Share
          </button>
        </div>
        {shareError && (
          <p role="alert" className="mt-3 font-semibold">
            {shareError}
          </p>
        )}
      </div>
    </section>
  );
}

/** The court rules, but only the buyer knows what they actually did. */
function Decision({ record, now }: { record: CourtRecord; now: number }) {
  const { facts, outcome, hearingAt, verdict } = record;
  const waiting = hearingAt !== null && now < hearingAt;
  const price = facts.price;

  let title: string;
  if (outcome === "dropped") title = price !== null ? `You kept ${rupees(price)}` : "You did not buy it";
  else if (outcome === "bought") title = verdict.ruling === "buy" ? "Bought, with the court’s blessing" : "Bought against the ruling";
  else if (waiting) title = "Changed your mind already?";
  else title = "What did you do?";

  return (
    <section
      aria-label="Your decision"
      className={`flex flex-col justify-between gap-6 rounded-[1.75rem] p-6 shadow-[0_18px_50px_-20px_rgb(20_21_15/0.4)] md:p-8 ${
        outcome === "dropped" ? "bg-accent" : "on-dark bg-ink text-white"
      }`}
    >
      <div>
        <h2 className="display text-5xl">{title}</h2>
        {outcome === "pending" && waiting && (
          <p className="mt-4 text-lg">
            {timeLeft(hearingAt - now)} left to sleep on it.
            <span aria-hidden="true" className="mt-3 block h-2 overflow-hidden rounded-full bg-white/20">
              <span
                className="block h-full rounded-full bg-accent"
                style={{ width: `${Math.max(2, ((now - record.filedAt) / (hearingAt - record.filedAt)) * 100)}%` }}
              />
            </span>
          </p>
        )}
        {outcome === "dropped" && price !== null && <p className="mt-3 text-lg">Added to your savings.</p>}
      </div>
      {outcome === "pending" ? (
        <div className="grid gap-2.5">
          <button type="button" className="btn btn-gold" onClick={() => closeRecord(record.id, "dropped")}>
            I didn’t buy it
          </button>
          <button type="button" className="btn bg-white/12 hover:bg-white/22" onClick={() => closeRecord(record.id, "bought")}>
            I bought it
          </button>
        </div>
      ) : (
        <button type="button" className="btn btn-line self-start" onClick={() => closeRecord(record.id, "pending")}>
          Undo
        </button>
      )}
    </section>
  );
}

function timeLeft(ms: number): string {
  const hours = Math.max(1, Math.ceil(ms / 3_600_000));
  if (hours < 48) return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  return `${Math.ceil(hours / 24)} days`;
}
