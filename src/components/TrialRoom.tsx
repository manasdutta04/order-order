"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { JUDGES, MAX_QUESTIONS } from "@/lib/court/bench";
import { rupees } from "@/lib/court/format";
import { askForKey } from "@/lib/court/key";
import { resetTrial, submitClip, submitText, useTrial } from "@/lib/court/trial";
import type { Trial } from "@/lib/court/trial";
import { useCourt } from "@/lib/court/store";
import { useVoice } from "@/lib/court/voice";
import { Composer } from "./Composer";
import { Ring } from "./Dial";
import { JudgePortrait } from "./JudgePortrait";
import { HearButton, JudgeTabs } from "./Pickers";

const JURY_QUESTIONS = [
  "Will you regret it within 30 days?",
  "Is it a need, a want or an impulse?",
  "How long can it wait?",
  "Can you comfortably afford it?",
  "Do you already own one that works?",
];

const STEPS = ["Your case", "Questions", "Jury"];

export function TrialRoom() {
  const trial = useTrial();
  const router = useRouter();

  useEffect(() => {
    if (trial.recordId) router.replace(`/cases/verdict?id=${trial.recordId}`);
  }, [trial.recordId, router]);

  return (
    <main className="on-dark flex flex-1 flex-col bg-ink text-white">
      <Steps trial={trial} />
      <div
        className={`wrap flex flex-1 flex-col ${
          trial.statement ? "lg:grid lg:grid-cols-[1fr_20rem] lg:gap-16 xl:grid-cols-[1fr_23rem] xl:gap-24" : "max-w-[62rem]!"
        }`}
      >
        <section aria-live="polite" className="flex min-w-0 flex-1 flex-col">
          <Stage trial={trial} />
        </section>
        <CaseFile trial={trial} />
      </div>
    </main>
  );
}

function Steps({ trial }: { trial: Trial }) {
  const at = trial.phase === "deliberating" || trial.phase === "done" ? 2 : trial.statement ? 1 : 0;
  return (
    <ol aria-label="Progress" className={`wrap grid grid-cols-3 gap-2 pt-4 ${trial.statement ? "" : "max-w-[62rem]!"}`}>
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className={`text-sm font-semibold ${i <= at ? "" : "text-white/55"}`}>
          <span className={`mb-2 block h-1 rounded-full transition-colors duration-500 ${i <= at ? "bg-accent" : "bg-white/20"}`} />
          {s}
        </li>
      ))}
    </ol>
  );
}

/** Judge and words in the middle, the reply box pinned where a thumb can reach it. */
function Layout({ children, reply }: { children: ReactNode; reply?: ReactNode }) {
  return (
    <>
      <div className="flex flex-1 flex-col justify-center py-7 md:py-10">{children}</div>
      {reply && (
        <div className="-mx-5 bg-ink [@media(min-height:40rem)]:sticky [@media(min-height:40rem)]:bottom-0 px-5 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] md:mx-0 md:px-0 md:pb-10">{reply}</div>
      )}
    </>
  );
}

