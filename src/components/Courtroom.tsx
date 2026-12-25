"use client";

import { useRef, useState } from "react";
import { Bench } from "@/components/Bench";
import { Docket } from "@/components/Docket";
import { JuryBox } from "@/components/JuryBox";
import { SayOrType } from "@/components/SayOrType";
import { Stamp } from "@/components/Stamp";
import { useVoice } from "@/hooks/useVoice";
import { JUDGES, MAX_QUESTIONS } from "@/lib/court/bench";
import { deliver, errorMessage, examine, hear, speak } from "@/lib/court/client";
import { caseNumber, coolingLabel, hearingTime, rupees } from "@/lib/court/format";
import { closeRecord, fileRecord, totalSaved, useCourt, useNow } from "@/lib/court/store";
import type { CourtRecord } from "@/lib/court/store";
import type { CaseFacts, Exchange, JudgeId, LangCode } from "@/lib/court/types";
import { GROUND_TEXT, INVEST_ANNUAL_RETURN, INVEST_YEARS } from "@/lib/court/verdict";

/** statement: waiting for the buyer's opening statement. answering: waiting for an answer. verdict: ruled. */
type Stage = "statement" | "answering" | "verdict";
type Busy = "hearing" | "examining" | "deliberating" | null;

interface Trial {
  lang: LangCode;
  judge: JudgeId;
  statement: string;
  exchanges: Exchange[];
  facts: CaseFacts | null;
  /** The question the court is waiting on, if any. */
  question: string | null;
}

interface Trouble {
  message: string;
  /** Runs the failed step again. Null when the buyer simply has to speak again. */
  retry: (() => void) | null;
}

const BUSY_TEXT: Record<Exclude<Busy, null>, string> = {
  hearing: "The court is listening",
  examining: "The judge is going through your statement",
  deliberating: "The jury is out",
};

const htmlLang = (lang: LangCode) => (lang === "hinglish" ? "hi" : lang.slice(0, 2));

