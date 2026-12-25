"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { JUDGES, MAX_QUESTIONS } from "@/lib/court/bench";
import { rupees } from "@/lib/court/format";
import { resetTrial, submitClip, submitText, useTrial } from "@/lib/court/trial";
import type { Trial } from "@/lib/court/trial";
import { useCourt } from "@/lib/court/store";
import { say, useVoice } from "@/lib/court/voice";
import { Composer } from "./Composer";
import { JudgeSelect, LanguageSelect, VoiceBars } from "./Pickers";

const JURY_QUESTIONS = [
  "Will you regret it within 30 days?",
  "Is it a need, a want or an impulse?",
  "How long can it wait?",
  "Can you comfortably afford it?",
  "Do you already own one that works?",
];

export function TrialRoom() {
  const trial = useTrial();
  const router = useRouter();

  useEffect(() => {
    if (trial.recordId) router.replace(`/cases/${trial.recordId}`);
  }, [trial.recordId, router]);

  return (
    <main className="on-dark flex-1 bg-ink text-white">
      <div className="wrap grid gap-12 py-10 md:py-16 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[1.7fr_1fr] lg:gap-20">
        <section aria-live="polite" className="flex min-w-0 flex-col justify-center">
          <Stage trial={trial} />
        </section>
        <CaseFile trial={trial} />
      </div>
    </main>
  );
}

function Stage({ trial }: { trial: Trial }) {
  const court = useCourt();
  const voice = useVoice();
  const judge = JUDGES[trial.statement ? trial.judge : court.judge];

  if (trial.error?.retry) {
    return (
      <div className="enter">
        <h1 className="title text-4xl md:text-5xl">The hearing was interrupted</h1>
        <p className="mt-4 text-lg">{trial.error.message}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn btn-gold" onClick={trial.error.retry}>
            Try again
          </button>
          <button type="button" className="btn btn-line" onClick={resetTrial}>
            Start over
          </button>
        </div>
      </div>
    );
  }

  switch (trial.phase) {
    case "idle":
      return (
        <div className="enter">
          <h1 className="display text-5xl md:text-7xl">What are you about to buy?</h1>
          <p className="mt-5 mb-8 text-xl text-white/80">Give the court the item, the price and your reason.</p>
          <Composer
            autoFocus
            label="What are you about to buy?"
            placeholder="Naya PS5, 55 hazaar ka. Sab dost khel rahe hain."
            submitLabel="Start the trial"
            onText={submitText}
            onClip={(c) => void submitClip(c)}
          />
          <SpeechError trial={trial} />
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            <JudgeSelect />
            <LanguageSelect />
          </div>
        </div>
      );

    case "answering": {
      const mine = voice.line === trial.question;
      return (
        <div key={trial.question} className="enter">
          <p className="font-semibold text-marigold">
            {judge.title}, question {trial.exchanges.length + 1} of up to {MAX_QUESTIONS}
          </p>
          <h1 className="spoken mt-4 text-[clamp(1.9rem,4.4vw,3.5rem)] font-semibold">{trial.question}</h1>
          <button
            type="button"
            className="btn btn-line mt-6 mb-10"
            disabled={mine && voice.status === "loading"}
            onClick={() => trial.question && void say(trial.question, trial.lang, trial.judge)}
          >
            <VoiceBars on={mine && voice.status === "speaking"} />
            {mine && voice.status === "speaking" ? "Speaking" : "Hear it again"}
          </button>
          <Composer
            label="Your answer"
            placeholder="Your answer"
            submitLabel="Answer"
            onText={submitText}
            onClip={(c) => void submitClip(c)}
          />
          <SpeechError trial={trial} />
        </div>
      );
    }

    case "hearing":
      return <Working title="Listening to what you said" />;
    case "examining":
      return <Working title={`${judge.title} is reading your case`} />;
    default:
      return (
        <div className="enter">
          <h1 className="display text-5xl md:text-7xl">The jury is out</h1>
          <ul className="mt-8 space-y-2.5 text-xl md:text-2xl">
            {JURY_QUESTIONS.map((q, i) => (
              <li key={q} className="thinking" style={{ animationDelay: `${i * 0.18}s` }}>
                {q}
              </li>
            ))}
          </ul>
        </div>
      );
  }
}

function Working({ title }: { title: string }) {
  return (
    <div className="enter">
      <span className="text-marigold">
        <VoiceBars on />
      </span>
      <h1 className="title mt-4 text-4xl md:text-6xl">{title}</h1>
    </div>
  );
}

function SpeechError({ trial }: { trial: Trial }) {
  return trial.error ? (
    <p role="alert" className="mt-4 font-semibold text-marigold">
      {trial.error.message}
    </p>
  ) : null;
}

/** Fills in as Sarvam 105B works out what the case is about. */
function CaseFile({ trial }: { trial: Trial }) {
  const { facts, statement, exchanges } = trial;
  if (!statement) return null;
  return (
    <aside aria-label="Case so far" className="border-t border-white/20 pt-8 lg:self-center lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
      {facts && (
        <div className="enter mb-8">
          <h2 className="title text-3xl first-letter:uppercase">{facts.item}</h2>
          <p className="mt-1 text-2xl text-marigold tabular-nums">
            {facts.price === null ? "Price not stated yet" : rupees(facts.price)}
          </p>
        </div>
      )}
      <dl className="spoken space-y-5">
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