function Stage({ trial }: { trial: Trial }) {
  const court = useCourt();
  const voice = useVoice();
  const judgeId = trial.statement ? trial.judge : court.judge;
  const judge = JUDGES[judgeId];

  if (trial.error?.retry) {
    const { retry, needsKey } = trial.error;
    return (
      <Layout>
        <div className="enter">
          <h1 className="display text-6xl md:text-8xl">The hearing was interrupted</h1>
          <p className="mt-5 text-lg">{trial.error.message}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {needsKey && (
              <button type="button" className="btn btn-gold" onClick={() => askForKey(retry)}>
                Use another key
              </button>
            )}
            <button type="button" className={`btn ${needsKey ? "btn-line" : "btn-gold"}`} onClick={retry}>
              Try again
            </button>
            <button type="button" className="btn btn-line" onClick={resetTrial}>
              Start over
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  switch (trial.phase) {
    case "idle":
      return (
        <Layout
          reply={
            <>
              <SpeechError trial={trial} />
              <Composer
                autoFocus
                pickLanguage
                label="What are you about to buy?"
                placeholder="Naya PS5, 55 hazaar ka. Sab dost khel rahe hain."
                submitLabel="Start"
                onText={submitText}
                onClip={(c) => void submitClip(c)}
              />
            </>
          }
        >
          <div className="enter">
            <h1 className="display text-[clamp(4.25rem,11vw,8.5rem)]">What are you about to buy?</h1>
            <p className="mt-5 text-xl text-white/80">Give the court the item, the price and your reason.</p>
            <h2 className="mt-9 mb-3 font-semibold">Who should hear it?</h2>
            <JudgeTabs />
          </div>
        </Layout>
      );

    case "answering": {
      const line = trial.question ?? "";
      const speaking = voice.line === line && voice.status === "speaking";
      return (
        <Layout
          reply={
            <>
              <SpeechError trial={trial} />
              <Composer
                key={line}
                autoFocus
                label="Your answer"
                placeholder="Your answer"
                submitLabel="Answer"
                onText={submitText}
                onClip={(c) => void submitClip(c)}
              />
            </>
          }
        >
          <div key={line} className="enter">
            <div className="flex items-center gap-4 md:gap-6">
              <Bench judge={judgeId} mode={speaking ? "live" : "still"} className="w-28 md:w-40" />
              <div>
                <p className="title text-2xl md:text-3xl">{judge.title}</p>
                <p className="text-white/70">
                  Question {trial.exchanges.length + 1} of up to {MAX_QUESTIONS}
                </p>
              </div>
            </div>
            <h1 className="spoken mt-6 text-[clamp(1.75rem,3.6vw,3rem)] font-semibold">{line}</h1>
            <div className="mt-5">
              <HearButton line={line} lang={trial.lang} judge={trial.judge} label="Hear it again" className="bg-white/12 hover:bg-white/22" />
            </div>
          </div>
        </Layout>
      );
    }

    case "hearing":
      return <Working judge={judgeId} title="Listening to what you said" />;
    case "examining":
      return <Working judge={judgeId} title={`${judge.title} is reading your case`} />;
    default:
      return (
        <Layout>
          <div className="enter flex flex-col items-start gap-9 md:flex-row md:items-center md:gap-14">
            <div className="relative grid size-52 shrink-0 place-items-center text-accent md:size-72">
              <Ring mode="search" className="absolute inset-0" />
              <h1 className="display text-center text-6xl md:text-7xl">
                The jury
                <br />
                is out
              </h1>
            </div>
            <ul className="space-y-3 text-xl font-semibold md:text-2xl">
              {JURY_QUESTIONS.map((q, i) => (
                <li key={q} className="thinking" style={{ animationDelay: `${i * 0.25}s` }}>
                  {q}
                </li>
              ))}
            </ul>
          </div>
        </Layout>
      );
  }
}

/** The judge in their ring of ticks, which moves while they talk or think. */
function Bench({ judge, mode, className }: { judge: Trial["judge"]; mode: "still" | "live" | "search"; className: string }) {
  return (
    <div className={`relative aspect-square shrink-0 ${className}`}>
      <Ring mode={mode} className="absolute inset-0 text-accent" />
      <div className="absolute inset-[11%] overflow-hidden rounded-full bg-accent">
        <JudgePortrait judge={judge} talking={mode === "live"} className="mt-[4%] w-full scale-105" />
      </div>
    </div>
  );
}

function Working({ judge, title }: { judge: Trial["judge"]; title: string }) {
  return (
    <Layout>
      <div className="enter flex flex-col items-center gap-8 text-center">
        <Bench judge={judge} mode="search" className="w-60 md:w-80" />
        <h1 className="title text-4xl md:text-5xl">{title}</h1>
      </div>
    </Layout>
  );
}

function SpeechError({ trial }: { trial: Trial }) {
  return trial.error ? (
    <p role="alert" className="mb-3 font-semibold text-accent">
      {trial.error.message}{" "}
      {trial.error.needsKey && (
        <button type="button" className="underline underline-offset-4" onClick={() => askForKey()}>
          Use another key
        </button>
      )}
    </p>
  ) : null;
}

/** Fills in as Sarvam 105B works out what the case is about. */
function CaseFile({ trial }: { trial: Trial }) {
  const { facts, statement, exchanges } = trial;
  if (!statement) return null;
  return (
    <aside aria-label="Case so far" className="my-10 hidden self-center rounded-[1.75rem] bg-white/8 p-7 lg:block">
      <h2 className="title text-3xl first-letter:uppercase">{facts?.item ?? "Your case"}</h2>
      {facts && (
        <p className="enter mt-1 text-2xl font-semibold text-accent tabular-nums">
          {facts.price === null ? "Price not stated yet" : rupees(facts.price)}
        </p>
      )}
      <dl className="spoken mt-6 space-y-5">
        <div>
          <dt className="text-sm text-white/65">You said</dt>
          <dd>{statement}</dd>
        </div>
        {exchanges.map((e) => (
          <div key={e.question}>
            <dt className="text-sm text-white/65">{e.question}</dt>
            <dd>{e.answer}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