export function Courtroom() {
  const court = useCourt();
  const now = useNow();
  const voice = useVoice();

  const [stage, setStage] = useState<Stage>("statement");
  const [busy, setBusy] = useState<Busy>(null);
  const [trial, setTrial] = useState<Trial | null>(null);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [trouble, setTrouble] = useState<Trouble | null>(null);

  /** Counts speaking turns, so a slow voice clip never plays over a newer one. */
  const speechTurn = useRef(0);

  const record = recordId ? (court.records.find((r) => r.id === recordId) ?? null) : null;
  const locked = busy !== null || stage === "answering";
  const presiding = JUDGES[record?.judge ?? trial?.judge ?? court.judge];
  const facts = record?.facts ?? trial?.facts ?? null;

  async function say(text: string, lang: LangCode, judge: JudgeId) {
    const turn = ++speechTurn.current;
    try {
      const clip = await speak(text, lang, judge);
      if (turn === speechTurn.current) await voice.play(clip);
    } catch {
      // The voice is a bonus. The judge's words are already on the page.
    }
  }

  function hush() {
    speechTurn.current += 1;
    voice.stop();
  }

  async function crossExamine(next: Trial) {
    hush();
    setTrial(next);
    setBusy("examining");
    setTrouble(null);
    try {
      const res = await examine({
        lang: next.lang,
        judge: next.judge,
        statement: next.statement,
        exchanges: next.exchanges,
      });
      if (res.question && next.exchanges.length < MAX_QUESTIONS) {
        setTrial({ ...next, facts: res.facts, question: res.question });
        setStage("answering");
        setBusy(null);
        void say(res.question, next.lang, next.judge);
        return;
      }
      await deliberate({ ...next, facts: res.facts, question: null }, res.facts);
    } catch (e) {
      setBusy(null);
      setTrouble({ message: errorMessage(e), retry: () => void crossExamine(next) });
    }
  }

  async function deliberate(next: Trial, caseFacts: CaseFacts) {
    setTrial(next);
    setBusy("deliberating");
    setTrouble(null);
    try {
      const res = await deliver({
        lang: next.lang,
        judge: next.judge,
        statement: next.statement,
        exchanges: next.exchanges,
        facts: caseFacts,
        monthlyIncome: court.monthlyIncome,
      });
      const filedAt = Date.now();
      const { ruling, coolingHours } = res.verdict;
      const filed: CourtRecord = {
        id: crypto.randomUUID(),
        filedAt,
        lang: next.lang,
        judge: next.judge,
        statement: next.statement,
        exchanges: next.exchanges,
        facts: caseFacts,
        jury: res.jury,
        verdict: res.verdict,
        money: res.money,
        judgment: res.judgment,
        hearingAt: ruling === "wait" ? filedAt + coolingHours * 60 * 60 * 1000 : null,
        // A dismissed case counts as money saved unless the buyer says they bought it anyway.
        outcome: ruling === "wait" ? "pending" : ruling === "skip" ? "dropped" : "bought",
      };
      fileRecord(filed);
      setRecordId(filed.id);
      setStage("verdict");
      setBusy(null);
      void say(res.judgment, next.lang, next.judge);
    } catch (e) {
      setBusy(null);
      setTrouble({ message: errorMessage(e), retry: () => void deliberate(next, caseFacts) });
    }
  }

  function submit(text: string) {
    const said = text.trim();
    if (!said) return;
    if (stage === "answering" && trial?.question) {
      void crossExamine({
        ...trial,
        exchanges: [...trial.exchanges, { question: trial.question, answer: said }],
        question: null,
      });
    } else {
      void crossExamine({
        lang: court.lang,
        judge: court.judge,
        statement: said,
        exchanges: [],
        facts: null,
        question: null,
      });
    }
  }

  async function onClip(clip: Blob) {
    hush();
    setBusy("hearing");
    setTrouble(null);
    try {
      submit(await hear(clip, trial?.lang ?? court.lang));
    } catch (e) {
      setBusy(null);
      setTrouble({ message: errorMessage(e), retry: null });
    }
  }

  function newCase() {
    hush();
    voice.clear();
    setTrial(null);
    setRecordId(null);
    setTrouble(null);
    setBusy(null);
    setStage("statement");
  }

  const number = caseNumber(
    record ? court.records.length - court.records.indexOf(record) : court.records.length + 1,
  );
  const statement = record?.statement ?? trial?.statement ?? null;
  const exchanges = record?.exchanges ?? trial?.exchanges ?? [];
  const awaitingInput =
    busy === null && !(trouble && trouble.retry) && (stage === "answering" || (stage === "statement" && !trial));

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-10 pb-20 sm:pt-16">
      <Masthead saved={totalSaved(court.records)} heard={court.records.length} />

      <Bench judge={court.judge} lang={court.lang} monthlyIncome={court.monthlyIncome} locked={locked} />

      <section
        aria-label="Case file"
        className={`paper paper-stack mt-10 -rotate-[0.4deg] px-5 py-6 sm:px-10 sm:py-9 ${
          stage === "verdict" ? "thud" : ""
        }`}
      >
        <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="label">Case no. {number}</p>
          <p className="label">Before {presiding.title}</p>
        </header>
        <h2 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
          You <span className="text-stamp">vs.</span>{" "}
          {facts ? (
            <>
              {facts.item}
              {facts.price !== null && <span className="text-ink-soft"> · {rupees(facts.price)}</span>}
            </>
          ) : (
            "your cart"
          )}
        </h2>

        <hr className="rule my-5" />

        {statement === null ? (
          <p className="text-center text-lg leading-relaxed">
            Say what you are about to buy, how much it costs, and why.
            <br />
            <span className="text-ink-soft">The court will take it from there.</span>
          </p>
        ) : (
          <Transcript
            statement={statement}
            exchanges={exchanges}
            pendingQuestion={stage === "answering" ? (trial?.question ?? null) : null}
            lang={record?.lang ?? trial?.lang ?? court.lang}
            canReplay={voice.hasClip && stage === "answering"}
            onReplay={voice.replay}
          />
        )}

        {busy && (
          <p role="status" className="dots mt-8 text-center font-type text-base text-ink-soft">
            {BUSY_TEXT[busy]}
          </p>
        )}

        {trouble && (
          <div role="alert" className="mt-6 border-l-4 border-stamp bg-stamp/8 px-4 py-3">
            <p className="font-type text-sm text-stamp">{trouble.message}</p>
            {trouble.retry && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={trouble.retry}
                  className="border-2 border-ink bg-ink px-3 py-1.5 font-type text-xs tracking-widest text-paper uppercase"
                >
                  Try again
                </button>
                <button
                  type="button"
                  onClick={newCase}
                  className="border-2 border-ink/50 px-3 py-1.5 font-type text-xs tracking-widest text-ink uppercase"
                >
                  Start over
                </button>
              </div>
            )}
          </div>
        )}

        {awaitingInput && (
          <SayOrType
            prompt={
              stage === "answering"
                ? "Tap the seal and answer the court."
                : "Tap the seal and tell the court what you want to buy."
            }
            placeholder={stage === "answering" ? "Or type your answer" : "Or type it: naye Jordans lene hain, 12 hazaar ke"}
            disabled={busy !== null}
            onGesture={voice.unlock}
            onClip={onClip}
            onText={submit}
          />
        )}

        {stage === "verdict" && record && (
          <VerdictSheet
            record={record}
            canReplay={voice.hasClip}
            speaking={voice.speaking}
            onReplay={voice.replay}
            onStop={voice.stop}
            onNewCase={newCase}
          />
        )}
      </section>

      <Docket records={court.records} now={now} />

      <Colophon />
    </main>
  );
}

function Masthead({ saved, heard }: { saved: number; heard: number }) {
  return (
    <header className="text-center">
      <p className="font-type text-[0.7rem] tracking-[0.32em] text-brass uppercase">
        In the Hon&apos;ble Court of Kharcha
      </p>
      <h1 className="mt-3 font-display text-6xl leading-[0.95] text-paper sm:text-8xl">
        Order<span className="text-stamp">!</span> Order<span className="text-stamp">!</span>
      </h1>
      <p className="mt-4 font-type text-sm text-paper/80 sm:text-base">
        Before you place the order, your cart goes on trial.
      </p>
      {heard > 0 && (
        <p className="rise mt-6 inline-flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 border border-[#7fd1ae]/50 bg-seal/40 px-4 py-2 font-type text-sm text-paper">
          <span>
            <strong className="font-display text-2xl font-normal text-[#a6e8cb]">{rupees(saved)}</strong> saved
          </span>
          <span className="text-paper/60">
            {heard} {heard === 1 ? "case" : "cases"} heard
          </span>
        </p>
      )}
    </header>
  );
}

function Transcript({
  statement,
  exchanges,
  pendingQuestion,
  lang,
  canReplay,
  onReplay,
}: {
  statement: string;
  exchanges: Exchange[];
  pendingQuestion: string | null;
  lang: LangCode;
  canReplay: boolean;
  onReplay: () => void;
}) {
  const said = htmlLang(lang);
  return (
    <div className="space-y-5">
      <div>
        <h3 className="label">Bayan · your statement</h3>
        <p lang={said} className="mt-1.5 text-lg leading-relaxed">
          &ldquo;{statement}&rdquo;
        </p>
      </div>

      {(exchanges.length > 0 || pendingQuestion) && (
        <div>
          <h3 className="label">Jirah · cross-examination</h3>
          <dl className="mt-2 space-y-3">
            {exchanges.map((exchange, i) => (
              <div key={i} className="space-y-1.5">
                <Line who="The court" text={exchange.question} lang={said} strong />
                <Line who="You" text={exchange.answer} lang={said} />
              </div>
            ))}
            {pendingQuestion && (
              <div className="rise">
                <Line who="The court" text={pendingQuestion} lang={said} strong />
                {canReplay && (
                  <button
                    type="button"
                    onClick={onReplay}
                    className="mt-1 ml-[5.75rem] font-type text-xs tracking-wider text-adjourn uppercase underline underline-offset-4"
                  >
                    Hear the question again
                  </button>
                )}
              </div>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}

function Line({ who, text, lang, strong }: { who: string; text: string; lang: string; strong?: boolean }) {
  return (
    <div className="grid grid-cols-[5rem_1fr] gap-3">
      <dt className="pt-1 font-type text-[0.68rem] tracking-wider text-ink-soft uppercase">{who}</dt>
      <dd lang={lang} className={`text-lg leading-relaxed ${strong ? "font-bold" : ""}`}>
        {text}
      </dd>
    </div>
  );
}

function VerdictSheet({
  record,
  canReplay,
  speaking,
  onReplay,
  onStop,
  onNewCase,
}: {
  record: CourtRecord;
  canReplay: boolean;
  speaking: boolean;
  onReplay: () => void;
  onStop: () => void;
  onNewCase: () => void;
}) {
  const { facts, verdict, money, jury } = record;
  const price = facts.price;

  const stampDetail =
    verdict.ruling === "wait" && record.hearingAt !== null
      ? `Next hearing ${hearingTime(record.hearingAt)}`
      : verdict.ruling === "skip" && price !== null
        ? `${rupees(price)} stays with you`
        : undefined;

  return (
    <div className="mt-7">
      <hr className="rule mb-6" />
      <h3 className="label">Faisla · the verdict</h3>

      <div className="flex justify-center py-7">
        <Stamp ruling={verdict.ruling} detail={stampDetail} />
      </div>

      <p lang={htmlLang(record.lang)} className="rise text-xl leading-relaxed">
        {record.judgment}
      </p>

      {canReplay && (
        <button
          type="button"
          onClick={speaking ? onStop : onReplay}
          className="mt-3 font-type text-xs tracking-wider text-adjourn uppercase underline underline-offset-4"
        >
          {speaking ? "Stop the judge" : "Hear the judgment again"}
        </button>
      )}

      <ul className="mt-5 space-y-1 font-type text-sm text-ink-soft">
        {verdict.grounds.map((ground) => (
          <li key={ground}>§ {GROUND_TEXT[ground]}</li>
        ))}
        {verdict.ruling === "wait" && (
          <li>§ The court adjourns for {coolingLabel(verdict.coolingHours)}. Bigger purchases wait longer.</li>
        )}
      </ul>

      {price !== null && (
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {money.workDays !== null && (
            <Sum value={`${money.workDays} days`} note="of your work to pay for it" />
          )}
          {money.investedLater !== null && (
            <Sum
              value={rupees(money.investedLater)}
              note={`if left invested ${INVEST_YEARS} years at an assumed ${Math.round(INVEST_ANNUAL_RETURN * 100)}% a year`}
            />
          )}
          {money.chaiCups !== null && <Sum value={money.chaiCups.toLocaleString("en-IN")} note="cups of cutting chai" />}
        </dl>
      )}

      <hr className="rule my-6" />
      <JuryBox jury={jury} />
      <hr className="rule my-6" />

      <Outcome record={record} />

      <div className="mt-6">
        <button
          type="button"
          onClick={onNewCase}
          className="border-2 border-ink bg-ink px-5 py-2.5 font-type text-sm tracking-widest text-paper uppercase transition-opacity hover:opacity-85"
        >
          File another case
        </button>
      </div>
    </div>
  );
}

function Sum({ value, note }: { value: string; note: string }) {
  return (
    <div className="flex flex-col-reverse justify-end border border-ink/20 px-3 py-2.5">
      <dt className="mt-0.5 font-type text-xs leading-snug text-ink-soft">{note}</dt>
      <dd className="font-display text-2xl leading-tight">{value}</dd>
    </div>
  );
}

/** What happens next, which depends on the ruling and on what the buyer then does. */
function Outcome({ record }: { record: CourtRecord }) {
  const { verdict, facts, outcome } = record;
  const price = facts.price;

  if (verdict.ruling === "buy") {
    return <p className="font-type text-sm">Go on, buy it. The court has no objection.</p>;
  }

  if (verdict.ruling === "skip") {
    return outcome === "dropped" ? (
      <div className="font-type text-sm">
        <p className="text-seal">
          {price !== null ? `${rupees(price)} added to your savings.` : "Counted as not bought."}
        </p>
        <button
          type="button"
          onClick={() => closeRecord(record.id, "bought")}
          className="mt-2 text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          I bought it anyway
        </button>
      </div>
    ) : (
      <p className="font-type text-sm text-stamp">Bought against the court&apos;s ruling. Contempt of court noted.</p>
    );
  }

  if (outcome === "pending") {
    return (
      <div className="font-type text-sm">
        <p>
          On the cause list. No buying until{" "}
          {record.hearingAt !== null ? hearingTime(record.hearingAt) : "the next hearing"}.
        </p>
        <button
          type="button"
          onClick={() => closeRecord(record.id, "dropped")}
          className="mt-2 text-xs text-seal underline underline-offset-4"
        >
          Actually, I don&apos;t want it{price !== null ? `: save ${rupees(price)}` : ""}
        </button>
      </div>
    );
  }

  return outcome === "dropped" ? (
    <p className="font-type text-sm text-seal">
      {price !== null ? `Case dropped. ${rupees(price)} added to your savings.` : "Case dropped."}
    </p>
  ) : (
    <p className="font-type text-sm text-ink-soft">Marked as bought.</p>
  );
}

function Colophon() {
  return (
    <footer className="mt-16 border-t border-paper/15 pt-6 text-center font-type text-xs leading-relaxed text-paper/55">
      <p>
        The jury is Sarvam Prism. The judge thinks with Sarvam 105B, listens with Saaras v4 and speaks with
        Bulbul v4 Flash.
      </p>
      <p className="mt-1">
        Your cases stay in this browser. The court is for fun and second thoughts, not financial advice.
      </p>
    </footer>
  );
}
